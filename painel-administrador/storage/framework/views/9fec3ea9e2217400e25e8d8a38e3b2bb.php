<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Painel Administrativo - Vênus</title>

    <link rel="icon" type="image/png" href="<?php echo e(asset('images/favicon.png')); ?>">
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/lucide@0.469.0/dist/umd/lucide.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js"></script>

    <link rel="stylesheet" href="<?php echo e(asset('css/sidebar-pesquisa.css')); ?>">
    <link rel="stylesheet" href="<?php echo e(asset('css/perfil-config.css')); ?>">
    <link rel="stylesheet" href="<?php echo e(asset('css/dashboard.css')); ?>">
</head>
<body>

    <?php echo $__env->make('layouts.sidebar', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>

    <div class="direita">
        <?php echo $__env->make('layouts.barra-pesquisa', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>

        <div class="wrap">

            <?php if(session('sucesso')): ?>
                <div class="alerta ok" role="status"><?php echo e(session('sucesso')); ?></div>
            <?php endif; ?>

            
            <div class="head">
                <div>
                    <h1>Olá, <?php echo e(strtok($admin->nomeAdmin, ' ')); ?>!</h1>
                    <p class="sm">Bem-vindo(a) ao painel administrativo da Vênus.</p>
                </div>

                <nav class="dash-periodo" aria-label="Período">
                    <?php $__currentLoopData = [7, 30, 90]; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $dias): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <a href="<?php echo e(route('painel.dashboard', ['periodo' => $dias])); ?>"
                           class="<?php echo e($periodo === $dias ? 'on' : ''); ?>"
                           <?php if($periodo === $dias): ?> aria-current="true" <?php endif; ?>>
                            <?php echo e($dias); ?> dias
                        </a>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                </nav>
            </div>

            
            <?php if($resumo['cadastrosPendentes'] > 0): ?>
                <div class="dash-aviso" role="status">
                    <i data-lucide="bell-ring"></i>
                    <span>
                        <b><?php echo e($resumo['cadastrosPendentes']); ?></b>
                        <?php echo e($resumo['cadastrosPendentes'] === 1 ? 'cadastro de profissional aguarda' : 'cadastros de profissionais aguardam'); ?>

                        a sua análise.
                    </span>
                </div>
            <?php endif; ?>

            
            <div class="dash-kpis">
                <div class="card dash-kpi">
                    <span class="ico"><i data-lucide="users"></i></span>
                    <div>
                        <b><?php echo e(number_format($resumo['usuariasAtivas'], 0, ',', '.')); ?></b>
                        <span>Usuárias ativas</span>
                        <small class="dash-novos">+<?php echo e($resumo['usuariasNovas']); ?> nos últimos <?php echo e($periodo); ?> dias</small>
                    </div>
                </div>

                <div class="card dash-kpi">
                    <span class="ico"><i data-lucide="stethoscope"></i></span>
                    <div>
                        <b><?php echo e(number_format($resumo['profissionaisAprovados'], 0, ',', '.')); ?></b>
                        <span>Profissionais aprovados</span>
                        <small class="dash-novos">+<?php echo e($resumo['profissionaisNovos']); ?> nos últimos <?php echo e($periodo); ?> dias</small>
                    </div>
                </div>

                <div class="card dash-kpi">
                    <span class="ico"><i data-lucide="user-check"></i></span>
                    <div>
                        <b><?php echo e($resumo['cadastrosPendentes']); ?></b>
                        <span>Cadastros pendentes</span>
                        <small>Aguardando aprovação</small>
                    </div>
                </div>

                <div class="card dash-kpi">
                    <span class="ico"><i data-lucide="flag"></i></span>
                    <div>
                        <b><?php echo e($resumo['denunciasPendentes']); ?></b>
                        <span>Denúncias pendentes</span>
                        <small>Ainda sem resolução</small>
                    </div>
                </div>

                <div class="card dash-kpi">
                    <span class="ico"><i data-lucide="headset"></i></span>
                    <div>
                        <b><?php echo e($resumo['chamadosAbertos']); ?></b>
                        <span>Chamados de suporte</span>
                        <small>Em aberto</small>
                    </div>
                </div>
            </div>

            <div class="dash-grid">

                
                <div class="card dash-card-grafico">
                    <h3>Crescimento da comunidade</h3>
                    <p class="sm">Total acumulado de usuárias e profissionais nos últimos <?php echo e($periodo); ?> dias</p>
                    <div id="graficoCrescimento" class="dash-grafico" role="img"
                         aria-label="Gráfico de linhas com o total de usuárias e profissionais no período"></div>
                </div>

                
                <div class="card">
                    <h3>Fila prioritária</h3>
                    <p class="sm">O que está esperando há mais tempo</p>

                    <?php $__empty_1 = true; $__currentLoopData = $fila; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                        <div class="dash-linha">
                            <span class="ico dash-ico-pq"><i data-lucide="<?php echo e($item['icone']); ?>"></i></span>
                            <div class="dash-linha-texto">
                                <b><?php echo e($item['titulo']); ?></b>
                                <span class="sm">
                                    <?php echo e($item['detalhe']); ?> · há <?php echo e($item['data']->locale('pt_BR')->diffForHumans(now(), \Carbon\CarbonInterface::DIFF_ABSOLUTE)); ?>

                                </span>
                            </div>
                            <span class="dash-chip"><?php echo e($item['tipo']); ?></span>
                        </div>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                        <p class="dash-vazio">Nenhuma pendência. Tudo em dia!</p>
                    <?php endif; ?>
                </div>
            </div>

            
            <?php
                $partesConteudo = [];
                if ($conteudos['artigos'] > 0) {
                    $partesConteudo[] = $conteudos['artigos'] . ($conteudos['artigos'] === 1 ? ' artigo' : ' artigos');
                }
                if ($conteudos['videos'] > 0) {
                    $partesConteudo[] = $conteudos['videos'] . ($conteudos['videos'] === 1 ? ' vídeo' : ' vídeos');
                }
            ?>
            <div class="card dash-conteudos">
                <span class="ico"><i data-lucide="file-text"></i></span>
                <div class="dash-conteudos-texto">
                    <b><?php echo e($conteudos['total']); ?></b>
                    <span class="sm">
                        <?php echo e($conteudos['total'] === 1 ? 'Conteúdo aguardando revisão' : 'Conteúdos aguardando revisão'); ?>

                        <?php if($partesConteudo): ?> · <?php echo e(implode(' e ', $partesConteudo)); ?> <?php endif; ?>
                    </span>
                </div>
                <a class="btn g" href="<?php echo e(url('/painel/conteudos')); ?>">Ir para conteúdos</a>
            </div>

            
            <div class="card">
                <h3>Últimos cadastros de profissionais</h3>
                <p class="sm">Os 5 cadastros mais recentes, com a situação da verificação</p>

                <?php $__empty_1 = true; $__currentLoopData = $ultimosProfissionais; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $p): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                    <?php
                        $status = $p->status_rotulo;
                        $classe = match ($p->status_codigo) {
                            'a' => 'ok',
                            'x' => 'neg',
                            default => 'pend',
                        };
                    ?>
                    <div class="dash-linha">
                        <span class="dash-avatar"><?php echo e(mb_strtoupper(mb_substr(preg_replace('/^(Dra?\.)\s*/u', '', $p->nomeProfissionalSaude), 0, 1))); ?></span>
                        <div class="dash-linha-texto">
                            <b><?php echo e($p->nomeProfissionalSaude); ?></b>
                            <span class="sm"><?php echo e($p->categoriaProfissional); ?> · cadastrado em <?php echo e($p->dataCadastro->format('d/m/Y')); ?></span>
                        </div>
                        <span class="dash-status dash-status--<?php echo e($classe); ?>"><?php echo e($status); ?></span>
                    </div>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                    <p class="dash-vazio">Nenhum profissional cadastrado ainda.</p>
                <?php endif; ?>
            </div>

        </div>
    </div>

    
    <script>window.DASHBOARD = <?php echo json_encode($grafico, 15, 512) ?>;</script>

    <script src="<?php echo e(asset('js/adm.js')); ?>"></script>
    <script src="<?php echo e(asset('js/dashboard.js')); ?>"></script>
    <script>lucide.createIcons();</script>

</body>
</html>
<?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/painel/dashboard.blade.php ENDPATH**/ ?>