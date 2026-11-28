@extends('layouts.app')

@section('titulo', 'Aprovação de conteúdos - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/listas.css') }}">
@endpush

@section('content')
<div class="lst-page">

    {{-- Título --}}
    <div class="lst-topo">
        <h1>Aprovação de conteúdos</h1>
        <p class="lst-mute">Revise os conteúdos enviados pelos profissionais, aprove para publicar ou recuse explicando o motivo.</p>
    </div>

    {{-- Cards de resumo (clicar em um deles filtra a tabela) --}}
    <div class="lst-kpis">
        <button type="button" class="lst-card lst-kpi" data-filtro="recusado" aria-pressed="false" title="Mostrar só os recusados">
            <span class="lst-icone"><i data-lucide="triangle-alert"></i></span>
            <span class="lst-kpi-texto">
                <b id="ct-recusados">0</b>
                <span class="lst-kpi-rotulo">Recusados</span>
            </span>
        </button>

        <button type="button" class="lst-card lst-kpi" data-filtro="revisao" aria-pressed="false" title="Mostrar só os aguardando revisão">
            <span class="lst-icone lst-icone--amarelo"><i data-lucide="hourglass"></i></span>
            <span class="lst-kpi-texto">
                <b id="ct-analise">0</b>
                <span class="lst-kpi-rotulo">Aguardando revisão</span>
            </span>
        </button>

        <button type="button" class="lst-card lst-kpi" data-filtro="publicado" aria-pressed="false" title="Mostrar só os publicados">
            <span class="lst-icone lst-icone--verde"><i data-lucide="check-circle-2"></i></span>
            <span class="lst-kpi-texto">
                <b id="ct-publicados">0</b>
                <span class="lst-kpi-rotulo">Publicados</span>
            </span>
        </button>
    </div>

    <div class="lst-card lst-espaco">

        {{-- Título + busca + PDF + filtro --}}
        <div class="lst-barra">
            <h3>Conteúdos</h3>

            <label class="lst-busca">
                <i data-lucide="search"></i>
                <input type="search" id="ct-busca" placeholder="Pesquisar…" aria-label="Pesquisar conteúdos" autocomplete="off">
            </label>

            <button type="button" class="lst-btn lst-btn--neutro lst-btn--pequeno" data-pdf>
                <i data-lucide="download"></i> Baixar PDF
            </button>

            <div class="lst-filtro">
                <button type="button" class="lst-btn lst-btn--primario" id="ct-filtro-btn" aria-expanded="false">
                    <i data-lucide="sliders-horizontal"></i><span id="ct-filtro-rotulo">Filtro</span>
                </button>

                <div class="lst-menu" id="ct-menu">
                    <button type="button" data-filtro="todos" aria-pressed="true"><span>Todos</span><i data-lucide="check"></i></button>
                    <button type="button" data-filtro="publicado" aria-pressed="false"><span>Publicado</span><i data-lucide="check"></i></button>
                    <button type="button" data-filtro="revisao" aria-pressed="false"><span>Em análise</span><i data-lucide="check"></i></button>
                    <button type="button" data-filtro="recusado" aria-pressed="false"><span>Recusado</span><i data-lucide="check"></i></button>
                </div>
            </div>
        </div>

        {{-- Tabela --}}
        <div class="lst-tabela-wrap">
            <table class="lst-tabela">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Profissional</th>
                        <th>Título</th>
                        <th>Categoria</th>
                        <th>Formato</th>
                        <th>Enviado em</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody id="ct-corpo">
                    @foreach ($lista as $c)
                        @php
                            $classeStatus = [
                                'revisao' => 'lst-status--pendente',
                                'publicado' => 'lst-status--ok',
                                'recusado' => 'lst-status--recusado',
                            ][$c['status']];
                            $rotuloStatus = ['revisao' => 'Em análise', 'publicado' => 'Publicado', 'recusado' => 'Recusado'][$c['status']];
                        @endphp

                        <tr data-id="{{ $c['id'] }}" data-status="{{ $c['status'] }}">
                            <td><span class="lst-mono">{{ $c['codigo'] }}</span></td>
                            <td>
                                {{ $c['profissional']['nome'] }}
                                @if ($c['profissional']['email'])
                                    <span class="lst-mute lst-rev-sub">{{ $c['profissional']['email'] }}</span>
                                @endif
                            </td>
                            <td>{{ $c['titulo'] }}</td>
                            <td>{{ $c['categoria'] ?? '—' }}</td>
                            <td>{{ $c['formato'] ?? '—' }}</td>
                            <td>{{ \Illuminate\Support\Str::before($c['enviadoEm'] ?? '', ' ') ?: '—' }}</td>
                            <td><span class="lst-status {{ $classeStatus }}">{{ $rotuloStatus }}</span></td>
                        </tr>
                    @endforeach

                    <tr id="ct-vazio" @if ($lista->isNotEmpty()) hidden @endif>
                        <td colspan="7" class="lst-vazio">Nenhum conteúdo encontrado.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <p class="lst-mute lst-dica">Clique em um conteúdo para ver tudo, aprovar ou recusar.</p>
    </div>

    {{-- Revisão completa: todos os dados do conteúdo + decisão (o JavaScript preenche) --}}
    <div class="lst-modal" id="ct-modal" role="dialog" aria-modal="true" aria-labelledby="ct-titulo">
        <div class="lst-card lst-modal-caixa lst-rev">

            <div class="lst-rev-topo">
                <span class="lst-avatar" id="ct-avatar"></span>
                <div class="lst-rev-autor">
                    <b id="ct-nome"></b>
                    <span class="lst-mute" id="ct-cargo"></span>
                </div>
                <span class="lst-status" id="ct-status"></span>
                <button type="button" class="lst-icone-btn" data-fechar aria-label="Fechar"><i data-lucide="x"></i></button>
            </div>

            <div class="lst-rev-grade">

                {{-- Conteúdo --}}
                <div class="lst-rev-principal">
                    <div class="lst-rev-capa" id="ct-capa" hidden></div>

                    <div class="lst-rev-chips" id="ct-chips"></div>

                    <h2 class="lst-rev-titulo" id="ct-titulo"></h2>
                    <p class="lst-mute" id="ct-id"></p>

                    <div class="lst-rev-bloco" id="ct-objetivo-caixa" hidden>
                        <h4 class="lst-rev-rotulo">Objetivo</h4>
                        <p id="ct-objetivo"></p>
                    </div>

                    <div class="lst-rev-bloco" id="ct-mensagem-caixa" hidden>
                        <h4 class="lst-rev-rotulo">Mensagem principal</h4>
                        <p id="ct-mensagem"></p>
                    </div>

                    <div class="lst-rev-bloco">
                        <h4 class="lst-rev-rotulo">Texto</h4>
                        <div class="lst-rev-texto" id="ct-texto"></div>
                    </div>

                    <div class="lst-rev-bloco" id="ct-chamada-caixa" hidden>
                        <h4 class="lst-rev-rotulo">Chamada para ação</h4>
                        <p id="ct-chamada"></p>
                    </div>

                    <div class="lst-rev-bloco">
                        <h4 class="lst-rev-rotulo">Fontes e referências</h4>
                        <div class="lst-rev-texto" id="ct-fontes"></div>
                    </div>
                </div>

                {{-- Dados ao lado --}}
                <div class="lst-rev-lateral">
                    <div class="lst-rev-aviso" id="ct-recusa-caixa" hidden>
                        <h4 class="lst-rev-rotulo">Motivo da recusa</h4>
                        <p id="ct-recusa"></p>
                    </div>

                    <div class="lst-info lst-rev-card">
                        <h4 class="lst-rev-rotulo">Profissional</h4>
                        <dl class="lst-rev-dados" id="ct-dados-prof"></dl>
                    </div>

                    <div class="lst-info lst-rev-card">
                        <h4 class="lst-rev-rotulo">Detalhes do conteúdo</h4>
                        <dl class="lst-rev-dados" id="ct-dados-conteudo"></dl>
                    </div>

                    <div class="lst-info lst-rev-card">
                        <h4 class="lst-rev-rotulo">Histórico</h4>
                        <dl class="lst-rev-dados" id="ct-dados-datas"></dl>
                    </div>
                </div>
            </div>

            <div class="lst-rev-rodape">
                <button type="button" class="lst-btn lst-btn--neutro" data-fechar>Fechar</button>
                <button type="button" class="lst-btn lst-btn--neutro" id="ct-recusar"><i data-lucide="x"></i> Recusar</button>
                <button type="button" class="lst-btn lst-btn--primario" id="ct-aprovar"><i data-lucide="check"></i> Aprovar e publicar</button>
            </div>
        </div>
    </div>

    {{-- Recusar: o motivo é obrigatório (o profissional vê no feedback da moderação) --}}
    <div class="lst-modal lst-modal--2" id="ct-modal-recusa" role="dialog" aria-modal="true" aria-labelledby="ct-recusa-titulo">
        <div class="lst-card lst-modal-caixa">
            <div class="lst-modal-cabeca">
                <h3 id="ct-recusa-titulo">Recusar conteúdo</h3>
                <p>O profissional vai ver este motivo e poderá corrigir e reenviar.</p>
            </div>

            <div class="lst-escrever" id="ct-motivo-caixa">
                <textarea id="ct-motivo" maxlength="1000" placeholder="Escreva o motivo..."></textarea>
            </div>
            <p class="lst-erro-msg">Escreva o motivo (pelo menos 10 letras).</p>

            <div class="lst-acoes">
                <button type="button" class="lst-btn lst-btn--neutro" id="ct-recusa-cancelar">Cancelar</button>
                <button type="button" class="lst-btn lst-btn--primario" id="ct-recusa-confirmar">Confirmar recusa</button>
            </div>
        </div>
    </div>

    {{-- Pop-up de confirmação (Sim ou Não) antes de aprovar --}}
    <div class="lst-modal lst-modal--2" id="ct-pergunta-modal" role="dialog" aria-modal="true" aria-labelledby="ct-pergunta-texto">
        <div class="lst-card lst-modal-caixa lst-modal-caixa--pergunta">
            <h3 id="ct-pergunta-texto"></h3>

            <div class="lst-acoes lst-acoes--centro">
                <button type="button" class="lst-btn lst-btn--neutro" id="ct-pergunta-nao">Não</button>
                <button type="button" class="lst-btn lst-btn--primario" id="ct-pergunta-sim">Sim</button>
            </div>
        </div>
    </div>

    {{-- Envia a decisão para o servidor --}}
    <form method="POST" id="ct-form" hidden>
        @csrf
        <input type="hidden" name="decisao" id="ct-form-decisao">
        <input type="hidden" name="motivo" id="ct-form-motivo">
    </form>

    {{-- Aviso rápido --}}
    <div class="lst-toast" id="ct-toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
</div>
@endsection

@push('scripts')
    {{-- Gerador de PDF (só esta tela usa) --}}
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"></script>

    {{-- Dados vindos do banco (Js::from protege contra </script> no texto) --}}
    <script>
        window.CONTEUDOS_APROVACAO = {{ \Illuminate\Support\Js::from($lista) }};
        window.CONTEUDOS_DECIDIR_URL = {{ \Illuminate\Support\Js::from(url('/painel/conteudos')) }};
    </script>
    <script src="{{ asset('js/aprovacao-conteudo.js') }}"></script>

    @if (session('sucesso') || session('erro') || $errors->any())
        <script>
            mostrarToast(document.getElementById('ct-toast'), {{ \Illuminate\Support\Js::from(session('sucesso') ?? session('erro') ?? $errors->first()) }});
        </script>
    @endif
@endpush
