@extends('layouts.app')

@section('titulo', 'Mensagens denunciadas - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/listas.css') }}">
@endpush

@section('content')
<div class="lst-page">

    {{-- Título + abas (denúncias | mensagens denunciadas) --}}
    <div class="lst-topo">
        <div>
            <h1>Mensagens denunciadas</h1>
            <p class="lst-mute">Analise as mensagens denunciadas pelas usuárias e aceite ou recuse cada denúncia.</p>
        </div>

        @include('layouts.abas-denuncias', ['ativa' => 'mensagens'])
    </div>

    <div class="lst-card">

        {{-- Abas de status + busca (o adm.js desenha a lista em #m-lista) --}}
        <div class="lst-barra">
            <div class="lst-abas" role="group" aria-label="Status da denúncia">
                <button type="button" class="lst-aba is-active" data-ms="p" aria-pressed="true">
                    Pendentes <span class="lst-aba-badge" id="m-pend">0</span>
                </button>
                <button type="button" class="lst-aba" data-ms="a" aria-pressed="false">Aceitas</button>
                <button type="button" class="lst-aba" data-ms="x" aria-pressed="false">Recusadas</button>
            </div>

            <label class="lst-busca msg-busca">
                <i data-lucide="search"></i>
                <input type="search" id="m-busca" placeholder="Pesquisar…" aria-label="Pesquisar mensagens denunciadas" autocomplete="off">
            </label>
        </div>

        <div id="m-lista"></div>
    </div>

    {{-- Pop-up de confirmação (aceitar / recusar) --}}
    <div class="lst-modal" id="m-confirma-modal" role="dialog" aria-modal="true" aria-labelledby="m-confirma-titulo">
        <div class="lst-card lst-modal-caixa lst-modal-caixa--pergunta">
            <span class="lst-icone"><i data-lucide="message-square-warning"></i></span>
            <h3 id="m-confirma-titulo"></h3>
            <p class="lst-mute" id="m-confirma-texto"></p>

            <div class="lst-acoes lst-acoes--centro">
                <button type="button" class="lst-btn lst-btn--neutro" id="m-confirma-cancelar">Cancelar</button>
                <button type="button" class="lst-btn lst-btn--primario" id="m-confirma-ok">Confirmar</button>
            </div>
        </div>
    </div>

    {{-- Aviso rápido --}}
    <div class="lst-toast" id="toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
</div>
@endsection
