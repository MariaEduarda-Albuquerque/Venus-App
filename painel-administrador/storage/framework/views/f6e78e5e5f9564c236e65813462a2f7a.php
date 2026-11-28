<?php $__env->startSection('titulo', 'Configurações - Vênus'); ?>

<?php $__env->startPush('css'); ?>
    <link rel="stylesheet" href="<?php echo e(asset('css/config.css')); ?>">
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>
<?php
    // E-mail e telefone aparecem escondidos; o olhinho (adm.js) mostra o valor completo
    $email = $admin->emailAdmin;
    $emailOculto = preg_replace('/^(.).*(@.*)$/u', '$1•••••••$2', $email);

    $telefone = $admin->telAdmin;
    $telefoneOculto = $telefone ? '•• •••••-••' . mb_substr(preg_replace('/\D/', '', $telefone), -2) : null;

    $inicial = mb_strtoupper(mb_substr($admin->nomeAdmin, 0, 1));
?>

<div class="cfg-page">

    
    <div class="cfg-topo">
        <div>
            <h1>Configurações</h1>
            <p class="cfg-mute">Gerencie sua conta, segurança e preferências.</p>
        </div>
    </div>

    <form id="cfg-form" class="cfg-layout" action="#" method="get" novalidate>

        
        <nav class="cfg-card cfg-menu" aria-label="Seções de configurações">
            <div class="cfg-quem">
                <div class="cfg-avatar"><span><?php echo e($inicial); ?></span></div>
                <div>
                    <b><?php echo e($admin->nomeAdmin); ?></b>
                    <span class="cfg-mute"><?php echo e($email); ?></span>
                </div>
            </div>

            <div class="cfg-menu-lista">
                <button type="button" class="cfg-item is-active" data-aba="conta" aria-current="true">
                    <i data-lucide="user-round"></i>Conta
                </button>
                <button type="button" class="cfg-item" data-aba="seguranca" aria-current="false">
                    <i data-lucide="shield-check"></i>Segurança
                </button>
                <button type="button" class="cfg-item" data-aba="aparencia" aria-current="false">
                    <i data-lucide="palette"></i>Aparência
                </button>
                <button type="button" class="cfg-item" data-aba="notificacoes" aria-current="false">
                    <i data-lucide="bell"></i>Notificações
                </button>
                <button type="button" class="cfg-item cfg-item--risco" data-aba="risco" aria-current="false">
                    <i data-lucide="triangle-alert"></i>Zona de risco
                </button>
            </div>
        </nav>

        <div class="cfg-conteudo">

            
            <section class="cfg-card cfg-painel is-active" id="aba-conta">
                <div class="cfg-painel-topo">
                    <div class="cfg-icone"><i data-lucide="user-round"></i></div>
                    <div>
                        <h3>Conta</h3>
                        <p class="cfg-mute">Dados de acesso e dispositivos conectados.</p>
                    </div>
                </div>

                <div class="cfg-linha">
                    <div>
                        <div class="cfg-mute">E-mail de login</div>
                        <b class="cfg-valor"><?php echo e($email); ?></b>
                    </div>
                    <a href="<?php echo e(route('perfil.editar')); ?>" class="cfg-btn cfg-btn--neutro cfg-btn--pequeno">
                        <i data-lucide="pencil"></i>Editar
                    </a>
                </div>

                <div class="cfg-linha">
                    <div>
                        <b class="cfg-valor">Senha</b>
                        <div class="cfg-mute">Recomendamos trocar a cada 90 dias.</div>
                    </div>
                    <a href="<?php echo e(route('perfil.senha')); ?>" class="cfg-btn cfg-btn--neutro cfg-btn--pequeno">
                        <i data-lucide="key-round"></i>Alterar senha
                    </a>
                </div>

                <h3 class="cfg-subtitulo">Sessões ativas</h3>

                <div class="cfg-sessao">
                    <div class="cfg-icone"><i data-lucide="monitor"></i></div>
                    <div class="cfg-sessao-info">
                        <b>Chrome · Windows</b>
                        <div class="cfg-mute">São Paulo, SP · agora</div>
                    </div>
                    <span class="cfg-chip cfg-chip--ok">Esta sessão</span>
                </div>

                <div class="cfg-sessao">
                    <div class="cfg-icone"><i data-lucide="smartphone"></i></div>
                    <div class="cfg-sessao-info">
                        <b>Safari · iPhone</b>
                        <div class="cfg-mute">São Paulo, SP · há 3 horas</div>
                    </div>
                    <button type="button" class="cfg-btn cfg-btn--perigo cfg-btn--pequeno" data-encerrar>Encerrar</button>
                </div>

                <div class="cfg-sessao">
                    <div class="cfg-icone"><i data-lucide="laptop"></i></div>
                    <div class="cfg-sessao-info">
                        <b>Firefox · macOS</b>
                        <div class="cfg-mute">Campinas, SP · ontem</div>
                    </div>
                    <button type="button" class="cfg-btn cfg-btn--perigo cfg-btn--pequeno" data-encerrar>Encerrar</button>
                </div>
            </section>

            
            <section class="cfg-card cfg-painel" id="aba-seguranca">
                <div class="cfg-painel-topo">
                    <div class="cfg-icone"><i data-lucide="shield-check"></i></div>
                    <div>
                        <h3>Segurança</h3>
                        <p class="cfg-mute">Verificação em duas etapas, obrigatória para Admin.</p>
                    </div>
                </div>

                <div class="cfg-linha">
                    <div>
                        <b class="cfg-valor">Autenticação de dois fatores</b>
                        <div class="cfg-mute">Não pode ser desativada no papel Admin.</div>
                    </div>
                    <label class="cfg-tog">
                        <input type="checkbox" checked disabled aria-label="Autenticação de dois fatores">
                        <i></i>
                    </label>
                </div>

                <div class="cfg-linha">
                    <div>
                        <div class="cfg-mute">E-mail para envio do código</div>
                        <b class="cfg-valor" data-valor data-visivel="0"
                           data-oculto="<?php echo e($emailOculto); ?>"
                           data-completo="<?php echo e($email); ?>"><?php echo e($emailOculto); ?></b>
                    </div>
                    <div class="cfg-icones">
                        <button type="button" class="cfg-icone-btn" data-olho aria-label="Mostrar ou ocultar">
                            <i data-lucide="eye"></i>
                        </button>
                        <a href="<?php echo e(route('perfil.editar')); ?>" class="cfg-icone-btn" aria-label="Editar">
                            <i data-lucide="pencil"></i>
                        </a>
                    </div>
                </div>

                <div class="cfg-linha">
                    <div>
                        <div class="cfg-mute">Telefone para envio do código</div>
                        <?php if($telefone): ?>
                            <b class="cfg-valor" data-valor data-visivel="0"
                               data-oculto="<?php echo e($telefoneOculto); ?>"
                               data-completo="<?php echo e($telefone); ?>"><?php echo e($telefoneOculto); ?></b>
                        <?php else: ?>
                            <b class="cfg-valor">Não informado</b>
                        <?php endif; ?>
                    </div>
                    <div class="cfg-icones">
                        <?php if($telefone): ?>
                            <button type="button" class="cfg-icone-btn" data-olho aria-label="Mostrar ou ocultar">
                                <i data-lucide="eye"></i>
                            </button>
                        <?php endif; ?>
                        <a href="<?php echo e(route('perfil.editar')); ?>" class="cfg-icone-btn" aria-label="Editar">
                            <i data-lucide="pencil"></i>
                        </a>
                    </div>
                </div>
            </section>

            
            <section class="cfg-card cfg-painel" id="aba-aparencia">
                <div class="cfg-painel-topo">
                    <div class="cfg-icone"><i data-lucide="palette"></i></div>
                    <div>
                        <h3>Aparência</h3>
                        <p class="cfg-mute">Tema e idioma do painel.</p>
                    </div>
                </div>

                <div class="cfg-rotulo">Tema</div>
                <div class="cfg-temas">
                    <label class="cfg-tema">
                        <input type="radio" name="tema" value="claro">
                        <div class="cfg-previa cfg-previa--claro"><span></span><span></span></div>
                        <span class="cfg-tema-nome"><i data-lucide="sun"></i>Claro</span>
                    </label>
                    <label class="cfg-tema">
                        <input type="radio" name="tema" value="escuro">
                        <div class="cfg-previa cfg-previa--escuro"><span></span><span></span></div>
                        <span class="cfg-tema-nome"><i data-lucide="moon"></i>Escuro</span>
                    </label>
                    <label class="cfg-tema">
                        <input type="radio" name="tema" value="sistema" checked>
                        <div class="cfg-previa cfg-previa--sistema"><span></span><span></span></div>
                        <span class="cfg-tema-nome"><i data-lucide="monitor"></i>Sistema</span>
                    </label>
                </div>

                <div class="cfg-campo">
                    <label for="cfg-idioma">Idioma</label>
                    <select id="cfg-idioma" name="idioma">
                        <option value="pt-BR" selected>Português (Brasil)</option>
                        <option value="en">English</option>
                        <option value="es">Español</option>
                    </select>
                </div>
            </section>

            
            <section class="cfg-card cfg-painel" id="aba-notificacoes">
                <div class="cfg-painel-topo">
                    <div class="cfg-icone"><i data-lucide="bell"></i></div>
                    <div>
                        <h3>Notificações</h3>
                        <p class="cfg-mute">Escolha o que merece sua atenção.</p>
                    </div>
                </div>

                <div class="cfg-linha">
                    <div>
                        <b class="cfg-valor">Denúncias de gravidade alta</b>
                        <div class="cfg-mute">Aviso imediato quando algo urgente chegar.</div>
                    </div>
                    <label class="cfg-tog">
                        <input type="checkbox" name="notif[]" value="denuncias" checked aria-label="Denúncias de gravidade alta">
                        <i></i>
                    </label>
                </div>

                <div class="cfg-linha">
                    <div>
                        <b class="cfg-valor">Novos cadastros de profissionais</b>
                        <div class="cfg-mute">Quando um cadastro entrar na fila de aprovação.</div>
                    </div>
                    <label class="cfg-tog">
                        <input type="checkbox" name="notif[]" value="cadastros" checked aria-label="Novos cadastros de profissionais">
                        <i></i>
                    </label>
                </div>

                <div class="cfg-linha">
                    <div>
                        <b class="cfg-valor">Conteúdos para revisão</b>
                        <div class="cfg-mute">Artigos e vídeos enviados pelos profissionais.</div>
                    </div>
                    <label class="cfg-tog">
                        <input type="checkbox" name="notif[]" value="conteudos" aria-label="Conteúdos para revisão">
                        <i></i>
                    </label>
                </div>

                <div class="cfg-linha">
                    <div>
                        <b class="cfg-valor">Som e pop-ups</b>
                        <div class="cfg-mute">Alertas sonoros e janelas na tela.</div>
                    </div>
                    <label class="cfg-tog">
                        <input type="checkbox" name="notif[]" value="som" aria-label="Som e pop-ups">
                        <i></i>
                    </label>
                </div>
            </section>

            
            <section class="cfg-card cfg-painel" id="aba-risco">
                <div class="cfg-painel-topo">
                    <div class="cfg-icone cfg-icone--perigo"><i data-lucide="triangle-alert"></i></div>
                    <div>
                        <h3>Zona de risco</h3>
                        <p class="cfg-mute">Ações de alto impacto, pedimos confirmação.</p>
                    </div>
                </div>

                <div class="cfg-perigo">
                    <div>
                        <b class="cfg-valor">Sair de todos os dispositivos</b>
                        <div class="cfg-mute">Encerra todas as sessões, inclusive esta. Você precisará entrar de novo.</div>
                    </div>
                    <button type="button" class="cfg-btn cfg-btn--perigo" data-abrir-modal>
                        <i data-lucide="log-out"></i>Sair de todos
                    </button>
                </div>
            </section>

        </div>
    </form>

    
    <div class="cfg-modal" id="cfg-modal" aria-hidden="true">
        <div class="cfg-card cfg-modal-caixa" role="dialog" aria-modal="true" aria-labelledby="cfg-modal-titulo">
            <div class="cfg-icone cfg-icone--perigo"><i data-lucide="log-out"></i></div>
            <h3 id="cfg-modal-titulo">Sair de todos os dispositivos?</h3>
            <p>Todas as sessões serão encerradas, inclusive esta.</p>
            <div class="cfg-modal-acoes">
                <button type="button" class="cfg-btn cfg-btn--neutro" data-fechar-modal>Cancelar</button>
                <button type="button" class="cfg-btn cfg-btn--perigo" data-confirmar-sair>Sair de todos</button>
            </div>
        </div>
    </div>

    
    <div class="cfg-toast" id="cfg-toast" role="status" aria-live="polite">
        <i data-lucide="check-circle-2"></i><span></span>
    </div>

</div>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('layouts.app', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/configuracoes/index.blade.php ENDPATH**/ ?>