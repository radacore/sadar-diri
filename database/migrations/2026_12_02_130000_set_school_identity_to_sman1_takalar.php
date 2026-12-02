<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Mengganti identitas sekolah contoh dengan data resmi SMA Negeri 1 Takalar
 * (referensi.data.kemdikbud.go.id, NPSN 40301548).
 *
 * Hanya menimpa nilai yang masih berupa contoh bawaan atau belum ada,
 * sehingga isian yang sudah diubah admin lewat menu Pengaturan tidak tertimpa.
 */
return new class extends Migration
{
    private const VALUES = [
        'school.name' => ['SMA Negeri 1 Takalar', 'SMA Negeri 1 Contoh'],
        'school.npsn' => ['40301548', '12345678'],
        'school.address' => ['Jl. Tikolla Dg. Leo, Pattallassang, Kab. Takalar, Sulawesi Selatan 92212', 'Jl. Pendidikan No. 1, Kota Contoh'],
        'school.map_query' => ['SMA Negeri 1 Takalar, Jl. Tikolla Dg. Leo, Pattallassang, Takalar', null],
    ];

    public function up(): void
    {
        foreach (self::VALUES as $key => [$value, $placeholder]) {
            $row = DB::table('settings')->where('key', $key)->first();

            if (! $row) {
                DB::table('settings')->insert([
                    'key' => $key,
                    'value' => $value,
                    'group' => 'school',
                    'type' => 'string',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                continue;
            }

            if ($row->value === null || $row->value === '' || $row->value === $placeholder) {
                DB::table('settings')->where('key', $key)->update(['value' => $value, 'updated_at' => now()]);
            }
        }

        Cache::forget('settings:all');
    }

    public function down(): void
    {
        foreach (self::VALUES as $key => [$value, $placeholder]) {
            if ($placeholder === null) {
                DB::table('settings')->where('key', $key)->where('value', $value)->delete();

                continue;
            }

            DB::table('settings')->where('key', $key)->where('value', $value)->update(['value' => $placeholder, 'updated_at' => now()]);
        }

        Cache::forget('settings:all');
    }
};
