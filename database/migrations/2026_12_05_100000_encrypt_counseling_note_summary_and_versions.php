<?php

use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Laporan konseling: kolom "summary" kini berisi uraian masalah siswa, jadi
     * dibuat lebih panjang dan disimpan terenkripsi seperti isi catatan.
     *
     * Riwayat versi catatan sebelumnya menyimpan salinan isi catatan sebagai
     * JSON biasa (tidak terenkripsi). Kolom diubah ke teks dan isinya dienkripsi.
     */
    public function up(): void
    {
        Schema::table('counseling_notes', function (Blueprint $table) {
            $table->text('summary')->nullable()->change();
        });

        Schema::table('counseling_note_versions', function (Blueprint $table) {
            $table->longText('snapshot')->change();
        });

        DB::table('counseling_notes')->whereNotNull('summary')->orderBy('id')->each(function ($row) {
            if (! $this->isEncrypted($row->summary)) {
                DB::table('counseling_notes')->where('id', $row->id)->update(['summary' => Crypt::encryptString($row->summary)]);
            }
        });

        DB::table('counseling_note_versions')->orderBy('id')->each(function ($row) {
            if (! $this->isEncrypted($row->snapshot)) {
                DB::table('counseling_note_versions')->where('id', $row->id)->update(['snapshot' => Crypt::encryptString($row->snapshot)]);
            }
        });
    }

    public function down(): void
    {
        DB::table('counseling_notes')->whereNotNull('summary')->orderBy('id')->each(function ($row) {
            if ($this->isEncrypted($row->summary)) {
                DB::table('counseling_notes')->where('id', $row->id)->update(['summary' => mb_substr(Crypt::decryptString($row->summary), 0, 500)]);
            }
        });

        DB::table('counseling_note_versions')->orderBy('id')->each(function ($row) {
            if ($this->isEncrypted($row->snapshot)) {
                DB::table('counseling_note_versions')->where('id', $row->id)->update(['snapshot' => Crypt::decryptString($row->snapshot)]);
            }
        });

        Schema::table('counseling_note_versions', function (Blueprint $table) {
            $table->json('snapshot')->change();
        });

        Schema::table('counseling_notes', function (Blueprint $table) {
            $table->string('summary', 500)->nullable()->change();
        });
    }

    private function isEncrypted(?string $value): bool
    {
        if ($value === null || $value === '') {
            return false;
        }

        try {
            Crypt::decryptString($value);

            return true;
        } catch (DecryptException) {
            return false;
        }
    }
};
