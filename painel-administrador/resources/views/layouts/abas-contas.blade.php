{{-- Abas da tela de Contas: separa usuárias de profissionais. Use @include('layouts.abas-contas', ['ativa' => 'usuarias']) --}}
<div class="lst-abas" role="navigation" aria-label="Tipo de conta">
    <a href="{{ route('usuarias.index') }}" class="lst-aba {{ $ativa === 'usuarias' ? 'is-active' : '' }}"
       @if ($ativa === 'usuarias') aria-current="page" @endif>
        <i data-lucide="user-round"></i> Usuárias <span class="lst-aba-badge">{{ $totalUsuarias }}</span>
    </a>
    <a href="{{ route('profissionais.index') }}" class="lst-aba {{ $ativa === 'profissionais' ? 'is-active' : '' }}"
       @if ($ativa === 'profissionais') aria-current="page" @endif>
        <i data-lucide="stethoscope"></i> Profissionais <span class="lst-aba-badge">{{ $totalProfissionais }}</span>
    </a>
</div>
