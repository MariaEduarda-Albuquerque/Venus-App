@extends('layouts.app')

@section('titulo', 'Publicação de conteúdo - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/listas.css') }}">
@endpush

@section('content')
<div class="lst-page">

    {{-- Título --}}
    <div class="lst-topo lst-pub-topo">
        <div>
            <h1>Publicação de conteúdo</h1>
            <p class="lst-mute">Crie artigos, vídeos e infográficos para o catálogo do Aprender.</p>
        </div>

        <a class="lst-btn lst-btn--primario" href="{{ route('conteudos.criar') }}">
            <i data-lucide="plus"></i> Criar conteúdo
        </a>
    </div>

    {{-- Filtros: status, categoria e pesquisa --}}
    <div class="lst-barra lst-pub-barra">
        <div class="lst-abas" role="group" aria-label="Status do conteúdo" id="pub-status">
            <button type="button" class="lst-aba is-active" data-status="todos" aria-pressed="true">Todos</button>
            <button type="button" class="lst-aba" data-status="rascunho" aria-pressed="false">Rascunhos</button>
            <button type="button" class="lst-aba" data-status="publicado" aria-pressed="false">Publicados</button>
            <button type="button" class="lst-aba" data-status="recusado" aria-pressed="false">Recusados</button>
        </div>

        <select class="lst-select" id="pub-categoria" aria-label="Filtrar por categoria">
            <option value="">Todas as categorias</option>
            @foreach ($categorias as $categoria)
                <option value="{{ $categoria->codTipoCategoria }}">{{ $categoria->nomeTipoCategoria }}</option>
            @endforeach
        </select>

        <label class="lst-busca">
            <i data-lucide="search"></i>
            <input type="search" id="pub-busca" placeholder="Pesquisar…" aria-label="Pesquisar conteúdos" autocomplete="off">
        </label>
    </div>

    {{-- Cards (clicar em um abre os detalhes só para leitura) --}}
    <div class="lst-pub-grade" id="pub-grade">
        @foreach ($conteudos as $c)
            @php
                $grupo = $c->grupoStatus();
                $rotulo = \App\Models\Conteudo::GRUPOS[$grupo];
                $classeStatus = [
                    'rascunho' => '',
                    'revisao' => 'lst-status--pendente',
                    'publicado' => 'lst-status--ok',
                    'recusado' => 'lst-status--recusado',
                ][$grupo];

                $categoria = $c->categoria?->nomeTipoCategoria ?? 'Sem categoria';
                $formato = $c->formato?->descricaoTipoConteudo ?? 'Artigo';
                $autor = $c->nomeAutor();
                $resumo = \Illuminate\Support\Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags($c->textoSemFontes()))), 110);
                $dataBase = ($grupo === 'publicado' ? $c->dataPublicacao : null) ?? $c->dataAtualizacao ?? $c->dataCriacao;
                $data = $dataBase?->format('d/m/Y');
                $dataCurta = $dataBase?->format('d/m');
                $legenda = match ($grupo) {
                    'publicado' => 'Publicado em ' . $dataCurta,
                    'revisao' => 'Enviado em ' . $dataCurta,
                    'recusado' => 'Recusado em ' . $dataCurta,
                    default => 'Editado em ' . $dataCurta,
                };
                $capa = $c->capaConteudo ? route('arquivos.mostrar', ['caminho' => $c->capaConteudo]) : null;

                // Texto curto que aparece sobre a capa (se não houver, usa o título)
                // e visualizações (TODO back-end: ainda não existem no banco, então só aparece se vier preenchido)
                $textoCapa = $c->getAttributes()['tituloCapa'] ?? $c->tituloConteudo;
                $visualizacoes = $c->getAttributes()['visualizacoesConteudo'] ?? null;
                $legendaRodape = ($grupo === 'publicado' && $visualizacoes !== null)
                    ? number_format((int) $visualizacoes, 0, ',', '.') . ' visualizações'
                    : $legenda;
            @endphp

            <button type="button" class="lst-pub-card"
                    data-status="{{ $grupo }}"
                    data-categoria="{{ $c->codTipoCategoria }}"
                    data-busca="{{ mb_strtolower($c->tituloConteudo . ' ' . $autor . ' ' . $resumo . ' ' . $categoria) }}"
                    data-id="{{ $c->exists ? $c->codConteudo : '' }}"
                    data-titulo="{{ $c->tituloConteudo }}"
                    data-categoria-nome="{{ $categoria }}"
                    data-formato="{{ $formato }}"
                    data-autor="{{ $autor }}"
                    data-rotulo="{{ $rotulo }}"
                    data-classe="{{ $classeStatus }}"
                    data-data="{{ $data }}"
                    data-leitura="{{ $c->tempoLeituraMinutos }}"
                    data-capa="{{ $capa }}"
                    data-texto="{{ $c->textoSemFontes() }}"
                    data-fontes="{{ $c->fontesTexto() }}"
                    data-editar="{{ $c->exists && !$c->codProfissionalSaude ? route('conteudos.editar', $c->codConteudo) : '' }}"
                    title="{{ $c->tituloConteudo }}">

                <div class="lst-pub-capa" @if ($capa) style="background-image: url('{{ $capa }}')" @endif>
                    @unless ($capa)
                        <span>{{ $textoCapa }}</span>
                    @endunless
                </div>

                <div class="lst-pub-corpo">
                    <span class="lst-pub-categoria">{{ preg_replace('/ \(.*\)/', '', $categoria) }}</span>
                    <h4>{{ $c->tituloConteudo }}</h4>
                    @if ($resumo !== '')
                        <p>{{ $resumo }}</p>
                    @endif
                    @if ($c->fontesTexto() !== '')
                        <span class="lst-pub-fontes" title="{{ $c->fontesTexto() }}"><b>Fontes:</b> {{ preg_replace('/\s+/', ' ', $c->fontesTexto()) }}</span>
                    @endif
                    <span class="lst-pub-autor">{{ $formato }} · por {{ $autor }}</span>

                    <div class="lst-pub-rodape">
                        <span class="lst-status {{ $classeStatus }}">{{ $rotulo }}</span>
                        <small>{{ $legendaRodape }}</small>
                    </div>
                </div>
            </button>
        @endforeach
    </div>

    <div class="lst-vazio lst-pub-vazio" id="pub-vazio" @if ($conteudos->isNotEmpty()) hidden @endif>
        Nenhum conteúdo encontrado.
    </div>

    {{-- Painel lateral: detalhes do conteúdo, só para leitura (o JavaScript preenche) --}}
    <div class="lst-painel" id="pub-painel" role="dialog" aria-modal="true" aria-labelledby="pub-titulo">
        <div class="lst-painel-fundo" data-fechar></div>

        <div class="lst-painel-caixa">
            <div class="lst-painel-topo">
                <h3>Detalhes do conteúdo</h3>
                <button type="button" class="lst-icone-btn" data-fechar aria-label="Fechar"><i data-lucide="x"></i></button>
            </div>

            <div class="lst-pub-detalhe-capa" id="pub-capa" hidden></div>

            <span class="lst-status" id="pub-status-detalhe"></span>

            <h3 class="lst-painel-titulo" id="pub-titulo"></h3>
            <p class="lst-mute" id="pub-meta"></p>

            <div class="lst-pub-texto" id="pub-texto"></div>

            <div id="pub-fontes-caixa" hidden>
                <h4 class="lst-pub-sub">Fontes e referências</h4>
                <div class="lst-pub-texto" id="pub-fontes"></div>
            </div>

            <form method="POST" id="pub-form-excluir" hidden>
                @csrf
                @method('DELETE')
            </form>

            <div class="lst-acoes">
                <a class="lst-btn lst-btn--primario" id="pub-editar" href="#" hidden><i data-lucide="pencil"></i> Editar conteúdo</a>
                <button type="button" class="lst-btn lst-btn--perigo" id="pub-excluir" hidden>Excluir conteúdo</button>
            </div>
        </div>
    </div>

    {{-- Pop-up de confirmação da exclusão --}}
    <div class="lst-modal" id="pub-modal-excluir" role="dialog" aria-modal="true" aria-labelledby="pub-modal-excluir-titulo">
        <div class="lst-card lst-modal-caixa lst-modal-caixa--pergunta">
            <span class="lst-icone"><i data-lucide="trash-2"></i></span>
            <h3 id="pub-modal-excluir-titulo">Excluir este conteúdo?</h3>
            <p class="lst-mute">Excluir apaga o conteúdo e a capa de vez. Não dá para desfazer.</p>

            <div class="lst-acoes lst-acoes--centro">
                <button type="button" class="lst-btn lst-btn--neutro" id="pub-excluir-cancelar">Cancelar</button>
                <button type="button" class="lst-btn lst-btn--perigo" id="pub-excluir-confirmar">Excluir</button>
            </div>
        </div>
    </div>
</div>
@endsection

@if (session('sucesso'))
    <div class="lst-toast" id="pub-aviso" role="status" aria-live="polite">
        <i data-lucide="check-circle-2"></i>
        <span>{{ session('sucesso') }}</span>
    </div>
    <script>
        const avisoPub = document.getElementById('pub-aviso');
        requestAnimationFrame(() => requestAnimationFrame(() => avisoPub.classList.add('is-show')));
        setTimeout(() => avisoPub.classList.remove('is-show'), 3500);
    </script>
@endif

@push('scripts')
    <script src="{{ asset('js/conteudos.js') }}"></script>
@endpush
