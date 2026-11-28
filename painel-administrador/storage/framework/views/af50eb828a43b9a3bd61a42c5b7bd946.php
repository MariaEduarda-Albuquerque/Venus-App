<?php $__env->startSection('titulo', $titulo . ' - Vênus'); ?>

<?php $__env->startPush('css'); ?>
    <link rel="stylesheet" href="<?php echo e(asset('css/relatorios.css')); ?>">
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>
<div class="rel-page">

    
    <div class="rel-topo">
        <h1><?php echo e($titulo); ?></h1>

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

    
    <div class="rel-kpis">
        <?php $__currentLoopData = $rotulos; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $i => $rotulo): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <div class="rel-card rel-kpi">
                <span class="rel-icone"><i data-lucide="<?php echo e($icones[$i]); ?>"></i></span>
                <span class="rel-kpi-texto">
                    <b id="<?php echo e(['k-total', 'k-grupo', 'k-extra'][$i]); ?>" <?php if($i === 1): ?> class="rel-kpi-texto-menor" <?php endif; ?>>0</b>
                    <span><?php echo e($rotulo); ?></span>
                </span>
            </div>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </div>

    
    <div class="rel-graficos" id="rel-c"></div>

    
    <div class="rel-toast" id="toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
</div>
<?php $__env->stopSection(); ?>

<?php $__env->startPush('scripts'); ?>
    <script src="https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"></script>

    
    <script>window.RELATORIO = <?php echo json_encode($config, 15, 512) ?>;</script>
    <script src="<?php echo e(asset('js/relatorio.js')); ?>"></script>
<?php $__env->stopPush(); ?>

<?php echo $__env->make('layouts.app', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/relatorios/show.blade.php ENDPATH**/ ?>