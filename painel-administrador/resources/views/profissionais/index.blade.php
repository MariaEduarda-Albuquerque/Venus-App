@extends('layouts.app')

@section('titulo', 'Contas de profissionais - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/listas.css') }}">
@endpush

@section('content')
<div class="lst-page">

    {{-- Título --}}
    <div class="lst-topo">
        <div>
            <h1>Contas de profissionais</h1>
            <p class="lst-mute">Consulte a situação da conta e do cadastro de cada profissional de saúde.</p>
        </div>

        <div>
            <button type="button" class="lst-btn lst-btn--neutro lst-btn--pequeno" onclick="baixarPdfProfissionais()">
                <i data-lucide="download"></i> Baixar PDF
            </button>
        </div>
    </div>

    {{-- Abas: usuárias | profissionais --}}
    @include('layouts.abas-contas', ['ativa' => 'profissionais'])

    <div class="lst-card lst-espaco">

        {{-- Busca + filtro de status (os dois recarregam a página com ?busca= e ?status=) --}}
        <div class="lst-barra lst-barra--contas">
            <h3>Profissionais</h3>

            <form method="GET" action="{{ route('profissionais.index') }}" class="lst-busca">
                @if ($status)
                    <input type="hidden" name="status" value="{{ $status }}">
                @endif
                <button type="submit" class="lst-icone-btn" aria-label="Pesquisar"><i data-lucide="search"></i></button>
                <input type="search" name="busca" value="{{ $busca }}" placeholder="Buscar por nome ou e-mail" autocomplete="off">
            </form>

            <div class="lst-filtro lst-filtro--fim">
                <button type="button" class="lst-btn lst-btn--primario" id="lu-filtro-btn" aria-expanded="false">
                    <i data-lucide="sliders-horizontal"></i><span>{{ $status ? $statusLista[$status] : 'Filtro' }}</span>
                </button>

                <div class="lst-menu" id="lu-menu">
                    <a href="{{ route('profissionais.index', array_filter(['busca' => $busca])) }}"
                       @if (!$status) aria-pressed="true" @endif>
                        <span>Todas</span><i data-lucide="check"></i>
                    </a>
                    @foreach ($statusLista as $chave => $rotulo)
                        <a href="{{ route('profissionais.index', array_filter(['busca' => $busca, 'status' => $chave])) }}"
                           @if ($status === $chave) aria-pressed="true" @endif>
                            <span>{{ $rotulo }}</span><i data-lucide="check"></i>
                        </a>
                    @endforeach
                </div>
            </div>
        </div>

        {{-- Tabela --}}
        <div class="lst-tabela-wrap">
            <table class="lst-tabela lst-tabela--larga">
                <thead>
                    <tr>
                        <th>Profissional</th>
                        <th>Conselho</th>
                        <th>Cadastro em</th>
                        <th>Verificação</th>
                        <th>Conta</th>
                        <th></th>
                    </tr>
                </thead>

                <tbody>
                    @forelse ($profissionais as $p)
                        <tr>
                            <td>
                                <div class="lst-pessoa">
                                    <span class="lst-avatar">{{ $p->inicial }}</span>
                                    <div>
                                        <b>{{ $p->nomeProfissionalSaude }}</b>
                                        <span class="lst-mute">{{ $p->emailProfissionalSaude }}</span>
                                    </div>
                                </div>
                            </td>
                            <td>{{ $p->conselho }}</td>
                            <td>{{ $p->dataCadastro->format('d/m/Y') }}</td>
                            <td><span class="lst-status {{ $p->status_verificacao_classe }}">{{ $p->status_rotulo }}</span></td>
                            <td><span class="lst-status {{ $p->status_conta_classe }}">{{ $p->statusConta }}</span></td>
                            <td>
                                {{-- Os dados completos ficam na tela de análise do cadastro --}}
                                <a href="{{ route('cadastros.show', $p->codProfissionalSaude) }}" class="lst-btn lst-btn--pequeno lst-btn--neutro" style="background-color: #9B1B2A;">Ver</a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="lst-vazio">Nenhum profissional encontrado.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <p class="lst-mute lst-dica">
            @if ($profissionais->total())
                Mostrando {{ $profissionais->firstItem() }}–{{ $profissionais->lastItem() }} de {{ $profissionais->total() }}
            @endif
        </p>

        @if ($profissionais->hasPages())
            <div class="lst-paginacao">{{ $profissionais->links('vendor.pagination.listas') }}</div>
        @endif
    </div>

    {{-- Aviso rápido --}}
    <div class="lst-toast" id="lu-toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
</div>
@endsection

@push('scripts')
    {{-- Gerador de PDF (só esta tela usa) --}}
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"></script>

    {{-- Linhas do PDF: todos os profissionais da busca/filtro atual --}}
    <script>var LINHAS_PDF = @json($linhasPdf);</script>
    <script src="{{ asset('js/conta-usuaria.js') }}"></script>
@endpush