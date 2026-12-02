<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('action_targets', function (Blueprint $table) {
            $table->date('due_date')->nullable()->after('success_indicator');
        });
    }

    public function down(): void
    {
        Schema::table('action_targets', function (Blueprint $table) {
            $table->dropColumn('due_date');
        });
    }
};
