<?php

namespace App\Http\Controllers;

use App\Models\Atividade;
use App\Mail\RespostaChamadoMail;
use App\Models\Chamado;
use App\Models\RespostaChamado;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SuporteController extends Controller
{
    // Chamados de suporte abertos pelos profissionais
    public function index()
    {
        $chamados = Chamado::with(['profissional', 'respostas'])
            ->orderByDesc('dataAbertura')
            ->get();

        return view('suporte.index', compact('chamados'));
    }

    // Marcar como resolvido / reabrir: o profissional vê o novo status em "Meus chamados"
    public function atualizarStatus(Request $request, int $chamado)
    {
        $request->validate(['status' => 'required|in:Aberto,Em atendimento,Resolvido']);

        $item = Chamado::findOrFail($chamado);
        $item->statusChamado = $request->status;
        $item->save();

        Atividade::registrar(
            $request->status === 'Resolvido' ? 'Resolveu chamado de suporte' : 'Atualizou chamado de suporte',
            'ID ' . $item->codChamado . ' · ' . $item->assuntoChamado
        );

        return response()->json(['ok' => true, 'status' => $item->statusChamado]);
    }

    // O admin responde ao chamado: grava, avisa o profissional por e-mail e passa o chamado para "Em atendimento".
    // A resposta aparece para o profissional em Suporte > Meus chamados.
    public function responder(Request $request, int $chamado)
    {
        $request->validate([
            'mensagem' => 'required|string|max:2000',
            'anexos' => 'nullable|array|max:5',
            'anexos.*' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
        ], [
            'mensagem.required' => 'Escreva a resposta.',
            'mensagem.max' => 'A resposta deve ter no máximo 2000 caracteres.',
            'anexos.max' => 'Envie no máximo 5 anexos.',
            'anexos.*.mimes' => 'Os anexos devem ser JPG, PNG ou PDF.',
            'anexos.*.max' => 'Cada anexo deve ter no máximo 2 MB.',
            'anexos.*.uploaded' => 'Não foi possível enviar um anexo. Verifique o tamanho (máx. 2 MB).',
        ]);

        $item = Chamado::with('profissional')->findOrFail($chamado);

        $caminhos = [];
        foreach ((array) $request->file('anexos') as $arquivo) {
            $caminhos[] = $arquivo->store('chamados-suporte/respostas', 'public');
        }

        $resposta = RespostaChamado::create([
            'codChamado' => $item->codChamado,
            'codAdmin' => session('id'),
            'autorResposta' => 'Admin',
            'mensagemResposta' => trim($request->mensagem),
            'anexosResposta' => $caminhos ?: null,
        ]);

        // Primeira resposta: o profissional passa a ver "Em atendimento"
        if ($item->statusChamado === 'Aberto') {
            $item->statusChamado = 'Em atendimento';
            $item->save();
        }

        Atividade::registrar('Respondeu chamado de suporte', 'ID ' . $item->codChamado . ' · ' . $item->assuntoChamado);

        $emailEnviado = true;
        if ($item->profissional?->emailProfissionalSaude) {
            try {
                $base = config('venus.profissional_url')
                    ?: $request->getScheme() . '://' . $request->getHost() . ':' . config('venus.profissional_porta');

                Mail::to($item->profissional->emailProfissionalSaude)
                    ->send(new RespostaChamadoMail($item, $resposta->mensagemResposta, rtrim($base, '/') . '/suporte'));
            } catch (\Throwable $e) {
                // A resposta já está salva e aparece no painel do profissional mesmo sem o e-mail
                Log::error('Falha ao enviar e-mail da resposta do chamado', [
                    'chamado' => $item->codChamado,
                    'erro' => $e->getMessage(),
                ]);
                $emailEnviado = false;
            }
        }

        return response()->json([
            'ok' => true,
            'mensagem' => $resposta->mensagemResposta,
            'hora' => $resposta->dataResposta->format('H\hi'),
            'anexos' => $resposta->anexosParaTela(),
            'emailEnviado' => $emailEnviado,
        ]);
    }
}
