<link rel="stylesheet" href="<?php echo e(asset('css/sidebar-pesquisa.css')); ?>">

<div class="top">
    <button class="ib" id="menuBtn" aria-label="Menu" onclick="compactarSidebar()">
        <i data-lucide="menu"></i>
    </button>

    <form class="search" onsubmit="return false" role="search">
        <i data-lucide="search"></i>
        <input type="search" placeholder="Pesquisar…" aria-label="Pesquisar" autocomplete="off">
    </form>

    <button type="button" class="ib" aria-label="Notificações">
        <i data-lucide="bell"></i>
        <span class="dot"></span>
    </button>

    <a href="<?php echo e(route('perfil')); ?>" class="av" aria-label="Meu perfil">
        <span><?php echo e(mb_strtoupper(mb_substr(session('nome', 'A'), 0, 1))); ?></span>
    </a>
</div>
<?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/layouts/barra-pesquisa.blade.php ENDPATH**/ ?>