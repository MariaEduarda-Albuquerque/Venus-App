
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tbforumresposta', function (Blueprint $table) {
            $table->boolean('anonima')
                ->default(false)
                ->after('textoResposta');

            $table->string('aliasAnonimo', 50)
                ->nullable()
                ->after('anonima');
        });
    }

    public function down(): void
    {
        Schema::table('tbforumresposta', function (Blueprint $table) {
            $table->dropColumn([
                'aliasAnonimo',
                'anonima'
            ]);
        });
    }
};
