@extends('emails.layout')

@section('titulo', 'Resposta ao seu feedback')

@section('conteudo')
    <h2>Olá{{ $feedback->nomeRemetente ? ', ' . $feedback->nomeRemetente : '' }}.</h2>

    <p>
        Obrigada por enviar o seu feedback ao <strong>Vênus</strong>.
        Veja a nossa resposta:
    </p>

    <div class="box">
        <strong>Seu feedback: {{ $feedback->assuntoFeedback }}</strong>
        <p>{{ $feedback->mensagemFeedback }}</p>
    </div>

    <div class="box">
        <strong>Nossa resposta</strong>
        <p>{!! nl2br(e($resposta)) !!}</p>
    </div>
@endsection
