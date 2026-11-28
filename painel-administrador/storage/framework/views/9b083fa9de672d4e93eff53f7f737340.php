<?php if($paginator->hasPages()): ?>
    <nav class="lst-pag" role="navigation" aria-label="Paginação">
        
        <?php if($paginator->onFirstPage()): ?>
            <span class="lst-pag-item is-disabled" aria-disabled="true"><i data-lucide="chevron-left"></i></span>
        <?php else: ?>
            <a class="lst-pag-item" href="<?php echo e($paginator->previousPageUrl()); ?>" rel="prev" aria-label="Anterior"><i data-lucide="chevron-left"></i></a>
        <?php endif; ?>
  
        <?php $__currentLoopData = $elements; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $element): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <?php if(is_string($element)): ?>
                <span class="lst-pag-item is-disabled"><?php echo e($element); ?></span>
            <?php endif; ?>

            <?php if(is_array($element)): ?>
                <?php $__currentLoopData = $element; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $page => $url): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <?php if($page == $paginator->currentPage()): ?>
                        <span class="lst-pag-item is-active" aria-current="page"><?php echo e($page); ?></span>
                    <?php else: ?>
                        <a class="lst-pag-item" href="<?php echo e($url); ?>"><?php echo e($page); ?></a>
                    <?php endif; ?>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            <?php endif; ?>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>

        <?php if($paginator->hasMorePages()): ?>
            <a class="lst-pag-item" href="<?php echo e($paginator->nextPageUrl()); ?>" rel="next" aria-label="Próxima"><i data-lucide="chevron-right"></i></a>
        <?php else: ?>
            <span class="lst-pag-item is-disabled" aria-disabled="true"><i data-lucide="chevron-right"></i></span>
        <?php endif; ?>
    </nav>
<?php endif; ?><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/vendor/pagination/listas.blade.php ENDPATH**/ ?>