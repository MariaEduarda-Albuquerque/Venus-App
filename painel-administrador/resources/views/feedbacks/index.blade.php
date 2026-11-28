@extends('layouts.app')

@section('titulo', 'Feedbacks - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/listas.css') }}">
@endpush

@section('content')
<div class="lst-page">

    {{-- Título --}}
    <div class="lst-topo">
        <div>
            <h1>Feedbacks</h1>
            <p class="lst-mute">Veja o que as usuárias do app enviaram sobre o Vênus e quantas estrelas deram.</p>
        </div>

        <button type="button" class="lst-btn lst-btn--neutro" data-pdf>
            <i data-lucide="download"></i> Baixar PDF
        </button>
    </div>

    {{-- Cards de resumo (os de total e positivos filtram a tabela; o adm.js preenche os números) --}}
    <div class="lst-kpis">
        <button type="button" class="lst-card lst-kpi is-active" data-filtro="todos" aria-pressed="true" title="Mostrar todos os feedbacks">
            <span class="lst-icone"><i data-lucide="message-square-text"></i></span>
            <span class="lst-kpi-texto">
                <b id="fb-total">0</b>
                <span class="lst-kpi-rotulo">Total de feedbacks</span>
            </span>
        </button>

        <div class="lst-card lst-kpi" title="Média das estrelas dadas pelas usuárias">
            <span class="lst-icone lst-icone--amarelo"><i data-lucide="star"></i></span>
            <span class="lst-kpi-texto">
                <b id="fb-media">{{ $media !== null ? number_format($media, 1, ',', '') : '–' }}</b>
                <span class="lst-kpi-rotulo">Nota média (de 5)</span>
            </span>
        </div>

        <button type="button" class="lst-card lst-kpi" data-filtro="positivo" aria-pressed="false" title="Mostrar só as avaliações com 4 ou 5 estrelas">
            <span class="lst-icone lst-icone--verde"><i data-lucide="thumbs-up"></i></span>
            <span class="lst-kpi-texto">
                <b id="fb-positivos">0</b>
                <span class="lst-kpi-rotulo">Com 4 ou 5 estrelas</span>
            </span>
        </button>
    </div>

    {{-- Tabela --}}
    <div class="lst-card lst-espaco">
        <div class="lst-barra">
            <h3>Feedbacks</h3>

            <div class="lst-abas" role="group" aria-label="Filtrar por estrelas">
                <button type="button" class="lst-aba is-active" data-filtro="todos" aria-pressed="true">Todos</button>
                <button type="button" class="lst-aba" data-filtro="positivo" aria-pressed="false">4 e 5 estrelas</button>
                <button type="button" class="lst-aba" data-filtro="neutro" aria-pressed="false">3 estrelas</button>
                <button type="button" class="lst-aba" data-filtro="negativo" aria-pressed="false">1 e 2 estrelas</button>
            </div>

            <label class="lst-busca">
                <i data-lucide="search"></i>
                <input type="search" id="fb-busca" placeholder="Pesquisar…" aria-label="Pesquisar feedbacks" autocomplete="off">
            </label>
        </div>

        <div class="lst-tabela-wrap">
            <table class="lst-tabela">
                <thead>
                    <tr>
                        <th><button type="button" class="lst-ordenar" data-ordenar="id">ID</button></th>
                        <th><button type="button" class="lst-ordenar" data-ordenar="email">Usuária</button></th>
                        <th><button type="button" class="lst-ordenar" data-ordenar="assunto">Assunto</button></th>
                        <th><button type="button" class="lst-ordenar" data-ordenar="nota">Estrelas</button></th>
                        <th><button type="button" class="lst-ordenar" data-ordenar="data">Data</button></th>
                        <th></th>
                    </tr>
                </thead>

                <tbody id="fb-corpo">
                    @foreach ($feedbacks as $f)
                        @php
                            $email = $f->email;
                            $estrelas = $f->estrelas;
                            $faixa = $estrelas === null ? 'sem-nota' : ($estrelas >= 4 ? 'positivo' : ($estrelas === 3 ? 'neutro' : 'negativo'));
                        @endphp

                        <tr data-id="{{ $f->codigo() }}"
                            data-email="{{ $email }}"
                            data-data="{{ $f->enviadoEm?->format('Y-m-d') }}"
                            data-nota="{{ $estrelas ?? 0 }}"
                            data-status="{{ $faixa }}"
                            data-mensagem="{{ $f->mensagem }}"
                            tabindex="0">

                            <td class="lst-mono">{{ $f->codigo() }}</td>
                            <td>
                                @if ($email)
                                    {{ $email }}
                                @else
                                    <span class="lst-mute">Anônimo</span>
                                @endif
                            </td>
                            <td>{{ $f->assunto }}</td>
                            <td>
                                @if ($estrelas !== null)
                                    <span class="lst-estrelas" role="img" aria-label="{{ $estrelas }} de 5 estrelas" title="{{ $estrelas }} de 5 estrelas">{{ str_repeat('★', $estrelas) }}<span class="lst-estrelas-vazias">{{ str_repeat('★', 5 - $estrelas) }}</span></span>
                                @else
                                    <span class="lst-mute">Sem nota</span>
                                @endif
                            </td>
                            <td>{{ $f->enviadoEm?->format('d/m/Y') }}</td>
                            <td><button type="button" class="lst-btn lst-btn--neutro lst-btn--pequeno">Ver</button></td>
                        </tr>
                    @endforeach

                    <tr id="fb-vazio" @if ($feedbacks->isNotEmpty()) hidden @endif>
                        <td colspan="6" class="lst-vazio">Nenhum feedback encontrado.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <p class="lst-mute lst-dica">Clique em um feedback para ler a mensagem completa.</p>
    </div>

    {{-- Pop-up do feedback (o JavaScript preenche) --}}
    <div class="lst-modal" id="fb-modal">
        <div class="lst-card lst-modal-caixa" role="dialog" aria-modal="true" aria-labelledby="fb-nome">
            <div class="lst-modal-topo">
                <div class="lst-avatar" id="fb-avatar"></div>
                <div>
                    <b id="fb-nome"></b>
                    <span class="lst-mute" id="fb-meta"></span>
                </div>
                <button type="button" class="lst-icone-btn" data-fechar aria-label="Fechar"><i data-lucide="x"></i></button>
            </div>

            <div class="lst-modal-corpo">
                <span class="lst-mute">Estrelas</span>
                <b id="fb-estrelas"></b>
                <span class="lst-mute">Assunto</span>
                <b id="fb-assunto"></b>
                <blockquote class="lst-citacao" id="fb-mensagem"></blockquote>
            </div>

            <div class="lst-acoes">
                <button type="button" class="lst-btn lst-btn--neutro" data-fechar>Fechar</button>
            </div>
        </div>
    </div>

    {{-- Aviso rápido --}}
    <div class="lst-toast" id="fb-toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
</div>
@endsection

@push('scripts')
    {{-- Gerador de PDF (só esta tela usa) --}}
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"></script>
@endpush
