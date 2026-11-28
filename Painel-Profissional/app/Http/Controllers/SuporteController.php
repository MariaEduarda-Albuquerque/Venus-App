<?php

namespace App\Http\Controllers;

use App\Models\Chamado;
use App\Models\RespostaChamado;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;

// "Fale com a equipe": o profissional relata um problema e o chamado aparece em "Suporte" no painel admin.
class SuporteController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'assunto' => 'required|string|min:5|max:150',
            'descricao' => 'required|string|min:10|max:2000',
            'anexo' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:2048',
        ], [
            'assunto.required' => 'Informe o assunto do chamado.',
            'assunto.min' => 'O assunto precisa ter pelo menos 5 caracteres.',
            'assunto.max' => 'O assunto deve ter no máximo 150 caracteres.',
            'descricao.required' => 'Descreva o problema.',
            'descricao.min' => 'Descreva o problema com pelo menos 10 caracteres.',
            'descricao.max' => 'A descrição deve ter no máximo 2000 caracteres.',
            'anexo.mimes' => 'O anexo deve ser JPG, PNG ou PDF.',
            'anexo.max' => 'O anexo deve ter no máximo 2 MB.',
            'anexo.uploaded' => 'Não foi possível enviar o anexo. Verifique o tamanho (máx. 2 MB).',
        ]);

        $caminho = $request->hasFile('anexo')
            ? $request->file('anexo')->store('chamados-suporte', 'public')
            : '';

        Chamado::create([
            'codProfissionalSaude' => session('id'),
            'assuntoChamado' => trim($request->assunto),
            'descricaoChamado' => trim($request->descricao),
            // A coluna do banco não aceita NULL, então "sem anexo" é texto vazio
            'anexoChamado' => $caminho,
            'statusChamado' => 'Aberto',
        ]);

        return redirect()->route('painel.suporte')
            ->with('sucesso', 'Chamado enviado! Nossa equipe vai analisar e retornar em breve.');
    }

    // Anexo que o próprio profissional enviou no chamado
    public function anexoChamado(int $id)
    {
        $chamado = Chamado::where('codChamado', $id)
            ->where('codProfissionalSaude', session('id'))
            ->firstOrFail();

        return $this->entregar($chamado->anexoChamado);
    }

    // Anexo de uma resposta da equipe (só de chamados deste profissional)
    public function anexoResposta(int $id, int $n)
    {
        $resposta = RespostaChamado::whereHas('chamado', fn ($q) => $q->where('codProfissionalSaude', session('id')))
            ->where('codResposta', $id)
            ->firstOrFail();

        return $this->entregar(($resposta->anexosResposta ?? [])[$n] ?? null);
    }

    private function entregar(?string $caminho)
    {
        abort_unless(
            $caminho && str_starts_with($caminho, 'chamados-suporte/') && !str_contains($caminho, '..')
                && Storage::disk('public')->exists($caminho),
            404
        );

        return Storage::disk('public')->response($caminho);
    }

    // O profissional responde à equipe dentro do mesmo chamado.
    // O chamado volta para "Aberto" (= aguardando a equipe), mesmo que estivesse resolvido.
    public function responder(Request $request, int $id)
    {
        $chamado = Chamado::where('codChamado', $id)
            ->where('codProfissionalSaude', session('id'))
            ->firstOrFail();

        $request->validate([
            'mensagem' => 'required|string|min:2|max:2000',
            'anexos' => 'nullable|array|max:5',
            'anexos.*' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
        ], [
            'mensagem.required' => 'Escreva a sua resposta.',
            'mensagem.min' => 'A resposta é muito curta.',
            'mensagem.max' => 'A resposta deve ter no máximo 2000 caracteres.',
            'anexos.max' => 'Envie no máximo 5 anexos.',
            'anexos.*.mimes' => 'Os anexos devem ser JPG, PNG ou PDF.',
            'anexos.*.max' => 'Cada anexo deve ter no máximo 2 MB.',
            'anexos.*.uploaded' => 'Não foi possível enviar um anexo. Verifique o tamanho (máx. 2 MB).',
        ]);

        $caminhos = [];
        foreach ((array) $request->file('anexos') as $arquivo) {
            $caminhos[] = $arquivo->store('chamados-suporte/respostas', 'public');
        }

        RespostaChamado::create([
            'codChamado' => $chamado->codChamado,
            'codAdmin' => null,
            'autorResposta' => 'Profissional',
            'mensagemResposta' => trim($request->mensagem),
            'anexosResposta' => $caminhos ?: null,
        ]);

        if ($chamado->statusChamado !== 'Aberto') {
            $chamado->statusChamado = 'Aberto';
            $chamado->save();
        }

        return redirect()->route('painel.suporte', ['chamado' => $chamado->codChamado])
            ->with('sucesso', 'Resposta enviada para a equipe.');
    }
}
