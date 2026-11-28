@extends('emails.layout')

@section('titulo', 'Resposta ao seu chamado')

@section('conteudo')
    <h2>Olá{{ $chamado->profissional ? ', ' . $chamado->profissional->nomeProfissionalSaude : '' }}.</h2>

    <p>
        A equipe do <strong>Vênus</strong> respondeu ao seu chamado de suporte.
    </p>

    <div class="box">
        <strong>Seu chamado: {{ $chamado->assuntoChamado }}</strong>
        <p>{!! nl2br(e($chamado->descricaoChamado)) !!}</p>
    </div>

    <div class="box">
        <strong>Nossa resposta</strong>
        <p>{!! nl2br(e($resposta)) !!}</p>
    </div>

    <p>Você também pode ver a resposta, com os anexos, em <a href="{{ $link }}">Suporte &gt; Meus chamados</a> no seu painel.</p>
@endsection
