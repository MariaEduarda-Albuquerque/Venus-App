<?php

namespace Database\Seeders;

use App\Models\TipoCategoria;
use App\Models\TipoConteudo;
use Illuminate\Database\Seeder;

class ConteudoSeeder extends Seeder
{
    public function run(): void
    {
<<<<<<< HEAD
        foreach (['Contraceptivos', 'Gravidez', 'Pré-natal', 'Pós-parto', 'ISTs', 'Direitos',  'Corpo', 'Saúde sexual', 'Saúde mental', 'Rede de Apoio', 'Ciclo menstrual', 'Menopausa', 'Prevenção de câncer', 'Endometriose', 'Ovário Policístico'] as $nome) {
            TipoCategoria::firstOrCreate(['nomeTipoCategoria' => $nome]);
        }

        foreach (['Artigo', 'Vídeo', 'Infográfico'] as $descricao) {
=======
        foreach (['Contraceptivos', 'Gravidez', 'Pré-natal', 'Pós-parto', 'ISTs', 'Direitos', 'Corpo', 'Saúde sexual', 'Saúde mental', 'Rede de Apoio', 'Ciclo menstrual', 'Menopausa', 'Prevenção de câncer', 'Endometriose', 'Ovário Policístico'] as $nome) {
            TipoCategoria::firstOrCreate(['nomeTipoCategoria' => $nome]);
        }

        // "Campanha" é usado pelas publicações do tipo campanha (inscritas, etc.)
        foreach (['Artigo', 'Vídeo', 'Infográfico', 'Campanha'] as $descricao) {
>>>>>>> bd1144e (atualiza tudo)
            TipoConteudo::firstOrCreate(['descricaoTipoConteudo' => $descricao]);
        }
    }
}
<<<<<<< HEAD
 
=======
>>>>>>> bd1144e (atualiza tudo)
