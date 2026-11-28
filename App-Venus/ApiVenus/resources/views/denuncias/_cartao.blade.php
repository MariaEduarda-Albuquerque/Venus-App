{{-- Cartão de uma denúncia (mensagem ou conteúdo). Recebe $d (array montado pelo DenunciaController).
     O controller também devolve este HTML depois de cada decisão, para a tela se atualizar sozinha. --}}
@php
    $mensagem = $d['mensagem'];
    $pendente = $d['status'] === 'Pendente';
    $analise = $d['status'] === 'Em análise';
    $concluida = $d['filtro'] === 'concluida';
    $removido = $d['status'] === 'Resolvida';

    $icone = match ($d['tipoAlvo']) {
        'Fórum resposta' => 'message-circle',
        'Fórum publicação' => 'messages-square',
        'Perfil profissional' => 'user-round',
        default => 'file-text',
    };

    $rotuloTipo = match ($d['tipoAlvo']) {
        'Fórum resposta' => 'Resposta da comunidade',
        'Fórum publicação' => 'Publicação da comunidade',
        default => $d['tipoAlvo'],
    };
    $inicial = mb_strtoupper(mb_substr($d['autor'], 0, 1));

    $statusClasse = match (true) {
        $pendente => 'lst-status--pendente',
        $analise => 'dn-status--analise',
        $removido => 'dn-status--removido',
        $d['status'] === 'Arquivada' && ($d['resultado'] === 'Conteúdo mantido') => 'lst-status--ok',
        default => '',
    };
    $statusRotulo = $concluida ? $d['resultado'] : $d['status'];

    $busca = \Illuminate\Support\Str::lower(implode(' ', [$d['codigo'], $d['autor'], $d['denunciante'], $d['motivo'], $d['titulo'], $d['trecho']]));
@endphp

