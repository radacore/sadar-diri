<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\ClassStudent;
use App\Models\CounselorClass;
use App\Models\SchoolClass;
use App\Models\User;
use App\Services\UserDeletionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StudentAvatarTest extends TestCase
{
    use RefreshDatabase;

    private User $student;

    private User $counselor;

    private string $disk;

    protected function setUp(): void
    {
        parent::setUp();

        $this->disk = config('filesystems.upload_disk', 'local');
        Storage::fake($this->disk);

        $year = AcademicYear::create(['name' => '2026/2027', 'starts_on' => '2026-07-01', 'ends_on' => '2027-06-30', 'is_active' => true]);
        $class = SchoolClass::create(['academic_year_id' => $year->id, 'name' => 'X IPA 1', 'level' => 'X']);

        $this->student = $this->user('student', '2024001');
        $this->counselor = $this->user('counselor', '198501012010');

        CounselorClass::create(['counselor_id' => $this->counselor->id, 'class_id' => $class->id, 'assigned_at' => now()]);
        ClassStudent::create([
            'class_id' => $class->id,
            'student_id' => $this->student->id,
            'academic_year_id' => $year->id,
            'joined_at' => '2026-07-01',
            'status' => 'active',
        ]);
    }

    private function user(string $role, string $identity): User
    {
        return User::create([
            'name' => ucfirst($role).' '.$identity,
            'email' => $identity.'@example.test',
            'identity_number' => $identity,
            'password' => 'Password123',
            'role' => $role,
            'status' => 'active',
            'must_change_password' => false,
            'consent_version' => '2026-08-01',
            'consented_at' => now(),
        ]);
    }

    /**
     * JPEG dengan segmen EXIF berisi penanda, untuk memastikan metadata dibuang.
     */
    private function jpegWithExif(int $width = 900, int $height = 600): UploadedFile
    {
        $image = imagecreatetruecolor($width, $height);
        imagefill($image, 0, 0, imagecolorallocate($image, 120, 80, 140));
        ob_start();
        imagejpeg($image, null, 90);
        $jpeg = ob_get_clean();

        $exif = "Exif\0\0MM\0*\0\0\0\x08\0\0\0\0\0\0GPS-RAHASIA-LOKASI";
        $segment = "\xFF\xE1".pack('n', strlen($exif) + 2).$exif;
        $withExif = substr($jpeg, 0, 2).$segment.substr($jpeg, 2);

        $path = tempnam(sys_get_temp_dir(), 'avatar').'.jpg';
        file_put_contents($path, $withExif);

        return new UploadedFile($path, 'foto.jpg', 'image/jpeg', null, true);
    }

    public function test_student_uploads_photo_which_is_cropped_resized_and_stripped_of_metadata(): void
    {
        $response = $this->actingAs($this->student)
            ->post('/api/student/profile/photo', ['photo' => $this->jpegWithExif()], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->student->refresh();
        $this->assertNotNull($this->student->avatar_path);
        $this->assertSame($this->disk, $this->student->avatar_disk);
        $this->assertStringContainsString('/api/avatars/'.$this->student->id, $response->json('data.avatar_url'));

        $stored = Storage::disk($this->disk)->get($this->student->avatar_path);
        [$width, $height, $type] = getimagesizefromstring($stored);
        $this->assertSame([512, 512, IMAGETYPE_JPEG], [$width, $height, $type]);
        $this->assertStringNotContainsString('GPS-RAHASIA-LOKASI', $stored);
        $this->assertStringNotContainsString('Exif', $stored);

        $this->assertDatabaseHas('audit_logs', ['action' => 'profile.photo_updated', 'subject_user_id' => $this->student->id]);
    }

    public function test_replacing_photo_deletes_the_old_file(): void
    {
        $this->actingAs($this->student)->post('/api/student/profile/photo', ['photo' => UploadedFile::fake()->image('a.png', 300, 300)], ['Accept' => 'application/json'])->assertOk();
        $old = $this->student->fresh()->avatar_path;

        $this->actingAs($this->student)->post('/api/student/profile/photo', ['photo' => UploadedFile::fake()->image('b.jpg', 300, 300)], ['Accept' => 'application/json'])->assertOk();

        Storage::disk($this->disk)->assertMissing($old);
        Storage::disk($this->disk)->assertExists($this->student->fresh()->avatar_path);
    }

    public function test_invalid_files_are_rejected(): void
    {
        $this->actingAs($this->student)
            ->post('/api/student/profile/photo', ['photo' => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf')], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('photo');

        $this->actingAs($this->student)
            ->post('/api/student/profile/photo', ['photo' => UploadedFile::fake()->image('kecil.png', 64, 64)], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('photo');

        $this->assertNull($this->student->fresh()->avatar_path);
    }

    public function test_photo_is_visible_only_to_owner_and_assigned_counselor(): void
    {
        $this->actingAs($this->student)->post('/api/student/profile/photo', ['photo' => UploadedFile::fake()->image('a.png', 300, 300)], ['Accept' => 'application/json'])->assertOk();
        $url = $this->student->fresh()->avatar_url;

        $this->actingAs($this->student)->get($url)->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->actingAs($this->counselor)->get($url)->assertOk();

        $this->actingAs($this->user('student', '2024002'))->get($url)->assertForbidden();
        $this->actingAs($this->user('counselor', '198501012011'))->get($url)->assertForbidden();
        $this->actingAs($this->user('superadmin', 'admin'))->get($url)->assertForbidden();

        // Tanpa tanda tangan yang sah.
        $this->actingAs($this->student)->get('/api/avatars/'.$this->student->id)->assertForbidden();

        $this->actingAs($this->counselor)
            ->getJson('/api/counselor/students/'.$this->student->id.'/overview')
            ->assertOk()
            ->assertJsonPath('data.student.avatar_url', fn ($value) => is_string($value) && str_contains($value, '/api/avatars/'));
    }

    public function test_student_can_remove_photo(): void
    {
        $this->actingAs($this->student)->post('/api/student/profile/photo', ['photo' => UploadedFile::fake()->image('a.png', 300, 300)], ['Accept' => 'application/json'])->assertOk();
        $path = $this->student->fresh()->avatar_path;

        $this->actingAs($this->student)->deleteJson('/api/student/profile/photo')->assertOk();

        Storage::disk($this->disk)->assertMissing($path);
        $this->assertNull($this->student->fresh()->avatar_path);
        $this->assertNull($this->student->fresh()->avatar_url);
    }

    public function test_deleting_student_account_removes_photo_file(): void
    {
        $this->actingAs($this->student)->post('/api/student/profile/photo', ['photo' => UploadedFile::fake()->image('a.png', 300, 300)], ['Accept' => 'application/json'])->assertOk();
        $path = $this->student->fresh()->avatar_path;

        app(UserDeletionService::class)->delete($this->student->fresh(), 'Uji hapus akun', $this->user('superadmin', 'admin'));

        Storage::disk($this->disk)->assertMissing($path);
    }
}
