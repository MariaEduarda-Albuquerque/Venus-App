<?php $__env->startPush('css'); ?>
<link rel="stylesheet" href="<?php echo e(asset('css/listas.css')); ?>">
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>

<?php
    $statusRotulos = ['ativa' => 'Ativa', 'suspensa' => 'Suspensa', 'excluida' => 'Excluída'];
    $statusClasses = ['ativa' => 'lst-status--ok', 'suspensa' => 'lst-status--pendente', 'excluida' => 'lst-status--recusado'];
    $verifRotulos  = [
        'em_analise' => 'Em análise',
        'aprovado'   => 'Aprovado',
        'pendencia'  => 'Pendência',
        'reprovado'  => 'Reprovado',
    ];
    $categorias = [
        'medico'            => 'Médico(a)',
        'enfermeiro'        => 'Enfermeiro(a)',
        'psicologo'         => 'Psicólogo(a)',
        'assistente_social' => 'Assistente social',
        'outro'             => 'Outro',
    ];
    $filtroAtual   = request('status');
    $qs            = request()->only('busca', 'status', 'page'); // estado da lista, sem detalhe/excluir
?>

<div class="lst-page">

    <div class="lst-topo">
        <h1>Lista de profissionais</h1>
    </div>

    <div class="lst-card">
        <div class="lst-barra">
            
            <form method="GET" action="<?php echo e(route('profissional.index')); ?>" class="lst-busca">
                <?php if($filtroAtual): ?>
                    <input type="hidden" name="status" value="<?php echo e($filtroAtual); ?>">
                <?php endif; ?>
                <button type="submit" class="lst-icone-btn" aria-label="Pesquisar"><i data-lucide="search"></i></button>
                <input type="text" name="busca" value="<?php echo e(request('busca')); ?>" placeholder="Pesquisar nome ou e-mail…">
            </form>

            
            <details class="lst-filtro lst-filtro--fim">
                <summary class="lst-btn lst-btn--primario">
                    <i data-lucide="sliders-horizontal"></i>
                    <span><?php echo e($statusRotulos[$filtroAtual] ?? 'Filtro'); ?></span>
                </summary>
                <div class="lst-menu is-open">
                    <a href="<?php echo e(route('profissional.index', request()->only('busca'))); ?>">
                        <span>Todos</span><?php if (! ($filtroAtual)): ?><i data-lucide="check"></i><?php endif; ?>
                    </a>
                    <?php $__currentLoopData = $statusRotulos; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $valor => $rotulo): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <a href="<?php echo e(route('profissional.index', array_merge(request()->only('busca'), ['status' => $valor]))); ?>">
                            <span><?php echo e($rotulo); ?></span><?php if($filtroAtual === $valor): ?><i data-lucide="check"></i><?php endif; ?>
                        </a>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                </div>
            </details>
        </div>

        <div class="lst-tabela-wrap">
            <table class="lst-tabela">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>Categoria</th>
                        <th>Especialidade</th>
                        <th>Cadastro</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    <?php $__empty_1 = true; $__currentLoopData = $profissionais; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $p): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                        <?php $urlVer = route('profissional.show', $p); ?>
                        <tr data-id="<?php echo e($p->getKey()); ?>">
                            <td class="lst-mono"><a href="<?php echo e($urlVer); ?>"><?php echo e($p->getKey()); ?></a></td>
                            <td><a href="<?php echo e($urlVer); ?>"><?php echo e($p->nomeProfissionalSaude); ?></a></td>
                            <td><a href="<?php echo e($urlVer); ?>"><?php echo e($categorias[$p->categoriaProfissional] ?? $p->categoriaProfissional); ?></a></td>
                            <td><a href="<?php echo e($urlVer); ?>"><?php echo e($p->especialidadeProfissionalSaude ?: '—'); ?></a></td>
                            <td><a href="<?php echo e($urlVer); ?>"><?php echo e(optional($p->dataCadastro)->format('d/m/Y')); ?></a></td>
                            <td>
                                <a href="<?php echo e($urlVer); ?>">
                                    <span class="lst-status <?php echo e($statusClasses[$p->statusConta] ?? ''); ?>">
                                        <?php echo e($statusRotulos[$p->statusConta] ?? $p->statusConta); ?>

                                    </span>
                                </a>
                            </td>
                        </tr>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                        <tr><td colspan="6" class="lst-vazio">Nenhum profissional encontrado.</td></tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>

        <p class="lst-mute lst-dica">
            <?php if($profissionais->total()): ?>
                Mostrando <?php echo e($profissionais->firstItem()); ?>–<?php echo e($profissionais->lastItem()); ?> de <?php echo e($profissionais->total()); ?>

            <?php endif; ?>
        </p>

        <?php if($profissionais->hasPages()): ?>
            <div class="lst-paginacao"><?php echo e($profissionais->links()); ?></div>
        <?php endif; ?>
    </div>

    
    <?php if($detalhe): ?>
        <div class="lst-painel is-open">
            <a class="lst-painel-fundo" href="<?php echo e(route('profissional.index', $qs)); ?>" aria-label="Fechar"></a>
            <div class="lst-painel-caixa">
                <div class="lst-painel-topo">
                    <h3>Detalhe da conta</h3>
                    <a class="lst-icone-btn" href="<?php echo e(route('profissional.index', $qs)); ?>" aria-label="Fechar"><i data-lucide="x"></i></a>
                </div>

                <div class="lst-modal-topo">
                    <span class="lst-avatar"><?php echo e(mb_strtoupper(mb_substr($detalhe->nomeProfissionalSaude, 0, 1))); ?></span>
                    <div>
                        <b><?php echo e($detalhe->nomeProfissionalSaude); ?></b>
                        <span class="lst-mute"><?php echo e($detalhe->emailProfissionalSaude); ?> · <?php echo e($detalhe->getKey()); ?></span>
                    </div>
                </div>
                <span class="lst-status <?php echo e($statusClasses[$detalhe->statusConta] ?? ''); ?>">
                    <?php echo e($statusRotulos[$detalhe->statusConta] ?? $detalhe->statusConta); ?>

                </span>

                <div class="lst-modal-corpo lst-espaco">
                    <p class="lst-mute">Cadastro</p>
                    <b><?php echo e(optional($detalhe->dataCadastro)->format('d/m/Y')); ?></b>
                    <p class="lst-mute lst-espaco">Verificação</p>
                    <b><?php echo e($verifRotulos[$detalhe->statusVerificacao] ?? '—'); ?></b>
                </div>
                <a class="btn-ver-mais-modal" href="<?php echo e(route('profissional.show', $detalhe)); ?>">Ver mais</a>

                <?php if($detalhe->statusConta !== 'excluida'): ?>
                    <div class="lst-acoes lst-acoes--coluna">
                        <form method="POST" action="<?php echo e(route('profissional.status', $detalhe)); ?>" class="lst-acoes lst-acoes--coluna">
                            <?php echo csrf_field(); ?>
                            <?php echo method_field('PATCH'); ?>
                            <?php if($detalhe->statusConta === 'ativa'): ?>
                                <button type="submit" name="statusConta" value="suspensa" class="lst-btn lst-btn--neutro">
                                    <i data-lucide="user-x"></i>Suspender conta
                                </button>
                            <?php else: ?>
                                <button type="submit" name="statusConta" value="ativa" class="lst-btn lst-btn--primario">
                                    <i data-lucide="user-check"></i>Reativar conta
                                </button>
                            <?php endif; ?>
                        </form>

                        <a class="lst-btn lst-btn--perigo"
                           href="<?php echo e(route('profissional.index', $qs + ['detalhe' => $detalhe->getKey(), 'excluir' => 1])); ?>">
                            <i data-lucide="trash-2"></i>Excluir conta
                        </a>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    <?php endif; ?>

    
    <?php if($confirmarExclusao): ?>
        <div class="lst-modal is-open">
            <form method="POST" action="<?php echo e(route('profissional.excluir', $detalhe)); ?>" class="lst-modal-caixa lst-card">
                <?php echo csrf_field(); ?>
                <?php echo method_field('DELETE'); ?>
                <?php $__currentLoopData = request()->only('busca', 'status'); $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $k => $v): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <input type="hidden" name="<?php echo e($k); ?>" value="<?php echo e($v); ?>">
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>

                <div class="lst-modal-cabeca">
                    <span class="lst-icone"><i data-lucide="trash-2"></i></span>
                    <h3>Excluir conta?</h3>
                    <p>Ação permanente. Digite <b>EXCLUIR</b> para confirmar.</p>
                </div>
                <div class="lst-escrever <?php echo e($errors->has('confirmacao') ? 'is-erro' : ''); ?>">
                    <input type="text" name="confirmacao" placeholder="EXCLUIR" autocomplete="off" autofocus>
                </div>
                <?php $__errorArgs = ['confirmacao'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?>
                    <span class="lst-erro-msg"><?php echo e($message); ?></span>
                <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                <div class="lst-acoes">
                    <a class="lst-btn lst-btn--neutro"
                       href="<?php echo e(route('profissional.index', $qs + ['detalhe' => $detalhe->getKey()])); ?>">Cancelar</a>
                    <button type="submit" class="lst-btn lst-btn--perigo">Excluir definitivamente</button>
                </div>
            </form>
        </div>
    <?php endif; ?>

    <?php if(session('sucesso') || ($errors->any() && ! $errors->has('confirmacao'))): ?>
        <div class="lst-toast lst-toast--show">
            <i data-lucide="check-circle-2"></i>
            <span><?php echo e(session('sucesso') ?? $errors->first()); ?></span>
        </div>
    <?php endif; ?>

</div>

<?php $__env->stopSection(); ?>
<?php echo $__env->make('layouts.app', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/usuario/lista-profissionais.blade.php ENDPATH**/ ?>