<article class="lst-card dn-card {{ $removido ? 'is-removido' : '' }}"
         id="dn-{{ $d['id'] }}"
         data-id="{{ $d['id'] }}"
         data-codigo="{{ $d['codigo'] }}"
         data-url="{{ $d['url'] }}"
         data-filtro="{{ $d['filtro'] }}"
         data-resultado="{{ $concluida ? ($removido ? 'Resolvida' : 'Arquivada') : '' }}"
         data-status="{{ $d['status'] }}"
         data-data="{{ $d['dataIso'] }}"
         data-gravidade="{{ $d['gravidade'] }}"
         data-motivo="{{ $d['motivo'] }}"
         data-autor="{{ $d['autor'] }}"
         data-denunciante="{{ $d['denunciante'] }}"
         data-texto-status="{{ $statusRotulo }}"
         data-busca="{{ $busca }}">

    {{-- Linha de cima: tipo, código, data, gravidade e status --}}
    <header class="dn-topo">
        <span class="dn-tipo"><i data-lucide="{{ $icone }}"></i> {{ $rotuloTipo }}</span>
        <span class="lst-mono">{{ $d['codigo'] }}</span>
        <span class="lst-mute">{{ $d['dataHora'] }}</span>
        <span class="dn-grav dn-grav--{{ \Illuminate\Support\Str::slug($d['gravidade']) }}" title="Gravidade">
            <i data-lucide="flag"></i> {{ $d['gravidade'] }}
        </span>
        <span class="lst-status {{ $statusClasse }} dn-topo-status">{{ $statusRotulo }}</span>
    </header>

    <div class="dn-corpo">
        {{-- O que foi denunciado --}}
        <section class="dn-alvo" aria-label="Item denunciado">
            <div class="dn-autor">
                <span class="lst-avatar">{{ $inicial }}</span>
                <div>
                    <b>{{ $d['autor'] }}</b>
                    @if ($d['titulo'])
                        <span class="lst-mute dn-titulo">{{ $d['titulo'] }}</span>
                    @endif
                </div>
            </div>

            @if ($mensagem)
                <blockquote class="dn-bolha {{ $removido ? 'is-riscada' : '' }}">{{ $d['texto'] }}</blockquote>
                @if ($removido)
                    <p class="dn-removida-nota"><i data-lucide="eye-off"></i> Removida da comunidade</p>
                @endif
            @else
                <p class="dn-trecho">{{ $d['trecho'] }}</p>
            @endif
        </section>

        {{-- A denúncia --}}
        <section class="dn-denuncia" aria-label="Denúncia">
            <span class="lst-msg-motivo">{{ $d['motivo'] }}</span>
            @if ($d['comentario'])
                <p class="dn-comentario">“{{ $d['comentario'] }}”</p>
            @endif
            <p class="lst-mute dn-quem"><i data-lucide="user-round-search"></i> Denunciado por {{ $d['denunciante'] }}</p>
        </section>
    </div>

    {{-- Resultado (quando já foi decidida) --}}
    @if ($concluida)
        <div class="dn-resultado {{ $removido ? 'dn-resultado--removido' : 'dn-resultado--mantido' }}">
            <i data-lucide="{{ $removido ? 'trash-2' : 'shield-check' }}"></i>
            <div>
                <b>{{ $d['resultado'] }}</b>
                @if ($d['decididaEm'])<span class="lst-mute"> · {{ $d['decididaEm'] }}</span>@endif
                @if ($d['justificativaFinal'])
                    <p>“{{ $d['justificativaFinal'] }}”</p>
                @endif
            </div>
        </div>
    @endif

    @if ($analise)
        <div class="dn-resultado dn-resultado--analise">
            <i data-lucide="search-check"></i>
            <div><b>Análise em andamento</b><p>Denúncia aceita. Abra o conteúdo e decida se ele será removido ou mantido.</p></div>
        </div>
    @endif

    {{-- Botões --}}
    <footer class="dn-acoes">
        @if (!$mensagem)
            <button type="button" class="lst-btn lst-btn--neutro lst-btn--pequeno dn-ver" data-ver>
                <i data-lucide="maximize-2"></i> {{ $analise ? 'Abrir conteúdo' : 'Ver detalhes' }}
            </button>
        @endif

        @if ($pendente)
            <button type="button" class="lst-btn lst-btn--neutro lst-btn--pequeno" data-acao="recusar">Recusar denúncia</button>
            @if ($mensagem)
                <button type="button" class="lst-btn lst-btn--remover lst-btn--pequeno" data-acao="aceitar">
                    <i data-lucide="trash-2"></i> Aceitar e remover mensagem
                </button>
            @else
                <button type="button" class="lst-btn lst-btn--primario lst-btn--pequeno" data-acao="aceitar">
                    <i data-lucide="search-check"></i> Aceitar e analisar
                </button>
            @endif
        @elseif ($analise)
            <button type="button" class="lst-btn lst-btn--primario lst-btn--pequeno" data-ver>
                <i data-lucide="search-check"></i> Continuar análise
            </button>
        @endif
    </footer>

    {{-- Detalhes completos do conteúdo (o painel lateral copia daqui) --}}
    @unless ($mensagem)
        <div class="dn-detalhe" hidden>
            <div class="dn-det-cabeca">
                <span class="lst-status {{ $statusClasse }}">{{ $statusRotulo }}</span>
                <span class="lst-mono">{{ $d['codigo'] }}</span>
            </div>

            <h4 class="dn-det-secao">O que foi denunciado</h4>
            <div class="dn-det-bloco">
                <span class="dn-tipo"><i data-lucide="{{ $icone }}"></i> {{ $rotuloTipo }}</span>
                @if ($d['titulo'])<h3 class="lst-painel-titulo">{{ $d['titulo'] }}</h3>@endif
                <p class="lst-mute">Por {{ $d['autor'] }}
                    @if (!empty($d['extra']['categoria'])) · {{ $d['extra']['categoria'] }}@endif
                    @if (!empty($d['extra']['formato'])) · {{ $d['extra']['formato'] }}@endif
                    @if (!empty($d['extra']['codigoConteudo'])) · {{ $d['extra']['codigoConteudo'] }}@endif
                </p>

                @if (!empty($d['extra']['statusConteudo']) && $d['extra']['statusConteudo'] === 'recusado' && !$removido)
                    <p class="dn-aviso"><i data-lucide="info"></i> Este conteúdo já está recusado no catálogo.</p>
                @endif

                @if (!empty($d['extra']['capa']))
                    <img class="dn-det-capa" src="{{ $d['extra']['capa'] }}" alt="Capa do conteúdo" loading="lazy">
                @endif

                @if (!empty($d['extra']['objetivo']))
                    <p class="dn-det-objetivo">{{ $d['extra']['objetivo'] }}</p>
                @endif

                <div class="dn-det-texto">{{ $d['texto'] }}</div>

                @if (!empty($d['extra']['fontes']))
                    <p class="lst-mute dn-det-fontes"><b>Fontes:</b> {{ $d['extra']['fontes'] }}</p>
                @endif
            </div>

            <h4 class="dn-det-secao">A denúncia</h4>
            <div class="dn-det-bloco">
                <span class="lst-msg-motivo">{{ $d['motivo'] }}</span>
                @if ($d['comentario'])<blockquote class="lst-citacao">{{ $d['comentario'] }}</blockquote>@endif
                <p class="lst-mute">Enviada por {{ $d['denunciante'] }}@if ($d['emailDenunciante']) ({{ $d['emailDenunciante'] }})@endif em {{ $d['dataHora'] }} · Gravidade {{ mb_strtolower($d['gravidade']) }}</p>
            </div>

            @if (count($d['historico']))
                <h4 class="dn-det-secao">Histórico</h4>
                <ol class="dn-historico">
                    @foreach ($d['historico'] as $h)
                        <li>
                            <b>{{ $h['acao'] }}</b>
                            <span class="lst-mute">{{ $h['quem'] }} · {{ $h['quando'] }}</span>
                            @if ($h['justificativa'])<p>“{{ $h['justificativa'] }}”</p>@endif
                        </li>
                    @endforeach
                </ol>
            @endif
        </div>
    @endunless
</article>
