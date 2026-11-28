<?php

namespace Database\Seeders;

use App\Models\Usuaria;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Feedbacks de exemplo das usuárias do app (opcional): php artisan db:seed --class=FeedbackSeeder
 * Se o e-mail existir entre as usuárias, o feedback fica ligado a ela;
 * senão, fica anônimo. Funciona com os dois formatos da tabela tbfeedback (painel e app).
 * Pode rodar mais de uma vez: o feedback que já existe não é duplicado.
 */
class FeedbackSeeder extends Seeder
{
    public function run(): void
    {
        if (!Schema::hasTable('tbfeedback')) {
            return;
        }

        $formatoApp = Schema::hasColumn('tbfeedback', 'comentario');

        // e-mail da usuária (null = anônimo), assunto, mensagem, estrelas, dias desde o envio
        $feedbacks = [
            ['anabeatrizlima@exemplo.com', 'A interface do app está bugada', 'Alguns botões não respondem no app e a tela de perfil trava ao rolar.', 2, 160],
            ['camilarocha@exemplo.com', 'Pode melhorar', 'Gostaria de lembretes para o meu ciclo e para tomar remédio.', 3, 90],
            ['julianamartins@exemplo.com', 'Conteúdos úteis, Visual bonito', 'Adorei os conteúdos, são fáceis de entender.', 5, 20],
            [null, 'Falta só o conteúdo sobre câncer de mama', 'Falta só o conteúdo sobre câncer de mama para ficar completo.', 4, 200],
            [null, 'Ainda está bem incompleto', 'Ainda está bem incompleto, faltam várias funções.', 3, 320],
            [null, 'Encontrei um problema', 'O mapa demora muito para carregar as unidades de saúde.', 2, 45],
            [null, 'Fácil de usar', 'App simples e acolhedor.', 5, 9],
        ];

        foreach ($feedbacks as [$email, $assunto, $mensagem, $nota, $dias]) {
            $usuaria = $email ? Usuaria::where('emailUsuario', $email)->first() : null;
            $data = now()->subDays($dias);

            // Já existe um feedback igual (mesmo assunto e mesma mensagem)? Então não cria de novo.
            $jaExiste = DB::table('tbfeedback')
                ->where('assuntoFeedback', $assunto)
                ->where($formatoApp ? 'comentario' : 'mensagemFeedback', $mensagem)
                ->exists();
            if ($jaExiste) {
                continue;
            }

            if ($formatoApp) {
                $categoria = $nota >= 4 ? 'elogio' : ($nota === 3 ? 'outro' : 'problema_tecnico');

                DB::table('tbfeedback')->insert([
                    'autorTipo' => 'usuaria',
                    'codUsuario' => $usuaria?->codUsuario,
                    'nota' => $nota,
                    'categoriaFeedback' => $categoria,
                    'assuntoFeedback' => $assunto,
                    'comentario' => $mensagem,
                    'statusFeedback' => 'enviado',
                    'dataFeedback' => $data,
                ]);

                continue;
            }

            $linha = [
                'codUsuario' => $usuaria?->codUsuario,
                'assuntoFeedback' => $assunto,
                'mensagemFeedback' => $mensagem,
                'statusFeedback' => 'Pendente',
                'dataEnvio' => $data,
            ];
            if (Schema::hasColumn('tbfeedback', 'nota')) {
                $linha['nota'] = $nota;
            }

            DB::table('tbfeedback')->insert($linha);
        }
    }
}
