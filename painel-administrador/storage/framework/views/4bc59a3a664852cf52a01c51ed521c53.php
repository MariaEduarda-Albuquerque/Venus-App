<?php $__env->startSection('titulo', 'Contas de usuárias - Vênus'); ?>

<?php $__env->startPush('css'); ?>
    <link rel="stylesheet" href="<?php echo e(asset('css/listas.css')); ?>">
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>
<div class="lst-page">

    
    <div class="lst-topo">
        <div>
            <h1>Contas de usuárias</h1>
            <p class="lst-mute">Consulte os dados e a situação da conta de cada usuária do aplicativo.</p>
        </div>

        <div>
            <button type="button" class="lst-btn lst-btn--neutro lst-btn--pequeno" onclick="baixarPdfUsuarias()">
                <i data-lucide="download"></i> Baixar PDF
            </button>
        </div>
    </div>

    
    <?php echo $__env->make('layouts.abas-contas', ['ativa' => 'usuarias'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>

    <div class="lst-card lst-espaco">

        
        <div class="lst-barra">
            <h3>Usuárias</h3>

            <form method="GET" action="<?php echo e(route('usuarias.index')); ?>" class="lst-busca">
                <?php if($status): ?>
                    <input type="hidden" name="status" value="<?php echo e($status); ?>">
                <?php endif; ?>
                <button type="submit" class="lst-icone-btn" aria-label="Pesquisar"><i data-lucide="search"></i></button>
                <input type="search" name="busca" value="<?php echo e($busca); ?>" placeholder="Buscar por nome ou e-mail" autocomplete="off">
            </form>

            <div class="lst-filtro lst-filtro--fim">
                <button type="button" class="lst-btn lst-btn--primario" id="lu-filtro-btn" aria-expanded="false">
                    <i data-lucide="sliders-horizontal"></i><span><?php echo e($status ? $statusLista[$status] : 'Filtro'); ?></span>
                </button>

                <div class="lst-menu" id="lu-menu">
                    <a href="<?php echo e(route('usuarias.index', array_filter(['busca' => $busca]))); ?>"
                       <?php if(!$status): ?> aria-pressed="true" <?php endif; ?>>
                        <span>Todas</span><i data-lucide="check"></i>
                    </a>
                    <?php $__currentLoopData = $statusLista; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $chave => $rotulo): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <a href="<?php echo e(route('usuarias.index', array_filter(['busca' => $busca, 'status' => $chave]))); ?>"
                           <?php if($status === $chave): ?> aria-pressed="true" <?php endif; ?>>
                            <span><?php echo e($rotulo); ?></span><i data-lucide="check"></i>
                        </a>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                </div>
            </div>
        </div>

        
        <div class="lst-tabela-wrap">
            <table class="lst-tabela lst-tabela--larga">
                <thead>
                    <tr>
                        <th>Usuária</th>
                        <th>Idade</th>
                        <th>Cadastro em</th>
                        <th>Status</th>
                        <th></th>
                    </tr>
                </thead>

                <tbody>
                    <?php $__empty_1 = true; $__currentLoopData = $usuarias; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $u): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                        <tr>
                            <td>
                                <div class="lst-pessoa">
                                    <span class="lst-avatar"><?php echo e($u->inicial); ?></span>
                                    <div>
                                        <b><?php echo e($u->nomeUsuario); ?></b>
                                        <span class="lst-mute"><?php echo e($u->emailUsuario); ?></span>
                                    </div>
                                </div>
                            </td>
                            <td><?php echo e($u->idade !== null ? $u->idade . ' anos' : '—'); ?></td>
                            <td><?php echo e($u->dataCadastro->format('d/m/Y')); ?></td>
                            <td><span class="lst-status <?php echo e($u->status_classe); ?>"><?php echo e($u->status_rotulo); ?></span></td>
                            <td>
                                <a href="<?php echo e(route('usuarias.show', $u->codUsuario)); ?>" class="lst-btn lst-btn--pequeno lst-btn--neutro" style="background-color: #9B1B2A;">Ver</a>
                            </td>
                        </tr>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                        <tr>
                            <td colspan="5" class="lst-vazio">Nenhuma usuária encontrada.</td>
                        </tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>

        <p class="lst-mute lst-dica">
            <?php if($usuarias->total()): ?>
                Mostrando <?php echo e($usuarias->firstItem()); ?>–<?php echo e($usuarias->lastItem()); ?> de <?php echo e($usuarias->total()); ?>

            <?php endif; ?>
        </p>

        <?php if($usuarias->hasPages()): ?>
            <div class="lst-paginacao"><?php echo e($usuarias->links('vendor.pagination.listas')); ?></div>
        <?php endif; ?>
    </div>

    
    <div class="lst-toast" id="lu-toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
</div>
<?php $__env->stopSection(); ?>

<?php $__env->startPush('scripts'); ?>
    
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"></script>

    
    <script>var LINHAS_PDF = <?php echo json_encode($linhasPdf, 15, 512) ?>;</script>
    <script src="<?php echo e(asset('js/conta-usuaria.js')); ?>"></script>
<?php $__env->stopPush(); ?>
<?php echo $__env->make('layouts.app', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/usuarias/index.blade.php ENDPATH**/ ?>