@extends('layouts.app')

@section('titulo', $titulo . ' - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/relatorios.css') }}">
@endpush

@section('content')
<div class="rel-page">

    {{-- Título + ações --}}
    <div class="rel-topo">
        <h1>{{ $titulo }}</h1>

        <div class="rel-acoes">
            <button type="button" class="rel-btn" id="btn-planilha">
                <i data-lucide="file-spreadsheet"></i> Exportar planilha
            </button>
            <button type="button" class="rel-btn" id="btn-pdf">
                <i data-lucide="download"></i> Baixar PDF
            </button>

            <select class="rel-select" id="rel-p" aria-label="Período">
                <option value="30">Últimos 30 dias</option>
                <option value="90">Últimos 90 dias</option>
                <option value="365">Último ano</option>
            </select>
        </div>
    </div>

    {{-- Cards de resumo (o JavaScript preenche os números) --}}
    <div class="rel-kpis">
        @foreach ($rotulos as $i => $rotulo)
            <div class="rel-card rel-kpi">
                <span class="rel-icone"><i data-lucide="{{ $icones[$i] }}"></i></span>
                <span class="rel-kpi-texto">
                    <b id="{{ ['k-total', 'k-grupo', 'k-extra'][$i] }}" @if ($i === 1) class="rel-kpi-texto-menor" @endif>0</b>
                    <span>{{ $rotulo }}</span>
                </span>
            </div>
        @endforeach
    </div>

    {{-- Gráficos (o JavaScript desenha) --}}
    <div class="rel-graficos" id="rel-c"></div>

    {{-- Aviso rápido --}}
    <div class="rel-toast" id="toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
</div>
@endsection

@push('scripts')
    <script src="https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"></script>

    {{-- Dados do relatório: o relatorio.js lê daqui --}}
    <script>window.RELATORIO = @json($config);</script>
    <script src="{{ asset('js/relatorio.js') }}"></script>
@endpush
