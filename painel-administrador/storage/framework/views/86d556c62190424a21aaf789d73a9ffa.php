<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Editar perfil - Vênus</title>

    <link rel="icon" type="image/png" href="<?php echo e(asset('images/favicon.png')); ?>">
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/lucide@0.469.0/dist/umd/lucide.min.js"></script>

    <link rel="stylesheet" href="<?php echo e(asset('css/sidebar-pesquisa.css')); ?>">
    <link rel="stylesheet" href="<?php echo e(asset('css/perfil-config.css')); ?>">
</head>
<body>

    <?php echo $__env->make('layouts.sidebar', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>

    <div class="direita">
        <?php echo $__env->make('layouts.barra-pesquisa', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?>

        <div class="wrap">

            <div class="head">
                <div>
                    <h1>Editar perfil</h1>
                    <p class="sm">Atualize seus dados para manter o perfil em dia.</p>
                </div>
                <a href="<?php echo e(route('perfil')); ?>" class="bk" aria-label="Voltar">
                    <i data-lucide="arrow-left"></i>
                </a>
            </div>

            <?php if($errors->any()): ?>
                <div class="alerta erro" role="alert">Confira os campos destacados e tente de novo.</div>
            <?php endif; ?>

            <form class="ef" action="<?php echo e(route('perfil.atualizar')); ?>" method="POST" novalidate>
                <?php echo csrf_field(); ?>
                <?php echo method_field('PUT'); ?>

                <div class="card" style="text-align:center">
                    <div class="pav" style="margin:6px auto 14px">
                        <span><?php echo e(mb_strtoupper(mb_substr($admin->nomeAdmin, 0, 1))); ?></span>
                    </div>
                    <b><?php echo e($admin->nomeAdmin); ?></b>
                </div>

                <div class="stack">

                    <div class="card">
                        <div class="sech">
                            <div class="ico"><i data-lucide="user-round"></i></div>
                            <div>
                                <h3>Informações pessoais</h3>
                                <p>Como você aparece para a equipe.</p>
                            </div>
                        </div>

                        <div class="two">
                            <div class="f">
                                <label for="nomeAdmin">Nome <em>*</em></label>
                                <input type="text" id="nomeAdmin" name="nomeAdmin" maxlength="120"
                                       value="<?php echo e(old('nomeAdmin', $admin->nomeAdmin)); ?>"
                                       class="<?php echo e($errors->has('nomeAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['nomeAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                            <div class="f">
                                <label for="emailAdmin">E-mail <em>*</em></label>
                                <input type="email" id="emailAdmin" name="emailAdmin" maxlength="150"
                                       value="<?php echo e(old('emailAdmin', $admin->emailAdmin)); ?>"
                                       class="<?php echo e($errors->has('emailAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['emailAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                            <div class="f">
                                <label for="telAdmin">Telefone</label>
                                <input type="text" id="telAdmin" name="telAdmin" maxlength="14" inputmode="numeric"
                                       placeholder="11 99999-9999"
                                       value="<?php echo e(old('telAdmin', $admin->telAdmin)); ?>"
                                       class="<?php echo e($errors->has('telAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['telAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                        </div>
                    </div>

                    <div class="card">
                        <div class="sech">
                            <div class="ico"><i data-lucide="map-pin"></i></div>
                            <div>
                                <h3>Endereço</h3>
                                <p>Usado em relatórios e documentos oficiais.</p>
                            </div>
                        </div>

                        <div class="two">
                            <div class="f">
                                <label for="paisAdmin">País</label>
                                <input type="text" id="paisAdmin" name="paisAdmin" maxlength="60"
                                       value="<?php echo e(old('paisAdmin', $admin->paisAdmin)); ?>"
                                       class="<?php echo e($errors->has('paisAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['paisAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                            <div class="f">
                                <label for="cidadeAdmin">Cidade</label>
                                <input type="text" id="cidadeAdmin" name="cidadeAdmin" maxlength="100"
                                       value="<?php echo e(old('cidadeAdmin', $admin->cidadeAdmin)); ?>"
                                       class="<?php echo e($errors->has('cidadeAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['cidadeAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                            <div class="f">
                                <label for="ufAdmin">Estado (UF)</label>
                                <select id="ufAdmin" name="ufAdmin" class="<?php echo e($errors->has('ufAdmin') ? 'invalido' : ''); ?>">
                                    <option value="">Selecione</option>
                                    <?php $__currentLoopData = $ufs; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $uf): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                                        <option value="<?php echo e($uf); ?>" <?php if(old('ufAdmin', $admin->ufAdmin) === $uf): echo 'selected'; endif; ?>><?php echo e($uf); ?></option>
                                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                                </select>
                                <?php $__errorArgs = ['ufAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                            <div class="f">
                                <label for="cepAdmin">CEP</label>
                                <input type="text" id="cepAdmin" name="cepAdmin" maxlength="9" inputmode="numeric"
                                       placeholder="00000-000"
                                       value="<?php echo e(old('cepAdmin', $admin->cepAdmin)); ?>"
                                       class="<?php echo e($errors->has('cepAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['cepAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                            <div class="f">
                                <label for="ruaAdmin">Rua</label>
                                <input type="text" id="ruaAdmin" name="ruaAdmin" maxlength="150"
                                       value="<?php echo e(old('ruaAdmin', $admin->ruaAdmin)); ?>"
                                       class="<?php echo e($errors->has('ruaAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['ruaAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                            <div class="f">
                                <label for="numeroAdmin">Número</label>
                                <input type="text" id="numeroAdmin" name="numeroAdmin" maxlength="10"
                                       value="<?php echo e(old('numeroAdmin', $admin->numeroAdmin)); ?>"
                                       class="<?php echo e($errors->has('numeroAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['numeroAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                            <div class="f">
                                <label for="complementoAdmin">Complemento</label>
                                <input type="text" id="complementoAdmin" name="complementoAdmin" maxlength="100"
                                       value="<?php echo e(old('complementoAdmin', $admin->complementoAdmin)); ?>"
                                       class="<?php echo e($errors->has('complementoAdmin') ? 'invalido' : ''); ?>">
                                <?php $__errorArgs = ['complementoAdmin'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                            </div>
                        </div>
                    </div>

                    <div class="card">
                        <div class="sech">
                            <div class="ico"><i data-lucide="shield"></i></div>
                            <div>
                                <h3>Segurança</h3>
                                <p>Mantenha o acesso ao painel protegido.</p>
                            </div>
                        </div>

                        <div class="line">
                            <div>
                                <b>Senha</b>
                                <div class="sm">Recomendamos trocar a cada 90 dias.</div>
                            </div>
                            <a href="<?php echo e(route('perfil.senha')); ?>" class="btn g s">
                                <i data-lucide="key-round"></i> Alterar senha
                            </a>
                        </div>
                    </div>

                    <div class="savebar">
                        <span class="sm">As alterações só valem depois de salvar.</span>
                        <div style="display:flex;gap:10px">
                            <a href="<?php echo e(route('perfil')); ?>" class="btn g">Cancelar</a>
                            <button type="submit" class="btn p">
                                <i data-lucide="check"></i> Salvar alterações
                            </button>
                        </div>
                    </div>

                </div>
            </form>

        </div>
    </div>

    <script src="<?php echo e(asset('js/adm.js')); ?>"></script>
<script>
    // Máscaras simples: telefone "11 99999-9999" e CEP "00000-000"
    (function () {
        var tel = document.getElementById('telAdmin');
        var cep = document.getElementById('cepAdmin');

        tel.addEventListener('input', function () {
            var n = tel.value.replace(/\D/g, '').slice(0, 11);
            var texto = n;
            if (n.length > 2) {
                var resto = n.slice(2);
                var corte = n.length > 10 ? 5 : 4;
                texto = n.slice(0, 2) + ' ' + resto.slice(0, corte) + (resto.length > corte ? '-' + resto.slice(corte) : '');
            }
            tel.value = texto;
        });

        cep.addEventListener('input', function () {
            var n = cep.value.replace(/\D/g, '').slice(0, 8);
            cep.value = n.length > 5 ? n.slice(0, 5) + '-' + n.slice(5) : n;
        });
    })();
</script>
    <script>lucide.createIcons();</script>

</body>
</html>
<?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/user/update-adm.blade.php ENDPATH**/ ?>