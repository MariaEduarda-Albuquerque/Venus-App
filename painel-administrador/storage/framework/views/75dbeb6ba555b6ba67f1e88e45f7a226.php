


<?php $__env->startSection('titulo', 'Meus conteúdos - Painel Administrativo - Vênus'); ?>

<?php $__env->startPush('css'); ?>
<link rel="stylesheet" href="<?php echo e(asset('css/destaque.css')); ?>">
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>

<div class="dst-page">

    
    <div class="dst-topo dst-topo--botao">

        <div class="dst-topo-texto">
            <h1>Meus conteúdos</h1>
            <p class="dst-mute">
                Gerencie seus artigos, vídeos e infográficos.
            </p>
        </div>

        <a href="<?php echo e(route('conteudo.criar')); ?>"
           class="dst-btn dst-btn--primario">

            <i data-lucide="plus"></i>
            Criar conteúdo

        </a>

    </div>


    
    <div class="dst-filtros" id="pc-filtros">

        <button type="button"
                class="dst-filtro is-on"
                data-filtro="todos">
            Todos
        </button>

        <button type="button"
                class="dst-filtro"
                data-filtro="rascunho">

            Rascunhos

        </button>

        <button type="button"
                class="dst-filtro"
                data-filtro="revisao">

            Em Revisão

        </button>

        <button type="button"
                class="dst-filtro"
                data-filtro="publicado">

            Publicados

        </button>

        <button type="button"
                class="dst-filtro"
                data-filtro="recusado">

            Recusados

        </button>

    </div>


    
    <div class="dst-grade" id="pc-grade">

        <?php $__empty_1 = true; $__currentLoopData = $conteudos; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $conteudo): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>

            <?php

                $status = $conteudo->statusConteudo;

                $filtroStatus = $status === 'em_revisao'
                    ? 'revisao'
                    : $status;

                $nomeStatus = [
                    'rascunho' => 'Rascunho',
                    'em_revisao' => 'Em revisão',
                    'publicado' => 'Publicado',
                    'recusado' => 'Recusado',
                ][$status] ?? 'Indefinido';

                $classeStatus = [
                    'rascunho' => 'dst-chip--aviso',
                    'em_revisao' => 'dst-chip--aviso',
                    'publicado' => 'dst-chip--ok',
                    'recusado' => 'dst-chip--aviso',
                ][$status] ?? '';

                $resumo = $conteudo->objetivoConteudo
                    ?: $conteudo->corpoConteudo;

            ?>


            <article class="dst-card dst-conteudo"
                     data-status="<?php echo e($filtroStatus); ?>">

                
                <?php if($conteudo->capaConteudo): ?>

                    <div class="dst-conteudo-capa"
                         style="
                            background-image: url('<?php echo e(asset('storage/' . $conteudo->capaConteudo)); ?>');
                            background-size: cover;
                            background-position: center;
                         ">
                    </div>

                <?php else: ?>

                    <div class="dst-conteudo-capa">
                        <?php echo e($conteudo->tituloConteudo); ?>

                    </div>

                <?php endif; ?>


                
                <div class="dst-conteudo-corpo">

                    
                    <span class="dst-chip">
                        <?php echo e($conteudo->nomeTipoCategoria ?? 'Sem categoria'); ?>

                    </span>


                    
                    <h2>
                        <?php echo e($conteudo->tituloConteudo); ?>

                    </h2>


                    
                    <p class="dst-mute">
                        <?php echo e(\Illuminate\Support\Str::limit(strip_tags($resumo ?? ''), 120)); ?>

                    </p>


                    
                    <p class="dst-mute">
                        <?php echo e($conteudo->descricaoTipoConteudo); ?>

                    </p>


                    
                    <div class="dst-conteudo-rodape">

                        <span class="dst-chip <?php echo e($classeStatus); ?>">
                            <?php echo e($nomeStatus); ?>

                        </span>

                        <?php if($status === 'publicado'): ?>

                            <span class="dst-mute">
                                <?php echo e(number_format($conteudo->visualizacoesConteudo, 0, ',', '.')); ?>

                                visualizações
                            </span>

                        <?php else: ?>

                            <span class="dst-mute">
                                <?php echo e($conteudo->dataCriacao
                                    ? \Carbon\Carbon::parse($conteudo->dataCriacao)->format('d/m/Y')
                                    : ''); ?>

                            </span>

                        <?php endif; ?>

                    </div>

                </div>

            </article>

        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>

            <p class="dst-mute">
                Você ainda não criou nenhum conteúdo.
            </p>

        <?php endif; ?>

    </div>


    
    <p class="dst-mute dst-vazio-lista"
       id="pc-vazio"
       hidden>

        Nenhum conteúdo nesta categoria.

    </p>

</div>

<?php $__env->stopSection(); ?>


<?php $__env->startPush('scripts'); ?>

<script>

document.addEventListener('DOMContentLoaded', function () {

    if (window.lucide) {
        window.lucide.createIcons();
    }

    const filtros = document.querySelectorAll(
        '#pc-filtros .dst-filtro'
    );

    const cartoes = document.querySelectorAll(
        '#pc-grade .dst-conteudo'
    );

    const vazio = document.getElementById('pc-vazio');

    function aplicarFiltro(escolhido) {

        let visiveis = 0;

        cartoes.forEach(cartao => {

            const mostrar =
                escolhido === 'todos' ||
                cartao.dataset.status === escolhido;

            cartao.hidden = !mostrar;

            if (mostrar) {
                visiveis++;
            }

        });

        vazio.hidden = visiveis > 0;

    }


    filtros.forEach(filtro => {

        filtro.addEventListener('click', function () {

            const escolhido = this.dataset.filtro;

            // Atualiza botão selecionado
            filtros.forEach(botao => {

                botao.classList.toggle(
                    'is-on',
                    botao === this
                );

            });

            aplicarFiltro(escolhido);

        });

    });
=

    aplicarFiltro('todos');

});

</script>

<?php $__env->stopPush(); ?>

<?php echo $__env->make('layouts.app', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/historico/meus-conteudos.blade.php ENDPATH**/ ?>