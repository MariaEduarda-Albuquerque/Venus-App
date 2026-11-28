<link rel="stylesheet" href="<?php echo e(asset('css/sidebar-pesquisa.css')); ?>">

<aside id="side">
    <div class="logo">
        <span class="lb">Vênus</span>
        <span class="vm">V.</span>
        <small class="lb">Painel administrativo</small>
    </div>

    <?php
        $cadastrosPendentes = \App\Models\Profissional::pendentes()->count();
        $denunciasPendentes = \App\Models\Denuncia::pendentes()->count();
    ?>

    
    <?php $grupoPainelAberto = request()->routeIs('painel.*'); ?>

    <a class="nav <?php echo e(request()->routeIs('painel.dashboard') ? 'on' : ''); ?> <?php echo e($grupoPainelAberto ? 'open' : ''); ?>" href="<?php echo e(route('painel.dashboard')); ?>" data-grp="g-painel" title="Painel">
        <i data-lucide="layout-grid"></i>
        <span class="lb">Painel</span>
        <?php if($cadastrosPendentes > 0): ?>
            <span class="bd"><?php echo e($cadastrosPendentes); ?></span>
        <?php endif; ?>
        <i data-lucide="chevron-down" class="chev"></i>
    </a>
    <div class="sub <?php echo e($grupoPainelAberto ? 'open' : ''); ?>" id="g-painel">
        <a class="nav <?php echo e(request()->routeIs('painel.relatorio') ? 'on' : ''); ?>" href="<?php echo e(route('painel.relatorio')); ?>">Relatório geral</a>
    </div>

    <div class="nl">Gestão</div>

    
    <?php
        $grupoContaAberto = request()->routeIs('cadastros.*', 'usuarias.*', 'profissionais.*', 'denuncias.*', 'mensagens.*');
    ?>

    <button type="button" class="nav <?php echo e($grupoContaAberto ? 'open' : ''); ?>" data-grp="g-conta">
        <i data-lucide="user-round"></i>
        <span class="lb">Conta</span>
        <i data-lucide="chevron-down" class="chev"></i>
    </button>
    <div class="sub <?php echo e($grupoContaAberto ? 'open' : ''); ?>" id="g-conta">
        <a class="nav <?php echo e(request()->routeIs('usuarias.*', 'profissionais.*') ? 'on' : ''); ?>" href="<?php echo e(route('usuarias.index')); ?>">Contas</a>
        <a class="nav <?php echo e(request()->routeIs('cadastros.*') ? 'on' : ''); ?>" href="<?php echo e(route('cadastros.index')); ?>">
            Aprovação de cadastros
            <?php if($cadastrosPendentes > 0): ?>
                <span class="bd"><?php echo e($cadastrosPendentes); ?></span>
            <?php endif; ?>
        </a>
        <a class="nav <?php echo e(request()->routeIs('denuncias.*') ? 'on' : ''); ?>" href="<?php echo e(route('denuncias.index')); ?>">
            Denúncias
            <?php if($denunciasPendentes > 0): ?>
                <span class="bd"><?php echo e($denunciasPendentes); ?></span>
            <?php endif; ?>
        </a>
        <a class="nav <?php echo e(request()->routeIs('mensagens.*') ? 'on' : ''); ?>" href="<?php echo e(route('mensagens.index')); ?>">Mensagens denunciadas</a>
    </div>

    
    <?php $grupoConteudosAberto = request()->routeIs('conteudos.*'); ?>

    <button type="button" class="nav <?php echo e($grupoConteudosAberto ? 'open' : ''); ?>" data-grp="g-conteudos">
        <i data-lucide="file-text"></i>
        <span class="lb">Conteúdos</span>
        <i data-lucide="chevron-down" class="chev"></i>
    </button>
    <div class="sub <?php echo e($grupoConteudosAberto ? 'open' : ''); ?>" id="g-conteudos">
        <a class="nav <?php echo e(request()->routeIs('conteudos.index') ? 'on' : ''); ?>" href="<?php echo e(route('conteudos.index')); ?>">Todos os conteúdos</a>
        <a class="nav <?php echo e(request()->routeIs('conteudos.criar') ? 'on' : ''); ?>" href="<?php echo e(route('conteudos.criar')); ?>">Criar conteúdo</a>
        <button type="button" class="nav">Conteúdo Aprender</button>
        <button type="button" class="nav">Destaque sazonal</button>
    </div>

    
    <?php $grupoRelatoriosAberto = request()->routeIs('relatorios.*'); ?>

    <button type="button" class="nav <?php echo e($grupoRelatoriosAberto ? 'open' : ''); ?>" data-grp="g-relatorios">
        <i data-lucide="bar-chart-3"></i>
        <span class="lb">Relatórios</span>
        <i data-lucide="chevron-down" class="chev"></i>
    </button>
    <div class="sub <?php echo e($grupoRelatoriosAberto ? 'open' : ''); ?>" id="g-relatorios">
        <a class="nav <?php echo e(request()->routeIs('relatorios.usuarias') ? 'on' : ''); ?>" href="<?php echo e(route('relatorios.usuarias')); ?>">Usuárias</a>
        <a class="nav <?php echo e(request()->routeIs('relatorios.profissionais') ? 'on' : ''); ?>" href="<?php echo e(route('relatorios.profissionais')); ?>">Profissionais</a>
        <a class="nav <?php echo e(request()->routeIs('relatorios.atendimento') ? 'on' : ''); ?>" href="<?php echo e(route('relatorios.atendimento')); ?>">Atendimento</a>
        <a class="nav <?php echo e(request()->routeIs('relatorios.denuncias') ? 'on' : ''); ?>" href="<?php echo e(route('relatorios.denuncias')); ?>">Denúncias</a>
    </div>

    <div class="nl">Atendimento</div>

    <?php
        $feedbacksPendentes = \App\Support\FeedbacksExemplo::pendentes();
    ?>

    <a class="nav <?php echo e(request()->routeIs('feedbacks.*') ? 'on' : ''); ?>" href="<?php echo e(route('feedbacks.index')); ?>" title="Feedbacks">
        <i data-lucide="message-square-text"></i>
        <span class="lb">Feedbacks</span>
        <?php if($feedbacksPendentes > 0): ?>
            <span class="bd"><?php echo e($feedbacksPendentes); ?></span>
        <?php endif; ?>
    </a>
    <a class="nav <?php echo e(request()->routeIs('suporte.*') ? 'on' : ''); ?>" href="<?php echo e(route('suporte.index')); ?>" title="Suporte">
        <i data-lucide="headset"></i>
        <span class="lb">Suporte</span>
    </a>

    <div class="spacer"></div>

    <div class="out">
        <a class="nav <?php echo e(request()->routeIs('configuracoes') ? 'on' : ''); ?>" href="<?php echo e(route('configuracoes')); ?>" title="Configurações">
            <i data-lucide="settings"></i>
            <span class="lb">Configurações</span>
        </a>

        
        <form method="POST" action="<?php echo e(route('auth.logout')); ?>" id="form-logout">
            <?php echo csrf_field(); ?>
            <button type="button" class="nav" id="btn-logout">
                <i data-lucide="log-out"></i>
                <span class="lb">Sair</span>
            </button>
        </form>
    </div>
</aside>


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
</div><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/layouts/sidebar.blade.php ENDPATH**/ ?>