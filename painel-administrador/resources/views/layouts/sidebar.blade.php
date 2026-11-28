<link rel="stylesheet" href="{{asset('css/sidebar-pesquisa.css')}}">

<aside id="side">
    <div class="logo">
        <span class="lb">Vênus</span>
        <span class="vm">V.</span>
        <small class="lb">Painel administrativo</small>
    </div>

    @php
        $cadastrosPendentes = \App\Models\Profissional::pendentes()->count();
        $denunciasPendentes = \App\Models\Denuncia::pendentes()->count();
        $conteudosDenunciados = \App\Models\Denuncia::deConteudos()->pendentes()->count();
        $mensagensDenunciadas = \App\Models\Denuncia::deMensagens()->pendentes()->count();
    @endphp

    {{-- Grupo "Painel": o botão abre o dashboard e o submenu tem o Relatório geral --}}
    @php $grupoPainelAberto = request()->routeIs('painel.*'); @endphp

    <a class="nav {{ request()->routeIs('painel.dashboard') ? 'on' : '' }} {{ $grupoPainelAberto ? 'open' : '' }}" href="{{ route('painel.dashboard') }}" data-grp="g-painel" title="Painel">
        <i data-lucide="layout-grid"></i>
        <span class="lb">Painel</span>
        @if ($cadastrosPendentes > 0)
            <span class="bd">{{ $cadastrosPendentes }}</span>
        @endif
        <i data-lucide="chevron-down" class="chev"></i>
    </a>
    <div class="sub {{ $grupoPainelAberto ? 'open' : '' }}" id="g-painel">
        <a class="nav {{ request()->routeIs('painel.relatorio') ? 'on' : '' }}" href="{{ route('painel.relatorio') }}">Relatório geral</a>
    </div>

    <div class="nl">Gestão</div>

    {{-- Grupo "Conta": já abre sozinho quando a página atual é uma das dele --}}
    @php
        $grupoContaAberto = request()->routeIs('cadastros.*', 'usuarias.*', 'profissionais.*', 'denuncias.*', 'mensagens.*');
    @endphp

    <button type="button" class="nav {{ $grupoContaAberto ? 'open' : '' }}" data-grp="g-conta">
        <i data-lucide="user-round"></i>
        <span class="lb">Conta</span>
        <i data-lucide="chevron-down" class="chev"></i>
    </button>
    <div class="sub {{ $grupoContaAberto ? 'open' : '' }}" id="g-conta">
        <a class="nav {{ request()->routeIs('usuarias.*', 'profissionais.*') ? 'on' : '' }}" href="{{ route('usuarias.index') }}">Contas</a>
        <a class="nav {{ request()->routeIs('cadastros.*') ? 'on' : '' }}" href="{{ route('cadastros.index') }}">
            Aprovação de cadastros
            @if ($cadastrosPendentes > 0)
                <span class="bd">{{ $cadastrosPendentes }}</span>
            @endif
        </a>
        <a class="nav {{ request()->routeIs('denuncias.*') ? 'on' : '' }}" href="{{ route('denuncias.index') }}">
            Conteúdo denunciado
            @if ($conteudosDenunciados > 0)
                <span class="bd">{{ $conteudosDenunciados }}</span>
            @endif
        </a>
        <a class="nav {{ request()->routeIs('mensagens.*') ? 'on' : '' }}" href="{{ route('mensagens.index') }}">
            Mensagens denunciadas 
            @if ($mensagensDenunciadas > 0)
                <span class="bd">{{ $mensagensDenunciadas }}</span>
            @endif
        </a>
    </div>

    {{-- Grupo "Conteúdos": abre sozinho quando a página atual é uma das dele (as outras seções ainda não existem) --}}
    @php $grupoConteudosAberto = request()->routeIs('conteudos.*') || request()->routeIs('destaques.*'); @endphp

    <button type="button" class="nav {{ $grupoConteudosAberto ? 'open' : '' }}" data-grp="g-conteudos">
        <i data-lucide="file-text"></i>
        <span class="lb">Conteúdos</span>
        <i data-lucide="chevron-down" class="chev"></i>
    </button>
    <div class="sub {{ $grupoConteudosAberto ? 'open' : '' }}" id="g-conteudos">
        <a class="nav {{ request()->routeIs('conteudos.index') ? 'on' : '' }}" href="{{ route('conteudos.index') }}">Todos os conteúdos</a>
        <a class="nav {{ request()->routeIs('conteudos.criar') ? 'on' : '' }}" href="{{ route('conteudos.criar') }}">Criar conteúdo</a>
        <a class="nav {{ request()->routeIs('conteudos.aprovacao') ? 'on' : '' }}" href="{{ route('conteudos.aprovacao') }}">Aprovação de conteúdos</a>
        <a class="nav {{ request()->routeIs('destaques.*') ? 'on' : '' }}" href="{{ route('destaques.index') }}">Destaque sazonal</a>
    </div>

    {{-- Grupo "Relatórios": abre sozinho quando a página atual é um dos relatórios --}}
    @php $grupoRelatoriosAberto = request()->routeIs('relatorios.*'); @endphp

    <button type="button" class="nav {{ $grupoRelatoriosAberto ? 'open' : '' }}" data-grp="g-relatorios">
        <i data-lucide="bar-chart-3"></i>
        <span class="lb">Relatórios</span>
        <i data-lucide="chevron-down" class="chev"></i>
    </button>
    <div class="sub {{ $grupoRelatoriosAberto ? 'open' : '' }}" id="g-relatorios">
        <a class="nav {{ request()->routeIs('relatorios.usuarias') ? 'on' : '' }}" href="{{ route('relatorios.usuarias') }}">Usuárias</a>
        <a class="nav {{ request()->routeIs('relatorios.profissionais') ? 'on' : '' }}" href="{{ route('relatorios.profissionais') }}">Profissionais</a>
        <a class="nav {{ request()->routeIs('relatorios.atendimento') ? 'on' : '' }}" href="{{ route('relatorios.atendimento') }}">Atendimento</a>
        <a class="nav {{ request()->routeIs('relatorios.denuncias') ? 'on' : '' }}" href="{{ route('relatorios.denuncias') }}">Denúncias</a>
    </div>

    <div class="nl">Atendimento</div>

    <a class="nav {{ request()->routeIs('feedbacks.*') ? 'on' : '' }}" href="{{ route('feedbacks.index') }}" title="Feedbacks">
        <i data-lucide="message-square-text"></i>
        <span class="lb">Feedbacks</span>
    </a>
    <a class="nav {{ request()->routeIs('suporte.*') ? 'on' : '' }}" href="{{ route('suporte.index') }}" title="Suporte">
        <i data-lucide="headset"></i>
        <span class="lb">Suporte</span>
    </a>

    <div class="spacer"></div>

    <div class="out">
        <a class="nav {{ request()->routeIs('configuracoes') ? 'on' : '' }}" href="{{ route('configuracoes') }}" title="Configurações">
            <i data-lucide="settings"></i>
            <span class="lb">Configurações</span>
        </a>

        {{-- O formulário continua existindo: o pop-up só confirma e depois envia ele --}}
        <form method="POST" action="{{ route('auth.logout') }}" id="form-logout">
            @csrf
            <button type="button" class="nav" id="btn-logout">
                <i data-lucide="log-out"></i>
                <span class="lb">Sair</span>
            </button>
        </form>
    </div>
</aside>

{{-- Pop-up de confirmação do logout --}}
<div class="logout-modal" id="logout-modal" aria-hidden="true">
    <div class="logout-caixa" role="dialog" aria-modal="true" aria-labelledby="logout-titulo">
        <span class="logout-icone"><i data-lucide="log-out"></i></span>
        <h3 id="logout-titulo">Deseja sair da conta?</h3>
        <p>Você precisará entrar novamente para acessar o painel.</p>

        <div class="logout-acoes">
            <button type="button" class="logout-btn logout-btn--neutro" id="logout-cancelar">Cancelar</button>
            <button type="button" class="logout-btn logout-btn--perigo" id="logout-confirmar">Sair</button>
        </div>
    </div>
</div>