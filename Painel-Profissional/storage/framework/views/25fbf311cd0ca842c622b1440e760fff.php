<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Reenviar documentos - Vênus</title>
    <style>
        :root { --wine: #9b1c2e; --rose: #f8e8eb; --line: #eadfe1; --mute: #7a6a6d; }
        * { box-sizing: border-box; }
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 1.5rem;
               background: #faf7f7; color: #2a1d20; font-family: system-ui, sans-serif; }
        .card { width: 100%; max-width: 32rem; background: #fff; border-radius: 1rem;
                padding: 2rem; box-shadow: 0 4px 24px rgba(0,0,0,.06); }
        h1 { margin: 0 0 .25rem; font-size: 1.4rem; }
        .mute { color: var(--mute); font-size: .9rem; }
        .motivo { margin: 1.25rem 0; padding: .875rem 1rem; background: var(--rose);
                  border-left: 4px solid var(--wine); border-radius: .5rem; }
        .motivo b { display: block; color: var(--wine); margin-bottom: .25rem; }
        label { display: block; margin-top: 1.25rem; font-weight: 600; }
        input[type=file] { display: block; width: 100%; margin-top: .5rem; padding: .625rem;
                           border: 1px dashed var(--line); border-radius: .625rem; background: #fff; }
        .erro { display: block; margin-top: .375rem; color: #b42318; font-size: .85rem; }
        .acoes { display: flex; gap: .75rem; margin-top: 1.75rem; }
        button, .voltar { flex: 1; padding: .75rem 1rem; border-radius: .625rem; font: inherit;
                          font-weight: 700; text-align: center; text-decoration: none; cursor: pointer; }
        button { border: 0; background: var(--wine); color: #fff; }
        .voltar { border: 1px solid var(--line); color: inherit; background: #fff; }
    </style>
</head>
<body>
    <div class="card">
        <h1>Reenviar documentos</h1>
        <p class="mute">Olá, <?php echo e($profissional->nomeProfissionalSaude); ?>. Precisamos de uma nova versão dos seus documentos para concluir a análise.</p>

        <div class="motivo">
            <b>Motivo informado pela equipe</b>
            <?php echo e($motivo ?? 'Não informado.'); ?>

        </div>

        <form method="POST" action="<?php echo e(route('cadastro.reenviar.enviar')); ?>" enctype="multipart/form-data">
            <?php echo csrf_field(); ?>

            <label for="comprovanteConselho">Comprovante do conselho de classe *</label>
            <input type="file" id="comprovanteConselho" name="comprovanteConselho" accept=".pdf,.jpg,.jpeg,.png" required>
            <?php $__errorArgs = ['comprovanteConselho'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?> <span class="erro"><?php echo e($message); ?></span> <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>

            <label for="docComplementar">Documento complementar <span class="mute">(opcional)</span></label>
            <input type="file" id="docComplementar" name="docComplementar" accept=".pdf,.jpg,.jpeg,.png">
            <?php $__errorArgs = ['docComplementar'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?> <span class="erro"><?php echo e($message); ?></span> <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>

            <p class="mute" style="margin-top:1rem">PDF, JPG ou PNG, até 2 MB cada.</p>

            <div class="acoes">
                <a href="<?php echo e(url('/')); ?>" class="voltar">Voltar</a>
                <button type="submit">Enviar documentos</button>
            </div>
        </form>
    </div>
</body>
</html><?php /**PATH C:\Users\Os Gordinhos\Downloads\ProfissionalSaude-main\resources\views/user/reenviar-documentos.blade.php ENDPATH**/ ?>