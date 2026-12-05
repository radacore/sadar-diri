<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Jalur masuk siswa (zonasi, afirmasi, prestasi, ...) serta status penerima
     * bantuan PKH/KIP beserta nomornya. Nomor kartu disimpan terenkripsi.
     */
    public function up(): void
    {
        Schema::table('student_profiles', function (Blueprint $table) {
            $table->string('admission_path', 30)->nullable()->after('admission_date');
            $table->boolean('kip_recipient')->default(false)->after('admission_path');
            $table->text('kip_number')->nullable()->after('kip_recipient');
            $table->boolean('pkh_recipient')->default(false)->after('kip_number');
            $table->text('pkh_number')->nullable()->after('pkh_recipient');
        });
    }

    public function down(): void
    {
        Schema::table('student_profiles', function (Blueprint $table) {
            $table->dropColumn(['admission_path', 'kip_recipient', 'kip_number', 'pkh_recipient', 'pkh_number']);
        });
    }
};
