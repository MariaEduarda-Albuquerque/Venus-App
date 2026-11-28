
<div class="lst-abas" role="navigation" aria-label="Tipo de conta">
    <a href="<?php echo e(route('usuarias.index')); ?>" class="lst-aba <?php echo e($ativa === 'usuarias' ? 'is-active' : ''); ?>"
       <?php if($ativa === 'usuarias'): ?> aria-current="page" <?php endif; ?>>
        <i data-lucide="user-round"></i> Usuárias <span class="lst-aba-badge"><?php echo e($totalUsuarias); ?></span>
    </a>
    <a href="<?php echo e(route('profissionais.index')); ?>" class="lst-aba <?php echo e($ativa === 'profissionais' ? 'is-active' : ''); ?>"
       <?php if($ativa === 'profissionais'): ?> aria-current="page" <?php endif; ?>>
        <i data-lucide="stethoscope"></i> Profissionais <span class="lst-aba-badge"><?php echo e($totalProfissionais); ?></span>
    </a>
</div>
<?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/layouts/abas-contas.blade.php ENDPATH**/ ?>