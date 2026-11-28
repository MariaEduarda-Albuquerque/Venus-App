<?php

namespace App\Http\Controllers;

use App\Models\Feedback;
use Illuminate\Support\Facades\Schema;

class FeedbackController extends Controller
{
    // Lista de feedbacks (só leitura): o administrador vê a mensagem e as estrelas, não responde
    public function index()
    {
        // Se a tabela ainda não existe, a tela abre vazia em vez de dar erro
        // Só feedbacks das usuárias do app (os de profissionais não entram nesta tela)
        $feedbacks = Schema::hasTable((new Feedback)->getTable())
            ? Feedback::with('usuaria')->dasUsuarias()->orderByDesc(Feedback::colunaData())->orderByDesc('codFeedback')->get()
            : collect();

        $comNota = $feedbacks->filter(fn ($f) => $f->estrelas !== null);
        $media = $comNota->isNotEmpty() ? round($comNota->avg('estrelas'), 1) : null;

        return view('feedbacks.index', compact('feedbacks', 'media'));
    }
}
