<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Administrador - Vênus</title>
    <link rel="icon" type="image/png" href="<?php echo e(asset('images/favicon.png')); ?>">
    <link rel="stylesheet" href="<?php echo e(asset('css/login.css')); ?>">
</head>
<body>
    <div class="direita">
    </div>

    <div class="esquerda">
        <form action="<?php echo e(route('auth.login')); ?>" method="post" novalidate>
        <?php echo csrf_field(); ?>
            <div class="titulo-subtitulo">
                <h1>Login ADM</h1>
                <p>Entre no site para gerenciar e administrar o nosso aplicativo e o site de profissional.</p>
            </div>

                <?php if($errors->any()): ?>
                    <div class="erro-login" role="alert">
                        <ul>
                            <?php $__currentLoopData = $errors->all(); $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $error): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                                <li><p><?php echo e($error); ?></p></li>
                            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                        </ul>
                    </div>
                <?php endif; ?>

                <?php if(session('erro')): ?>
                    <div class="erro-login" role="alert">
                        <p><?php echo e(session('erro')); ?></p>
                    </div>
                <?php endif; ?>

                <?php if(session('sucesso')): ?>
                    <div class="sucesso-login" role="status">
                        <p><?php echo e(session('sucesso')); ?></p>
                    </div>
                <?php endif; ?>

            <div class="input-label">
                <label for="emailAdmin">E-mail</label>
                <div class="input-com-icone">
                    <img src="<?php echo e(asset('images/gmail.png')); ?>" alt="" class="icone-input">
                    <input type="email" id="emailAdmin" name="email" value="<?php echo e(old('email')); ?>" placeholder="email@endereço" autocomplete="email" required autofocus>
                </div>
            </div>

            <div class="input-label">
                <label for="senhaAdmin">Senha</label>
                <div class="input-com-icone">
                    <img src="<?php echo e(asset('images/senha.png')); ?>" alt="" class="icone-input">
                    <input type="password" id="senhaAdmin" name="senha" placeholder="Digite sua senha" autocomplete="current-password" required>
                    <img src="<?php echo e(asset('images/visibilidade.png')); ?>" alt="Mostrar ou ocultar senha" class="icone-input-direita" id="olho" role="button" tabindex="0">
                </div>
            </div>

            <div class="colocar-ladoAlado">
                <a href="#">Esqueci minha senha</a>
            </div>

            <button type="submit" class="button-submit">Entrar</button>
        </form>
    </div>

    <script>
        const olho = document.getElementById('olho');
        const campoSenha = document.getElementById('senhaAdmin');

        function alternarSenha() {
            const mostrando = campoSenha.type === 'text';
            campoSenha.type = mostrando ? 'password' : 'text';
            olho.classList.toggle('ativo', !mostrando);
        }

        olho.addEventListener('click', alternarSenha);
        olho.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                alternarSenha();
            }
        });
    </script>
</body>
</html><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/welcome.blade.php ENDPATH**/ ?>