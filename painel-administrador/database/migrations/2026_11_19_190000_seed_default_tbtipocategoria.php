<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Categorias que aparecem em "Criar conteúdo" (vêm do banco; sem elas a lista fica vazia).
        // Só cria as que ainda não existem, então não mexe nas que já estão cadastradas.
        $categorias = [
            'Saúde mental' => 'Conteúdos sobre saúde mental e bem-estar emocional.',
            'Gravidez na adolescência' => 'Conteúdos sobre gravidez na adolescência e acompanhamento.',
            'ISTs e prevenção' => 'Conteúdos sobre infecções sexualmente transmissíveis e prevenção.',
            'Meus direitos' => 'Conteúdos sobre direitos das mulheres e das adolescentes.',
            'Métodos contraceptivos' => 'Conteúdos sobre métodos contraceptivos e planejamento.',
            'Corpo e puberdade' => 'Conteúdos sobre o corpo e as mudanças da puberdade.',
            'Rede de apoio' => 'Conteúdos sobre serviços e pessoas que oferecem apoio.',
        ];

        foreach ($categorias as $nome => $descricao) {
            if (!DB::table('tbtipocategoria')->where('nomeTipoCategoria', $nome)->exists()) {
                DB::table('tbtipocategoria')->insert([
                    'nomeTipoCategoria' => $nome,
                    'descricaoTipoCategoria' => $descricao,
                ]);
            }
        }
    }

    public function down(): void
    {
        // Não apaga categorias: podem já estar em uso por conteúdos.
    }
};
