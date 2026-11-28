<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Alterar senha - Vênus</title>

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
                    <h1>Alterar senha</h1>
                    <p class="sm">Escolha uma senha forte para proteger o seu acesso ao painel.</p>
                </div>
                <a href="<?php echo e(route('perfil')); ?>" class="bk" aria-label="Voltar">
                    <i data-lucide="arrow-left"></i>
                </a>
            </div>

            <?php if($errors->any()): ?>
                <div class="alerta erro" role="alert"><?php echo e($errors->first()); ?></div>
            <?php endif; ?>

            <div class="alerta erro" role="alert" id="aviso-senha" hidden></div>

            <form class="sn" action="<?php echo e(route('perfil.senha.atualizar')); ?>" method="POST" id="form-senha" novalidate>
                <?php echo csrf_field(); ?>
                <?php echo method_field('PUT'); ?>

                
                <div class="card">
                    <div class="sech">
                        <div class="ico"><i data-lucide="key-round"></i></div>
                        <div>
                            <h3>Definir nova senha</h3>
                            <p>Informe a senha atual e escolha a nova.</p>
                        </div>
                    </div>

                    <div class="f">
                        <label for="senhaAtual">Senha atual <em>*</em></label>
                        <div class="pw-box">
                            <input type="password" id="senhaAtual" name="senhaAtual" autocomplete="current-password"
                                   class="<?php echo e($errors->has('senhaAtual') ? 'invalido' : ''); ?>">
                            <button type="button" class="pw-eye" aria-pressed="false" aria-label="Mostrar senha">
                                <i data-lucide="eye-off" class="pw-ic pw-off"></i>
                                <i data-lucide="eye" class="pw-ic pw-on"></i>
                            </button>
                        </div>
                        <?php $__errorArgs = ['senhaAtual'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                    </div>

                    <div class="f">
                        <label for="senhaNova">Nova senha <em>*</em></label>
                        <div class="pw-box">
                            <input type="password" id="senhaNova" name="senhaNova" maxlength="72" autocomplete="new-password"
                                   class="<?php echo e($errors->has('senhaNova') ? 'invalido' : ''); ?>">
                            <button type="button" class="pw-eye" aria-pressed="false" aria-label="Mostrar senha">
                                <i data-lucide="eye-off" class="pw-ic pw-off"></i>
                                <i data-lucide="eye" class="pw-ic pw-on"></i>
                            </button>
                        </div>
                        <?php $__errorArgs = ['senhaNova'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?><div class="erro-campo"><?php echo e($message); ?></div><?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                    </div>

                    <div class="f">
                        <label for="senhaNova_confirmation">Confirmar nova senha <em>*</em></label>
                        <div class="pw-box">
                            <input type="password" id="senhaNova_confirmation" name="senhaNova_confirmation" maxlength="72" autocomplete="new-password">
                            <button type="button" class="pw-eye" aria-pressed="false" aria-label="Mostrar senha">
                                <i data-lucide="eye-off" class="pw-ic pw-off"></i>
                                <i data-lucide="eye" class="pw-ic pw-on"></i>
                            </button>
                        </div>
                        <div class="pw-msg" id="pw-msg" aria-live="polite"></div>
                    </div>
                </div>

                
                <div class="card pw-regras">
                    <h3>Requisitos da senha</h3>

                    <ul class="pw-list" id="pw-list" style="margin-top:.875rem">
                        <li data-regra="tamanho"><span class="pw-dot"></span>Mínimo de 8 caracteres</li>
                        <li data-regra="maiuscula"><span class="pw-dot"></span>Uma letra maiúscula</li>
                        <li data-regra="minuscula"><span class="pw-dot"></span>Uma letra minúscula</li>
                        <li data-regra="numero"><span class="pw-dot"></span>Um número</li>
                        <li data-regra="especial"><span class="pw-dot"></span>Um caractere especial (ex.: ! @ # $)</li>
                    </ul>

                    <div class="pw-forca" id="pw-forca" data-nivel="0">
                        <div class="pw-forca-top"><span>Força da senha</span><b id="pw-forca-txt">—</b></div>
                        <div class="pw-barras"><i></i><i></i><i></i><i></i></div>
                    </div>

                    <p class="sm">A nova senha precisa ser diferente da atual. Depois de salvar, você continua conectada.</p>
                </div>

                <div class="savebar">
                    <span class="sm">A senha só muda depois de salvar.</span>
                    <div style="display:flex;gap:10px">
                        <a href="<?php echo e(route('perfil')); ?>" class="btn g">Cancelar</a>
                        <button type="submit" class="btn p" id="btn-salvar-senha">
                            <i data-lucide="check"></i> Salvar nova senha
                        </button>
                    </div>
                </div>
            </form>

        </div>
    </div>

    <script src="<?php echo e(asset('js/adm.js')); ?>"></script>
    <script>
        (function () {
            var atual = document.getElementById('senhaAtual');
            var nova = document.getElementById('senhaNova');
            var conf = document.getElementById('senhaNova_confirmation');
            var msg = document.getElementById('pw-msg');
            var forca = document.getElementById('pw-forca');
            var forcaTxt = document.getElementById('pw-forca-txt');
            var salvar = document.getElementById('btn-salvar-senha');
            var itens = document.querySelectorAll('#pw-list li');

            var regras = {
                tamanho:   function (s) { return s.length >= 8; },
                maiuscula: function (s) { return /[A-Z]/.test(s); },
                minuscula: function (s) { return /[a-z]/.test(s); },
                numero:    function (s) { return /\d/.test(s); },
                especial:  function (s) { return /[^A-Za-z0-9]/.test(s); }
            };
            var nomes = ['—', 'Fraca', 'Razoável', 'Boa', 'Forte'];

            // Olho: mostra ou esconde a senha (o CSS troca o ícone pelo aria-pressed)
            document.querySelectorAll('.pw-eye').forEach(function (botao) {
                botao.addEventListener('click', function () {
                    var campo = botao.parentNode.querySelector('input');
                    var visivel = campo.type === 'password';
                    campo.type = visivel ? 'text' : 'password';
                    botao.setAttribute('aria-pressed', visivel ? 'true' : 'false');
                    botao.setAttribute('aria-label', visivel ? 'Ocultar senha' : 'Mostrar senha');
                });
            });

            function atualizar() {
                var senha = nova.value;
                var cumpridas = 0;
                var todas = true;

                itens.forEach(function (li) {
                    var ok = regras[li.dataset.regra](senha);
                    li.classList.toggle('ok', ok);
                    if (ok) { cumpridas++; } else { todas = false; }
                });

                // Força: vazio = nada; senão de 1 a 4 conforme os requisitos cumpridos
                var nivel = senha === '' ? 0 : Math.max(1, Math.min(4, cumpridas - 1));
                forca.dataset.nivel = nivel;
                forcaTxt.textContent = nomes[nivel];

                // Aviso de confirmação
                var iguais = senha !== '' && senha === conf.value;
                if (conf.value === '') {
                    msg.textContent = '';
                    msg.className = 'pw-msg';
                } else if (iguais) {
                    msg.textContent = 'As senhas coincidem.';
                    msg.className = 'pw-msg ok';
                } else {
                    msg.textContent = 'As senhas não coincidem.';
                    msg.className = 'pw-msg no';
                }

                return { todas: todas, iguais: iguais };
            }

            [atual, nova, conf].forEach(function (campo) {
                campo.addEventListener('input', atualizar);
            });

            // Confere tudo na hora de enviar (lê os valores direto dos campos, então
            // funciona mesmo com preenchimento automático do navegador)
            var aviso = document.getElementById('aviso-senha');
            document.getElementById('form-senha').addEventListener('submit', function (e) {
                var r = atualizar();
                var erro = '';
                var foco = null;

                if (atual.value === '') {
                    erro = 'Informe a sua senha atual.'; foco = atual;
                } else if (!r.todas) {
                    erro = 'A nova senha não atende a todos os requisitos.'; foco = nova;
                } else if (nova.value === atual.value) {
                    erro = 'A nova senha deve ser diferente da senha atual.'; foco = nova;
                } else if (!r.iguais) {
                    erro = 'A confirmação não é igual à nova senha.'; foco = conf;
                }

                if (erro) {
                    e.preventDefault();
                    aviso.textContent = erro;
                    aviso.hidden = false;
                    foco.focus();
                } else {
                    aviso.hidden = true;
                    salvar.disabled = true;   // evita enviar duas vezes
                }
            });

            // Voltou para a página pelo histórico do navegador: libera o botão de novo
            window.addEventListener('pageshow', function () { salvar.disabled = false; });

            atualizar();
        })();
    </script>
    <script>lucide.createIcons();</script>

</body>
</html>
<?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/user/mudar-senha.blade.php ENDPATH**/ ?>