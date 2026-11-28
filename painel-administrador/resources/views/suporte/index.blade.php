@extends('layouts.app')

@section('titulo', 'Suporte - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/suporte.css') }}">
@endpush

@section('content')
@php
    $abertos = $chamados->where('statusChamado', '!=', 'Resolvido')->count();
@endphp

<div class="head">
    <h1>Suporte</h1>
    <span class="sm" id="sup-contagem">{{ $abertos }} chamados abertos</span>
</div>

<div class="sup" data-url-status="{{ url('/painel/suporte') }}" data-url-base="{{ url('/painel/suporte') }}" data-token="{{ csrf_token() }}">

    {{-- ---------- Lista de chamados ---------- --}}
    <div class="card">
        <div class="tabs" style="box-shadow:none;background:#F7F3F3;margin-bottom:12px">
            <button type="button" class="tab on" data-aba="o">Abertos</button>
            <button type="button" class="tab" data-aba="r">Resolvidos</button>
        </div>

        <label class="sbox" style="width:100%">
            <i data-lucide="search"></i>
            <input id="sup-busca" type="search" placeholder="Buscar chamado…" aria-label="Buscar chamado" autocomplete="off" style="width:100%">
        </label>

        <div class="tl" id="sup-lista">
            @foreach ($chamados as $c)
                @php
                    $nome = $c->profissional?->nomeProfissionalSaude ?? 'Profissional removido';
                    $resolvido = $c->statusChamado === 'Resolvido';
                @endphp
                <button type="button" class="ti"
                        data-id="{{ $c->codChamado }}"
                        data-status="{{ $resolvido ? 'r' : 'o' }}"
                        data-texto="{{ $c->codChamado }} {{ $c->assuntoChamado }} {{ $nome }}">
                    <b>
                        @if ($c->statusChamado === 'Aberto')
                            <span class="ud"></span>
                        @endif
                        ID {{ $c->codChamado }}
                    </b>
                    <div class="sub2">{{ $c->assuntoChamado }}</div>
                    <div class="sub2">{{ $nome }}</div>
                </button>
            @endforeach

            <p class="vazio" id="sup-vazio" hidden>Nenhum chamado.</p>
        </div>
    </div>

    {{-- ---------- Conversa ---------- --}}
    <div class="card">

        @foreach ($chamados as $c)
            @php
                $nome = $c->profissional?->nomeProfissionalSaude ?? 'Profissional removido';
                $email = $c->profissional?->emailProfissionalSaude ?? '—';
                $data = $c->dataAbertura->copy()->locale('pt_BR');
            @endphp

            <div class="chamado" data-id="{{ $c->codChamado }}" hidden>
                <div class="th">
                    <div>
                        <h3><span>ID {{ $c->codChamado }} -</span> {{ $c->assuntoChamado }}</h3>
                        <p class="sm" style="margin-top:3px">
                            {{ ucfirst($data->translatedFormat('l, H\hi')) }} ({{ $data->diffForHumans() }})
                        </p>
                    </div>

                    <div class="nv">
                        <button type="button" class="btn g s" data-resolver>
                            <i data-lucide="check"></i><span> Marcar como resolvido</span>
                        </button>
                        <button type="button" class="nvb" data-anterior aria-label="Anterior"><i data-lucide="chevron-left"></i></button>
                        <button type="button" class="nvb" data-proximo aria-label="Próximo"><i data-lucide="chevron-right"></i></button>
                    </div>
                </div>

                <div class="thr">
                    <div class="bub">
                        <div class="mav">{{ mb_strtoupper(mb_substr($nome, 0, 1)) }}</div>
                        <div>
                            <div class="nm">{{ $nome }}</div>
                            <div class="em">{{ $email }} · {{ $data->format('H\hi') }}</div>
                            <div class="bd2">{{ $c->descricaoChamado }}</div>
                            @if ($c->anexoChamado)
                                <a class="fc" href="{{ route('arquivos.mostrar', ['caminho' => $c->anexoChamado]) }}" target="_blank" rel="noopener"><i data-lucide="paperclip"></i>{{ basename($c->anexoChamado) }}</a>
                            @endif
                        </div>
                    </div>

                    {{-- Respostas já enviadas pela equipe (o profissional vê as mesmas em Meus chamados) --}}
                    @foreach ($c->respostas as $r)
                        @php $doProfissional = $r->autorResposta === 'Profissional'; @endphp
                        <div class="bub {{ $doProfissional ? '' : 's' }}">
                            <div class="mav">{{ $doProfissional ? mb_strtoupper(mb_substr($nome, 0, 1)) : 'V' }}</div>
                            <div>
                                <div class="nm">{{ $doProfissional ? $nome : 'Suporte Vênus' }}</div>
                                <div class="em">{{ $r->dataResposta->format('d/m/Y H\hi') }}</div>
                                <div class="bd2">{{ $r->mensagemResposta }}</div>
                                @foreach ($r->anexosParaTela() as $anexo)
                                    <a class="fc" href="{{ $anexo['url'] }}" target="_blank" rel="noopener"><i data-lucide="paperclip"></i>{{ $anexo['nome'] }}</a>
                                @endforeach
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        @endforeach

        {{-- Nenhum chamado selecionado --}}
        <div class="empty" id="sup-sem-chamado" hidden>
            <div class="ico" style="margin:0 auto 12px"><i data-lucide="inbox"></i></div>
            Nenhum chamado selecionado.
        </div>

        {{-- Caixa de resposta --}}
        <div class="resposta-area" id="sup-resposta-area" hidden>
            <div class="qr">
                <button type="button" data-rapida="Olá! Estamos analisando o seu chamado e retornaremos em breve.">Em análise</button>
                <button type="button" data-rapida="Olá! O problema foi corrigido. Pode confirmar se tudo funciona normalmente?">Problema corrigido</button>
                <button type="button" data-rapida="Olá! Para continuar, pode nos enviar mais detalhes ou uma captura de tela?">Pedir mais detalhes</button>
            </div>

            <div class="cmp">
                <textarea id="sup-resposta" placeholder="Digite sua resposta aqui…" aria-label="Resposta"></textarea>
                <div id="sup-anexos"></div>
                <div class="bar">
                    <button type="button" class="btn g s" id="sup-anexar"><i data-lucide="paperclip"></i>Anexar</button>
                    <span class="sm">Ctrl + Enter envia</span>
                    <button type="button" class="btn p s" id="sup-enviar" disabled>Responder<i data-lucide="send"></i></button>
                </div>
            </div>
            <input type="file" id="sup-arquivo" accept=".jpg,.jpeg,.png,.pdf" multiple hidden>
        </div>
    </div>
</div>

{{-- Pop-up de confirmação (resolver / reabrir) --}}
<div class="sup-modal" id="sup-confirma-modal" aria-hidden="true">
    <div class="sup-modal-caixa" role="dialog" aria-modal="true" aria-labelledby="sup-confirma-titulo">
        <span class="sup-modal-icone"><i data-lucide="check-circle-2"></i></span>
        <h3 id="sup-confirma-titulo">Marcar como resolvido?</h3>
        <p class="sm">Você pode mudar isso depois, se precisar.</p>
        <div class="sup-modal-acoes">
            <button type="button" class="btn g" id="sup-confirma-cancelar">Cancelar</button>
            <button type="button" class="btn p" id="sup-confirma-ok">Confirmar</button>
        </div>
    </div>
</div>

{{-- Aviso rápido --}}
<div class="toast" id="sup-toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
@endsection
