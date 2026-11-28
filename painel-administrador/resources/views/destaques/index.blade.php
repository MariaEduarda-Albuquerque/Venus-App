@extends('layouts.app')

@section('titulo', 'Destaque sazonal - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/destaque.css') }}">
@endpush

@section('content')
<div class="dst-page" id="dst-lista-pagina">

    {{-- Título --}}
    <div class="dst-topo dst-topo--botao">
        <div class="dst-topo-texto">
            <h1>Destaque sazonal</h1>
            <p class="dst-mute">Campanhas e ações com data de início e fim, como o Maio Vermelho.</p>
        </div>

        <a class="dst-btn dst-btn--primario" href="{{ route('destaques.criar') }}">
            <i data-lucide="plus"></i> Criar destaque
        </a>
    </div>

    <div class="dst-lista" id="dst-lista">
        @foreach ($destaques as $d)
            @php
                $encerrado = $d->encerrado();
                $imagem = $d->urlPeca();
            @endphp

            <article class="dst-card dst-destaque">
                {{-- Cabeçalho: título e selo à esquerda, "Editar" no canto direito --}}
                <div class="dst-destaque-cabeca">
                    <div class="dst-destaque-titulo">
                        <h2>{{ $d->tituloDestaque }}</h2>
                        <span class="dst-chip {{ $encerrado ? '' : 'dst-chip--ok' }}">{{ $encerrado ? 'Encerrado' : 'Publicado' }}</span>
                    </div>

                    <a class="dst-btn dst-btn--neutro dst-btn--pequeno dst-destaque-editar" href="{{ route('destaques.edit', $d->codDestaque) }}">
                        <i data-lucide="pencil"></i> Editar
                    </a>
                </div>

                <p class="dst-categoria dst-mute">{{ $d->categoria?->nomeTipoCategoria ?? 'Sem categoria' }}</p>

                <div class="dst-destaque-corpo">
                    <div class="dst-destaque-info">
                        <dl class="dst-resumo">
                            <dt>Objetivo</dt><dd>{{ $d->objetivoDestaque }}</dd>
                            <dt>Público</dt><dd>{{ $d->publicoAlvoDestaque }} ({{ $d->faixaEtariaDestaque }})</dd>
                            <dt>Período</dt><dd>{{ $d->dataInicioDestaque->format('d/m/Y') }} a {{ $d->dataFimDestaque->format('d/m/Y') }} ({{ $d->duracaoDias }} dias)</dd>
                            <dt>Chamada</dt><dd>{{ $d->chamadaAcaoDestaque }}</dd>
                            <dt>Fontes</dt><dd>{{ $d->fontesDestaque }}</dd>
                            <dt>Tags</dt>
                            <dd>
                                @forelse ($d->tags() as $tag)
                                    <span class="dst-chip">#{{ $tag }}</span>
                                @empty
                                    —
                                @endforelse
                            </dd>
                        </dl>
                    </div>

                    {{-- Prévia: a capa escolhida; se faltar ou não carregar, aparece o degradê com a mensagem --}}
                    <div class="dst-imagem {{ $imagem ? 'tem-foto' : '' }}">
                        @if ($imagem)
                            <img src="{{ $imagem }}" alt="Capa do destaque {{ $d->tituloDestaque }}" loading="lazy"
                                 onerror="var q=this.parentElement; this.remove(); q.classList.remove('tem-foto');">
                        @endif
                        <span>{{ $d->mensagemPrincipalDestaque }}</span>
                    </div>
                </div>
            </article>
        @endforeach
    </div>

    @if ($destaques->isEmpty())
        <div class="dst-card dst-vazio-lista">
            <p class="dst-mute">Nenhum destaque publicado ainda.</p>
        </div>
    @endif

    {{-- Aviso rápido (mensagem que veio do controller) --}}
    <div class="dst-toast" id="dst-toast" role="status" aria-live="polite" @if (session('sucesso')) data-mensagem="{{ session('sucesso') }}" @endif>
        <i data-lucide="check-circle-2"></i>
        <span></span>
    </div>

</div>
@endsection

@push('scripts')
    <script src="{{ asset('js/destaques.js') }}"></script>
@endpush
