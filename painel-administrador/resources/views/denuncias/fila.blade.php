@extends('layouts.app')

@php
    $ehMensagem = $tipo === 'mensagem';
@endphp

@section('titulo', ($ehMensagem ? 'Mensagens denunciadas comunidade' : 'Conteúdo denunciado') . ' - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/listas.css') }}">
    <link rel="stylesheet" href="{{ asset('css/denuncias.css') }}">
@endpush

@section('content')
<div class="lst-page dn-page" data-token="{{ csrf_token() }}" data-tipo="{{ $tipo }}">

    {{-- Título + abas --}}
    <div class="lst-topo">
        <div>
            <h1>{{ $ehMensagem ? 'Mensagens denunciadas comunidade' : 'Conteúdo denunciado' }}</h1>
            <p class="lst-mute">
                @if ($ehMensagem)
                    Leia a mensagem e decida: ao aceitar a denúncia, a mensagem é removida da comunidade na hora.
                @else
                    Ao aceitar uma denúncia, o conteúdo vai para análise e você decide se ele será removido ou mantido.
                @endif
            </p>
        </div>

        @include('layouts.abas-denuncias', [
            'ativa' => $tipo,
            'pendentesConteudo' => $ehMensagem ? $abertasDoOutro : $contagens['abertas'],
            'pendentesMensagem' => $ehMensagem ? $contagens['abertas'] : $abertasDoOutro,
        ])
    </div>

    {{-- Cards de resumo (clicar em um deles filtra a lista) --}}
    <div class="lst-kpis dn-kpis">
        <button type="button" class="lst-card lst-kpi" data-filtro="pendente" aria-pressed="false" title="Mostrar só as pendentes">
            <span class="lst-icone lst-icone--amarelo"><i data-lucide="hourglass"></i></span>
            <span class="lst-kpi-texto">
                <b data-contagem="pendentes">{{ $contagens['pendentes'] }}</b>
                <span class="lst-kpi-rotulo">Pendentes</span>
            </span>
        </button>

        @unless ($ehMensagem)
            <button type="button" class="lst-card lst-kpi" data-filtro="analise" aria-pressed="false" title="Mostrar só as em análise">
                <span class="lst-icone"><i data-lucide="search-check"></i></span>
                <span class="lst-kpi-texto">
                    <b data-contagem="analise">{{ $contagens['analise'] }}</b>
                    <span class="lst-kpi-rotulo">Em análise</span>
                </span>
            </button>
        @endunless

        <button type="button" class="lst-card lst-kpi" data-filtro="concluida" data-resultado="Resolvida" aria-pressed="false" title="Mostrar o que foi removido">
            <span class="lst-icone lst-icone--vermelho"><i data-lucide="trash-2"></i></span>
            <span class="lst-kpi-texto">
                <b data-contagem="resolvidas">{{ $contagens['resolvidas'] }}</b>
                <span class="lst-kpi-rotulo">{{ $ehMensagem ? 'Mensagens removidas' : 'Conteúdos removidos' }}</span>
            </span>
        </button>

        <button type="button" class="lst-card lst-kpi" data-filtro="concluida" data-resultado="Arquivada" aria-pressed="false" title="Mostrar o que foi mantido">
            <span class="lst-icone lst-icone--verde"><i data-lucide="shield-check"></i></span>
            <span class="lst-kpi-texto">
                <b data-contagem="arquivadas">{{ $contagens['arquivadas'] }}</b>
                <span class="lst-kpi-rotulo">{{ $ehMensagem ? 'Denúncias recusadas' : 'Recusadas ou mantidos' }}</span>
            </span>
        </button>
    </div>

    {{-- Lista --}}
    <div class="dn-lista-area">
        <div class="lst-barra">
            <div class="lst-abas" role="group" aria-label="Status da denúncia">
                <button type="button" class="lst-aba is-active" data-filtro="pendente" aria-pressed="true">
                    Pendentes <span class="lst-aba-badge" data-contagem="pendentes">{{ $contagens['pendentes'] }}</span>
                </button>
                @unless ($ehMensagem)
                    <button type="button" class="lst-aba" data-filtro="analise" aria-pressed="false">
                        Em análise <span class="lst-aba-badge lst-aba-badge--neutro" data-contagem="analise">{{ $contagens['analise'] }}</span>
                    </button>
                @endunless
                <button type="button" class="lst-aba" data-filtro="concluida" aria-pressed="false">Concluídas</button>
                <button type="button" class="lst-aba" data-filtro="todos" aria-pressed="false">Todas</button>
            </div>

            <button type="button" class="lst-btn lst-btn--neutro lst-btn--pequeno dn-pdf" data-pdf>
                <i data-lucide="download"></i> Baixar PDF
            </button>

            <label class="lst-busca">
                <i data-lucide="search"></i>
                <input type="search" id="dn-busca" placeholder="Pesquisar…" aria-label="Pesquisar denúncias" autocomplete="off">
            </label>
        </div>

        <div class="dn-lista" id="dn-lista">
            @foreach ($itens as $d)
                @include('denuncias._cartao', ['d' => $d])
            @endforeach

            <p class="lst-vazio dn-vazio" id="dn-vazio" hidden>Nenhuma denúncia aqui.</p>
        </div>
    </div>

    {{-- Painel lateral: análise do conteúdo (o JavaScript preenche) --}}
    <div class="lst-painel dn-painel" id="dn-painel" role="dialog" aria-modal="true" aria-labelledby="dn-painel-titulo">
        <div class="lst-painel-fundo" data-fechar></div>

        <div class="lst-painel-caixa">
            <div class="lst-painel-topo">
                <h3 id="dn-painel-titulo">Análise do conteúdo</h3>
                <button type="button" class="lst-icone-btn" data-fechar aria-label="Fechar"><i data-lucide="x"></i></button>
            </div>

            <div id="dn-painel-corpo"></div>

            {{-- Decisão: só aparece enquanto a denúncia está "Em análise" --}}
            <div class="dn-decisao" id="dn-decisao" hidden>
                <label class="lst-dados-rotulo" for="dn-decisao-texto">Justificativa da decisão *</label>
                <div class="lst-escrever" id="dn-decisao-caixa">
                    <textarea id="dn-decisao-texto" rows="3" maxlength="1000" placeholder="Explique por que o conteúdo será removido ou mantido..."></textarea>
                </div>
                <p class="lst-erro-msg" id="dn-decisao-erro">Informe a justificativa antes de decidir.</p>

                <div class="lst-acoes">
                    <button type="button" class="lst-btn lst-btn--neutro" data-decidir="manter">
                        <i data-lucide="shield-check"></i> Manter conteúdo
                    </button>
                    <button type="button" class="lst-btn lst-btn--remover" data-decidir="remover">
                        <i data-lucide="trash-2"></i> Remover conteúdo
                    </button>
                </div>
            </div>
        </div>
    </div>

    {{-- Pop-up de confirmação --}}
    <div class="lst-modal" id="dn-modal" role="dialog" aria-modal="true" aria-labelledby="dn-modal-titulo">
        <div class="lst-card lst-modal-caixa lst-modal-caixa--pergunta dn-modal-caixa">
            <span class="lst-icone" id="dn-modal-icone"><i data-lucide="message-square-warning"></i></span>
            <h3 id="dn-modal-titulo"></h3>
            <p class="lst-mute" id="dn-modal-texto"></p>

            <div class="dn-modal-campo" id="dn-modal-campo" hidden>
                <label class="lst-dados-rotulo" for="dn-modal-justificativa" id="dn-modal-rotulo"></label>
                <div class="lst-escrever" id="dn-modal-caixa">
                    <textarea id="dn-modal-justificativa" rows="3" maxlength="1000"></textarea>
                </div>
                <p class="lst-erro-msg" id="dn-modal-erro">Informe a justificativa antes de confirmar.</p>
            </div>

            <div class="lst-acoes lst-acoes--centro">
                <button type="button" class="lst-btn lst-btn--neutro" id="dn-modal-cancelar">Cancelar</button>
                <button type="button" class="lst-btn lst-btn--primario" id="dn-modal-ok">Confirmar</button>
            </div>
        </div>
    </div>

    {{-- Aviso rápido --}}
    <div class="lst-toast" id="dn-toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
</div>
@endsection

@push('scripts')
    {{-- Gerador de PDF (só estas telas usam) --}}
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"></script>
    <script src="{{ asset('js/denuncias.js') }}"></script>
@endpush
