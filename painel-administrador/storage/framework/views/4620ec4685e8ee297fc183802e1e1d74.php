<?php $__env->startSection('titulo', 'Suporte - Vênus'); ?>

<?php $__env->startPush('css'); ?>
    <link rel="stylesheet" href="<?php echo e(asset('css/suporte.css')); ?>">
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>
<?php
    $abertos = $chamados->where('statusChamado', '!=', 'Resolvido')->count();
?>

<div class="head">
    <h1>Suporte</h1>
    <span class="sm" id="sup-contagem"><?php echo e($abertos); ?> chamados abertos</span>
</div>

<div class="sup">

    
    <div class="card">
        <div class="tabs" style="box-shadow:none;background:#F7F3F3;margin-bottom:12px">
            <button type="button" class="tab on" data-aba="o">Abertos</button>
            <button type="button" class="tab" data-aba="r">Resolvidos</button>
        </div>

        <label class="sbox" style="width:100%">
            <i data-lucide="search"></i>
            <input id="sup-busca" type="search" placeholder="Buscar chamado…" aria-label="Buscar chamado" autocomplete="off" style="width:100%">
        </label>

        <div class="tl" id="sup-lista">
            <?php $__currentLoopData = $chamados; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $c): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                <?php
                    $nome = $c->profissional?->nomeProfissionalSaude ?? 'Profissional removido';
                    $resolvido = $c->statusChamado === 'Resolvido';
                ?>
                <button type="button" class="ti"
                        data-id="<?php echo e($c->codChamado); ?>"
                        data-status="<?php echo e($resolvido ? 'r' : 'o'); ?>"
                        data-texto="<?php echo e($c->codChamado); ?> <?php echo e($c->assuntoChamado); ?> <?php echo e($nome); ?>">
                    <b>
                        <?php if($c->statusChamado === 'Aberto'): ?>
                            <span class="ud"></span>
                        <?php endif; ?>
                        ID <?php echo e($c->codChamado); ?>

                    </b>
                    <div class="sub2"><?php echo e($c->assuntoChamado); ?></div>
                    <div class="sub2"><?php echo e($nome); ?></div>
                </button>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>

            <p class="vazio" id="sup-vazio" hidden>Nenhum chamado.</p>
        </div>
    </div>

    
    <div class="card">

        <?php $__currentLoopData = $chamados; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $c): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <?php
                $nome = $c->profissional?->nomeProfissionalSaude ?? 'Profissional removido';
                $email = $c->profissional?->emailProfissionalSaude ?? '—';
                $data = $c->dataAbertura->copy()->locale('pt_BR');
            ?>

            <div class="chamado" data-id="<?php echo e($c->codChamado); ?>" hidden>
                <div class="th">
                    <div>
                        <h3><span>ID <?php echo e($c->codChamado); ?> -</span> <?php echo e($c->assuntoChamado); ?></h3>
                        <p class="sm" style="margin-top:3px">
                            <?php echo e(ucfirst($data->translatedFormat('l, H\hi'))); ?> (<?php echo e($data->diffForHumans()); ?>)
                        </p>
                    </div>

                    <div class="nv">
                        <button type="button" class="btn g s" data-resolver>
                            <i data-lucide="check"></i><span> Marcar como resolvido</span>
                        </button>
                        <button type="button" class="nvb" data-anterior aria-label="Anterior"><i data-lucide="chevron-left"></i></button>
                        <button type="button" class="nvb" data-proximo aria-label="Próximo"><i data-lucide="chevron-right"></i></button>
                    </div>
                </div>

                <div class="thr">
                    <div class="bub">
                        <div class="mav"><?php echo e(mb_strtoupper(mb_substr($nome, 0, 1))); ?></div>
                        <div>
                            <div class="nm"><?php echo e($nome); ?></div>
                            <div class="em"><?php echo e($email); ?> · <?php echo e($data->format('H\hi')); ?></div>
                            <div class="bd2"><?php echo e($c->descricaoChamado); ?></div>
                            <?php if($c->anexoChamado): ?>
                                <span class="fc"><i data-lucide="paperclip"></i><?php echo e(basename($c->anexoChamado)); ?></span>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>

        
        <div class="empty" id="sup-sem-chamado" hidden>
            <div class="ico" style="margin:0 auto 12px"><i data-lucide="inbox"></i></div>
            Nenhum chamado selecionado.
        </div>

        
        <div class="resposta-area" id="sup-resposta-area" hidden>
            <div class="qr">
                <button type="button" data-rapida="Olá! Estamos analisando o seu chamado e retornaremos em breve.">Em análise</button>
                <button type="button" data-rapida="Olá! O problema foi corrigido. Pode confirmar se tudo funciona normalmente?">Problema corrigido</button>
                <button type="button" data-rapida="Olá! Para continuar, pode nos enviar mais detalhes ou uma captura de tela?">Pedir mais detalhes</button>
            </div>

            <div class="cmp">
                <textarea id="sup-resposta" placeholder="Digite sua resposta aqui…" aria-label="Resposta"></textarea>
                <div id="sup-anexos"></div>
                <div class="bar">
                    <button type="button" class="btn g s" id="sup-anexar"><i data-lucide="paperclip"></i>Anexar</button>
                    <span class="sm">Ctrl + Enter envia</span>
                    <button type="button" class="btn p s" id="sup-enviar" disabled>Responder<i data-lucide="send"></i></button>
                </div>
            </div>
            <input type="file" id="sup-arquivo" multiple hidden>
        </div>
    </div>
</div>


<div class="sup-modal" id="sup-confirma-modal" aria-hidden="true">
    <div class="sup-modal-caixa" role="dialog" aria-modal="true" aria-labelledby="sup-confirma-titulo">
        <span class="sup-modal-icone"><i data-lucide="check-circle-2"></i></span>
        <h3 id="sup-confirma-titulo">Marcar como resolvido?</h3>
        <p class="sm">Você pode mudar isso depois, se precisar.</p>
        <div class="sup-modal-acoes">
            <button type="button" class="btn g" id="sup-confirma-cancelar">Cancelar</button>
            <button type="button" class="btn p" id="sup-confirma-ok">Confirmar</button>
        </div>
    </div>
</div>


<div class="toast" id="sup-toast" role="status"><i data-lucide="check-circle-2"></i><span></span></div>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('layouts.app', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/suporte/index.blade.php ENDPATH**/ ?>