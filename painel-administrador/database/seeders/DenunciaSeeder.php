<?php

namespace Database\Seeders;

use App\Models\Usuaria;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DenunciaSeeder extends Seeder
{
    public function run(): void
    {
        $ids = Usuaria::orderBy('codUsuario')->pluck('codUsuario')->all();
        if (count($ids) === 0) {
            return;
        }

        $admin = DB::table('tbadmin')->orderBy('codAdmin')->value('codAdmin');
        $temAcoes = Schema::hasTable('tbDenunciaAcao');
        $conteudoReal = Schema::hasTable('tbconteudo')
            ? DB::table('tbconteudo')->where('statusConteudo', 'publicado')->orderBy('codConteudo')->pluck('codConteudo')->all()
            : [];

        if ($temAcoes) {
            DB::table('tbDenunciaAcao')->delete();
        }
        DB::table('tbDenuncia')->delete();

        $msgLonga = 'Eu quero que todas vocês que usam esse site parem de usar já! É um lixo, não ouçam as postagens de nenhuma profissional daqui.';

        // tipoAlvo, autor, texto, motivo, comentário, gravidade, status, dias atrás, ação final, justificativa final
        $denuncias = [
            // ----- Mensagens -----
            ['Fórum resposta', 'Karolyne Anjos', $msgLonga, 'Calúnia e Injúria',
                'A mensagem não tem nenhum fundamento, nem argumentos, apenas xingamentos sem fundamento.', 'Alta', 'Pendente', 1],
            ['Fórum resposta', 'Agatha Volkomenn', 'Eu acho que a melhor saída pra isso é contatar aqui sroverissimo1413@hotmail.com',
                'Contato Vazado', 'O email nessa mensagem não é o email da usuária, então considero como um email falso.', 'Média', 'Pendente', 2],
            ['Fórum resposta', 'Karolyne Anjos', $msgLonga, 'Outro',
                'Não gosto da usuária, e gostaria que fosse removido e ela tivesse a conta bloqueada, por favor.', 'Baixa', 'Pendente', 3],
            ['Fórum resposta', 'Rafaela Duarte', 'Compra o meu chá emagrecedor no WhatsApp (11) 90000-0000, resolve tudo em 7 dias!',
                'Spam com propaganda de produtos', 'Está mandando isso em todas as respostas do fórum.', 'Média', 'Resolvida', 9,
                'Mensagem removida', 'Propaganda de produto sem relação com o fórum.'],
            ['Fórum resposta', 'Letícia Prado', 'Discordo, mas respeito a sua experiência. Obrigada por compartilhar.',
                'Linguagem agressiva no chat', 'Achei a resposta agressiva.', 'Baixa', 'Arquivada', 14,
                'Denúncia recusada', 'A mensagem é respeitosa e não infringe as regras da comunidade.'],

            // ----- Conteúdo (publicações, perfis e conteúdos do catálogo) -----
            ['Fórum publicação', 'Bruna Pereira', 'Pessoal, parei de tomar a medicação por conta própria e me senti ótima. Acho que ninguém precisa de remédio, é só chá e fé. Quem quiser, me chama que explico como parar.',
                'Informação de saúde enganosa', 'Está incentivando outras mulheres a interromper o tratamento.', 'Alta', 'Pendente', 1],
            ['Perfil profissional', 'Dr. Marcos Vilela', 'Terapeuta holístico com cura garantida para depressão e ansiedade em 3 sessões. Dispenso acompanhamento médico.',
                'Perfil falso de profissional', 'Não encontrei o registro dele no conselho e a promessa de cura é suspeita.', 'Alta', 'Em análise', 3],
            ['Fórum publicação', 'Camila Rocha', 'Alguém sabe indicar um bom lugar para fazer exames de rotina na zona leste? Obrigada!',
                'Conteúdo inadequado em comentário', 'Achei que era propaganda.', 'Baixa', 'Arquivada', 12,
                'Conteúdo mantido', 'É um pedido de indicação legítimo, sem propaganda.'],
            ['Fórum publicação', 'Joana Cardoso', 'Foto e dados pessoais de uma usuária expostos sem autorização, com endereço completo.',
                'Exposição de dados pessoais', 'Publicaram o endereço e o telefone de outra usuária.', 'Alta', 'Resolvida', 18,
                'Conteúdo removido', 'Expõe dados pessoais de terceira pessoa, o que viola as regras da comunidade.'],
            ['Perfil profissional', 'Dra. Helena Rocha', 'Foto de perfil com conteúdo impróprio.',
                'Foto de perfil imprópria', 'A foto não condiz com um perfil profissional.', 'Média', 'Pendente', 5],
        ];

        // Se já existir conteúdo publicado no catálogo, uma denúncia aponta para ele (a análise abre o texto de verdade)
        if (count($conteudoReal) > 0) {
            $denuncias[] = ['Conteúdo', null, null, 'Informação de saúde enganosa',
                'Acho que este conteúdo precisa de revisão: a informação parece incompleta.', 'Média', 'Pendente', 2];
        }

        foreach ($denuncias as $i => $linha) {
            [$tipo, $autor, $texto, $motivo, $comentario, $gravidade, $status, $dias] = $linha;
            $acaoFinal = $linha[8] ?? null;
            $justFinal = $linha[9] ?? null;

            $data = now()->subDays($dias)->setTime(9 + $i % 9, 15);
            $codAlvo = $tipo === 'Conteúdo' ? (string) $conteudoReal[0] : (string) ($i + 1);

            $codigo = DB::table('tbDenuncia')->insertGetId([
                'tipoAlvo' => $tipo,
                'codAlvo' => $codAlvo,
                'autorAlvoDenuncia' => $autor,
                'textoAlvoDenuncia' => $texto,
                'codUsuarioDenunciante' => $ids[($i * 5) % count($ids)],
                'motivoDenuncia' => $motivo,
                'comentarioDenuncia' => $comentario,
                'gravidade' => $gravidade,
                'statusDenuncia' => $status,
                'dataDenuncia' => $data,
                'dataDecisaoDenuncia' => in_array($status, ['Resolvida', 'Arquivada']) ? $data->copy()->addHours(5) : null,
            ], 'codDenuncia');

            if (!$temAcoes) {
                continue;
            }

            // Histórico: o que já aconteceu com a denúncia
            $historico = [];
            if ($status === 'Em análise') {
                $historico[] = ['Denúncia aceita', null, $data->copy()->addHours(2)];
            } elseif ($acaoFinal !== null) {
                if (in_array($acaoFinal, ['Conteúdo removido', 'Conteúdo mantido'], true)) {
                    $historico[] = ['Denúncia aceita', null, $data->copy()->addHours(2)];
                }
                $historico[] = [$acaoFinal, $justFinal, $data->copy()->addHours(5)];
            }

            foreach ($historico as [$acao, $just, $quando]) {
                DB::table('tbDenunciaAcao')->insert([
                    'idDenuncia' => $codigo,
                    'idAdmin' => $admin,
                    'acaoTomada' => $acao,
                    'justificativa' => $just,
                    'created_at' => $quando,
                    'updated_at' => $quando,
                ]);
            }
        }
    }
}
