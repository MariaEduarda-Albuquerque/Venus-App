{{-- Abas de moderação: denúncias de conteúdo | denúncias de mensagens.
     Use @include('layouts.abas-denuncias', ['ativa' => 'conteudo', 'pendentesConteudo' => 3, 'pendentesMensagem' => 1]). --}}
<div class="lst-abas" role="navigation" aria-label="Tipo de denúncia">
    <a href="{{ route('denuncias.index') }}" class="lst-aba {{ $ativa === 'conteudo' ? 'is-active' : '' }}"
       @if ($ativa === 'conteudo') aria-current="page" @endif>
        <i data-lucide="file-warning"></i> Conteúdo denunciado
        @if (($pendentesConteudo ?? 0) > 0)
            <span class="lst-aba-badge">{{ $pendentesConteudo }}</span>
        @endif
    </a>
    <a href="{{ route('mensagens.index') }}" class="lst-aba {{ $ativa === 'mensagem' ? 'is-active' : '' }}"
       @if ($ativa === 'mensagem') aria-current="page" @endif>
        <i data-lucide="message-square-warning"></i> Mensagens denunciadas comunidade
        @if (($pendentesMensagem ?? 0) > 0)
            <span class="lst-aba-badge">{{ $pendentesMensagem }}</span>
        @endif
    </a>
</div>
