<?php

namespace Database\Seeders;

use App\Models\User;
use Database\Seeders\Concerns\UsaColunasExistentes;
use Illuminate\Database\Seeder;

// php artisan db:seed --class=ChamadosProfissionalSeeder
//
// Alimenta a tela Suporte ("Meus chamados"): um chamado resolvido, um em
// atendimento (com resposta da equipe) e um aberto, todos do profissional 1.
class ChamadosProfissionalSeeder extends Seeder
{
    use UsaColunasExistentes;

    private const PROFISSIONAL = 1;

    // Valor gravado em autorResposta para respostas da equipe (a tela só trata 'Profissional' de forma especial).
    // Se o seu banco usar outro texto (ex.: 'Admin'), troque aqui.
    private const AUTOR_EQUIPE = 'Equipe';

    public function run(): void
    {
        if (!User::find(self::PROFISSIONAL)) {
            throw new \RuntimeException('Profissional ' . self::PROFISSIONAL . ' não existe. Rode antes o TbprofissionalsaudeTableSeeder.');
        }

        $chamadoModel = 'App\\Models\\Chamado';
        $respostaModel = 'App\\Models\\RespostaChamado';

        if (!class_exists($chamadoModel) || !class_exists($respostaModel)) {
            $this->command?->warn('Models Chamado/RespostaChamado não encontrados em App\\Models. Ajuste os nomes no topo do ChamadosProfissionalSeeder.');
            return;
        }

        // [assunto, descrição, status, aberto há (dias), [[autor, mensagem, há (dias)], ...]]
        $chamados = [
            ['Não consigo enviar a foto de perfil',
                "Ao tentar trocar a foto de perfil aparece uma mensagem de erro.\nJá tentei com JPG e PNG.",
                'Resolvido', 12, [
                    [self::AUTOR_EQUIPE, 'Olá! Identificamos um limite de tamanho no envio. Já ajustamos, tente novamente com uma imagem de até 2 MB.', 11],
                    ['Profissional', 'Funcionou, obrigada!', 11],
                    [self::AUTOR_EQUIPE, 'Que bom! Vamos encerrar este chamado. Qualquer coisa, é só responder aqui.', 10],
                ]],
            ['Dúvida sobre a verificação do cadastro',
                'Enviei meus documentos há alguns dias. Como acompanho o andamento da verificação?',
                'Em atendimento', 3, [
                    [self::AUTOR_EQUIPE, 'Olá, Helena! Seu cadastro está na fila de análise. Assim que o registro for conferido no conselho, você recebe um e-mail.', 2],
                ]],
            ['Erro ao enviar publicação para revisão',
                'Ao clicar em "Enviar para revisão" na publicação sobre alimentação na gravidez, a página recarrega sem avisar nada.',
                'Aberto', 1, []],
        ];

        foreach ($chamados as [$assunto, $descricao, $status, $abertoHa, $respostas]) {
            $chamado = $chamadoModel::firstOrNew([
                'codProfissionalSaude' => self::PROFISSIONAL,
                'assuntoChamado' => $assunto,
            ]);

            $this->gravar($chamado, [
                'codProfissionalSaude' => self::PROFISSIONAL,
                'assuntoChamado' => $assunto,
                'descricaoChamado' => $descricao,
                'statusChamado' => $status,
                'anexoChamado' => '', // coluna obrigatória; vazio = sem anexo
                'dataAbertura' => now()->subDays($abertoHa),
                'created_at' => now()->subDays($abertoHa),
                'updated_at' => now()->subDays($abertoHa),
            ]);

            foreach ($respostas as [$autor, $mensagem, $ha]) {
                $resposta = $respostaModel::firstOrNew([
                    'codChamado' => $chamado->getKey(),
                    'mensagemResposta' => $mensagem,
                ]);

                $this->gravar($resposta, [
                    'codChamado' => $chamado->getKey(),
                    'mensagemResposta' => $mensagem,
                    'anexosResposta' => $resposta->hasCast('anexosResposta') ? [] : '[]', // sem anexos
                    'autorResposta' => $autor,
                    'dataResposta' => now()->subDays($ha),
                    'created_at' => now()->subDays($ha),
                    'updated_at' => now()->subDays($ha),
                ]);
            }
        }
    }
}
