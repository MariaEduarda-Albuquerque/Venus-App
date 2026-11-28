<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('tbdiarioinfluencia')) {
            return;
        }

        Schema::create('tbdiarioinfluencia', function (Blueprint $table) {
            $table->unsignedInteger('codEntrada');

            $table->string('influencia', 50);

            $table->primary(
                ['codEntrada', 'influencia'],
                'pk_diarioinfluencia'
            );

            $table->foreign('codEntrada')
                ->references('codEntrada')
                ->on('tbdiarioentrada')
                ->onUpdate('cascade')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbdiarioinfluencia');
    }
};
