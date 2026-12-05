<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\ClassStudent;
use App\Models\CounselingNote;
use App\Models\CounselorClass;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CounselingReportTest extends TestCase
{
    use RefreshDatabase;

    private User $student;

    private User $counselor;

    protected function setUp(): void
    {
        parent::setUp();

        $year = AcademicYear::create(['name' => '2026/2027', 'starts_on' => '2026-07-01', 'ends_on' => '2027-06-30', 'is_active' => true]);
        $class = SchoolClass::create(['academic_year_id' => $year->id, 'name' => 'XI IPA 1', 'level' => 'XI']);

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

    private function storeReport(array $overrides = []): int
    {
        return $this->actingAs($this->counselor)
            ->postJson('/api/counselor/counseling-notes', $overrides + [
                'student_id' => $this->student->id,
                'occurred_at' => now()->toIso8601String(),
                'title' => 'Masalah belajar',
                'summary' => 'Nilai matematika turun sejak semester ini.',
                'content' => 'Konseling individual teknik CBT; tindak lanjut pertemuan dua minggu lagi.',
                'visible_to_student' => true,
            ])
            ->assertCreated()
            ->json('data.id');
    }

    public function test_report_problem_description_and_technique_are_stored_encrypted(): void
    {
        $id = $this->storeReport();

        $raw = DB::table('counseling_notes')->where('id', $id)->first();
        $this->assertStringNotContainsString('Nilai matematika', (string) $raw->summary);
        $this->assertStringNotContainsString('CBT', (string) $raw->content);

        $this->actingAs($this->counselor)
            ->getJson('/api/counselor/counseling-notes/'.$id)
            ->assertOk()
            ->assertJsonPath('data.title', 'Masalah belajar')
            ->assertJsonPath('data.summary', 'Nilai matematika turun sejak semester ini.')
            ->assertJsonPath('data.content', 'Konseling individual teknik CBT; tindak lanjut pertemuan dua minggu lagi.');

        // Siswa hanya melihat jenis dan uraian masalah, bukan teknik dan tindak lanjut.
        $this->actingAs($this->student)
            ->getJson('/api/student/counseling-summaries')
            ->assertOk()
            ->assertJsonPath('data.0.summary', 'Nilai matematika turun sejak semester ini.')
            ->assertJsonMissingPath('data.0.content');
    }

    public function test_version_history_does_not_store_plain_text(): void
    {
        $id = $this->storeReport();

        $this->actingAs($this->counselor)
            ->putJson('/api/counselor/counseling-notes/'.$id, ['content' => 'Tindak lanjut diperbarui.'])
            ->assertOk();

        $raw = (string) DB::table('counseling_note_versions')->where('counseling_note_id', $id)->value('snapshot');
        $this->assertStringNotContainsString('CBT', $raw);
        $this->assertStringNotContainsString('Nilai matematika', $raw);

        $snapshot = CounselingNote::findOrFail($id)->versions()->firstOrFail()->snapshot;
        $this->assertStringContainsString('CBT', $snapshot['content']);
    }

    public function test_long_problem_description_is_accepted(): void
    {
        $this->storeReport(['summary' => str_repeat('Uraian panjang. ', 200)]);

        $this->assertSame(1, CounselingNote::count());
    }

    public function test_other_counselor_cannot_read_report_and_sensitive_needs_confirmation(): void
    {
        $id = $this->storeReport(['is_sensitive' => true]);

        $this->actingAs($this->user('counselor', '198501012011'))
            ->getJson('/api/counselor/counseling-notes/'.$id)
            ->assertForbidden();

        $this->actingAs($this->counselor)
            ->getJson('/api/counselor/counseling-notes/'.$id)
            ->assertStatus(409);

        $this->actingAs($this->counselor)
            ->getJson('/api/counselor/counseling-notes/'.$id.'?confirm_sensitive=1')
            ->assertOk()
            ->assertJsonPath('data.title', 'Masalah belajar');
    }
}
