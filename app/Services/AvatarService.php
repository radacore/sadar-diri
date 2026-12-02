<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Foto profil siswa.
 *
 * Foto selalu dipotong persegi di tengah, dikecilkan ke 512px, lalu disimpan
 * ulang sebagai JPEG. Penyimpanan ulang ini sengaja dilakukan agar metadata
 * EXIF (termasuk lokasi GPS dari kamera ponsel) tidak ikut tersimpan, karena
 * ini foto anak di bawah umur. Berkas disimpan privat di disk unggahan dan
 * hanya dibuka lewat URL bertanda tangan (lihat AvatarController).
 */
class AvatarService
{
    public const SIZE = 512;

    public function __construct(private readonly AuditLogger $audit) {}

    public function store(User $student, UploadedFile $file, User $actor): void
    {
        $jpeg = $this->normalize($file);
        $disk = config('filesystems.upload_disk', 'local');
        $path = 'private/avatars/'.$student->id.'/'.Str::uuid().'.jpg';

        if (! Storage::disk($disk)->put($path, $jpeg)) {
            throw new RuntimeException('Gagal menyimpan foto profil.');
        }

        $this->deleteFile($student);

        $student->forceFill(['avatar_disk' => $disk, 'avatar_path' => $path])->save();

        $this->audit->record('profile.photo_updated', 'users', $student->id, $student->id, null, [
            'size_bytes' => strlen($jpeg),
        ], $actor);
    }

    public function remove(User $student, User $actor): void
    {
        if (! $student->avatar_path) {
            return;
        }

        $this->deleteFile($student);
        $student->forceFill(['avatar_disk' => null, 'avatar_path' => null])->save();

        $this->audit->record('profile.photo_removed', 'users', $student->id, $student->id, null, [], $actor);
    }

    /**
     * Hapus berkas di penyimpanan tanpa menyentuh kolom (dipakai juga saat akun
     * dihapus atau dianonimkan).
     */
    public function deleteFile(User $user): void
    {
        if (! $user->avatar_path || ! $user->avatar_disk) {
            return;
        }

        try {
            Storage::disk($user->avatar_disk)->delete($user->avatar_path);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    private function normalize(UploadedFile $file): string
    {
        $raw = file_get_contents($file->getRealPath());
        $source = $raw === false ? false : @imagecreatefromstring($raw);

        if ($source === false) {
            throw new RuntimeException('Berkas bukan gambar yang dapat dibaca.');
        }

        $source = $this->applyOrientation($source, $file);

        $width = imagesx($source);
        $height = imagesy($source);
        $side = min($width, $height);
        $target = min(self::SIZE, $side);

        $canvas = imagecreatetruecolor($target, $target);
        // Latar putih agar PNG transparan tidak berubah hitam saat jadi JPEG.
        imagefill($canvas, 0, 0, imagecolorallocate($canvas, 255, 255, 255));
        imagecopyresampled(
            $canvas,
            $source,
            0,
            0,
            intdiv($width - $side, 2),
            intdiv($height - $side, 2),
            $target,
            $target,
            $side,
            $side,
        );

        ob_start();
        imagejpeg($canvas, null, 85);
        $jpeg = (string) ob_get_clean();

        imagedestroy($source);
        imagedestroy($canvas);

        return $jpeg;
    }

    /**
     * Foto ponsel sering disimpan miring dengan penanda orientasi EXIF;
     * putar dulu supaya hasil potongan tegak.
     */
    private function applyOrientation(\GdImage $image, UploadedFile $file): \GdImage
    {
        if (! function_exists('exif_read_data') || ! in_array($file->getMimeType(), ['image/jpeg', 'image/jpg'], true)) {
            return $image;
        }

        $exif = @exif_read_data($file->getRealPath());
        $angle = match ((int) ($exif['Orientation'] ?? 1)) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };

        if ($angle === 0) {
            return $image;
        }

        $rotated = imagerotate($image, $angle, 0);

        if ($rotated === false) {
            return $image;
        }

        imagedestroy($image);

        return $rotated;
    }
}
