<?php $__env->startPush('css'); ?>
<link rel="stylesheet" href="<?php echo e(asset('css/profissional.css')); ?>?v=<?php echo e(@filemtime(public_path('css/profissional.css'))); ?>">
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>

<?php
    $statusRotulos = ['ativa' => 'Ativa', 'suspensa' => 'Suspensa', 'excluida' => 'Excluída'];
    $statusChip    = ['ativa' => 'pf-chip--ok'];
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
    $tipos = ['agendada' => 'Agendada', 'duvida_rapida' => 'Dúvida rápida'];

    $fmt   = fn ($d) => optional($d)->format('d/m/Y') ?? '—';
    $ehPdf = fn ($caminho) => $caminho && strtolower(pathinfo($caminho, PATHINFO_EXTENSION)) === 'pdf';

    $inicial = mb_strtoupper(mb_substr($p->nomeProfissionalSaude, 0, 1));

    $docs = [
        ['Carteira de conselho', $p->comprovanteConselhoClasseProfissional, 'conselho'],
        ['Documento com foto',   $p->documentoComplementarProfissional,   'documento'],
    ];
?>

<div class="pf-page">

    <a href="<?php echo e(route('profissional.index')); ?>" class="pf-back">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
        Voltar para a lista
    </a>

    <?php if(session('sucesso') || $errors->any()): ?>
        <div role="status" style="margin:12px 0;padding:10px 14px;border-radius:8px;font-size:14px;
             background:<?php echo e($errors->any() ? '#fdecee' : '#e9f7ef'); ?>;
             color:<?php echo e($errors->any() ? '#9B1B2A' : '#1e6b3a'); ?>;">
            <?php echo e(session('sucesso') ?? $errors->first()); ?>

        </div>
    <?php endif; ?>

    <div class="pf-grid">

        
        <div class="pf-main">

            <section class="pf-card">
                <div class="pf-cover"></div>

                <div class="pf-hero">
                    <div class="pf-hero-row">
                        <?php if($p->fotoPerfilProfissional): ?>
                            <img class="pf-avatar"
                                 src="<?php echo e(route('profissional.arquivo', [$p, 'foto'])); ?>"
                                 alt="<?php echo e($p->nomeProfissionalSaude); ?>"
                                 onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'pf-avatar',textContent:'<?php echo e($inicial); ?>'}))">
                        <?php else: ?>
                            <span class="pf-avatar"><?php echo e($inicial); ?></span>
                        <?php endif; ?>
                    </div>

                    <div class="pf-identity">
                        <h2><?php echo e($p->nomeProfissionalSaude); ?></h2>
                        <div class="pf-identity-meta">
                            <?php if($p->especialidadeProfissionalSaude): ?>
                                <span class="pf-chip"><?php echo e($p->especialidadeProfissionalSaude); ?></span>
                            <?php endif; ?>
                            <span class="pf-chip <?php echo e($statusChip[$p->statusConta] ?? ''); ?>">
                                <?php echo e($statusRotulos[$p->statusConta] ?? $p->statusConta); ?>

                            </span>
                        </div>
                        <p>Cadastrado em <?php echo e($fmt($p->dataCadastro)); ?>.</p>
                    </div>
                </div>
            </section>

            <section class="pf-card pf-section">
                <h3 class="pf-section-title">Contato e documento</h3>
                <dl class="pf-fields">
                    <div class="pf-field pf-field--full">
                        <dt>Email</dt>
                        <dd><?php echo e($p->emailProfissionalSaude); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>Telefone</dt>
                        <dd><?php echo e($p->telProfissionalSaude ?: '—'); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>CPF ou CNPJ</dt>
                        <dd><?php echo e($p->nrFiscalProfissional ?: '—'); ?></dd>
                    </div>
                </dl>
            </section>

            <section class="pf-card pf-section">
                <h3 class="pf-section-title">Localização</h3>
                <dl class="pf-fields">
                    <div class="pf-field">
                        <dt>CEP</dt>
                        <dd><?php echo e($p->cepProfissional ?: '—'); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>UF</dt>
                        <dd><?php echo e($p->ufProfissional ?: '—'); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>País</dt>
                        <dd><?php echo e($p->paisProfissional ?: '—'); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>Cidade</dt>
                        <dd><?php echo e($p->cidadeProfissional ?: '—'); ?></dd>
                    </div>
                </dl>
            </section>

            
            <div class="rel-page">

                <div class="rel-topo">
                    <h1>Relatório do Profissional</h1>

                    <div class="rel-acoes">
                        <button type="button" class="rel-btn" id="btn-pdf">
                            <i data-lucide="download"></i>Baixar PDF
                        </button>

                        
                        <select class="rel-select" id="rel-p" aria-label="Período"
                                onchange="window.location.search = '?periodo=' + this.value">
                            <option value="7"  <?php if($periodo === 7): echo 'selected'; endif; ?>>Últimos 7 dias</option>
                            <option value="30" <?php if($periodo === 30): echo 'selected'; endif; ?>>Últimos 30 dias</option>
                            <option value="90" <?php if($periodo === 90): echo 'selected'; endif; ?>>Últimos 90 dias</option>
                        </select>
                    </div>
                </div>

                <div class="rel-kpis">
                    <div class="rel-card rel-kpi">
                        <span class="rel-icone"><i data-lucide="users"></i></span>
                        <span class="rel-kpi-texto"><b><?php echo e($totalUsuarias); ?></b><span>Total de usuárias atendidas</span></span>
                    </div>
                    <div class="rel-card rel-kpi">
                        <span class="rel-icone"><i data-lucide="trending-up"></i></span>
                        <span class="rel-kpi-texto"><b id="k-grupo" class="rel-kpi-texto-menor"><?php echo e($tempoMedio); ?></b><span>Tempo médio de resposta</span></span>
                    </div>
                    <div class="rel-card rel-kpi">
                        <span class="rel-icone"><i data-lucide="user-plus"></i></span>
                        <span class="rel-kpi-texto"><b id="k-extra"><?php echo e($avaliacaoMedia); ?><?php echo e($avaliacaoMedia !== '—' ? '/10' : ''); ?></b><span>Avaliação média</span></span>
                    </div>
                </div>

                <div class="rel-conteudo">

                    <div class="rel-grafico-card">
                        <div class="rel-grafico-header">
                            <h3>Evolução</h3>
                            <p>Evolução mensal dos atendimentos</p>
                        </div>

                        <div id="graficoAtendimentos" class="rel-chart"></div>
                    </div>

                    <div class="rel-tabela-card">
                        <div class="rel-grafico-header">
                            <h3>Resumo</h3>
                            <p>Últimos atendimentos no período</p>
                        </div>

                        <div class="rel-tabela-wrap">
                            <table class="rel-tabela">
                                <thead>
                                    <tr>
                                        <th>Data</th>
                                        <th>Tipo de atendimento</th>
                                        <th>Avaliação</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    <?php $__empty_1 = true; $__currentLoopData = $recentes; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $a): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                                        <tr>
                                            <td><?php echo e($a->dataCadastro->format('d/m')); ?></td>
                                            <td><?php echo e($tipos[$a->tipoAtendimento] ?? $a->tipoAtendimento); ?></td>
                                            <td><?php echo e($a->avaliacao !== null ? $a->avaliacao . '/10' : '—'); ?></td>
                                        </tr>
                                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                                        <tr>
                                            <td colspan="3">Nenhum atendimento no período.</td>
                                        </tr>
                                    <?php endif; ?>
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>

                <div class="rel-toast" id="toast"><i data-lucide="check-circle-2"></i><span></span></div>
            </div>

        </div>

        
        <aside class="pf-side">

            <section class="pf-card pf-section pf-docs">
                <h3 class="pf-section-title">Documentos com foto</h3>

                <?php $__currentLoopData = $docs; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as [$titulo, $caminho, $tipo]): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <?php $url = $caminho ? route('profissional.arquivo', [$p, $tipo]) : null; ?>

                    <figure class="pf-doc">
                        <figcaption><?php echo e($titulo); ?></figcaption>

                        <?php if(! $caminho): ?>
                            <p class="pf-mute">Não enviado.</p>
                        <?php elseif($ehPdf($caminho)): ?>
                            <a href="<?php echo e($url); ?>" target="_blank" rel="noopener">Abrir PDF</a>
                        <?php else: ?>
                            <a href="<?php echo e($url); ?>" target="_blank" rel="noopener">
                                <img src="<?php echo e($url); ?>" alt="<?php echo e($titulo); ?>"
                                     onerror="this.replaceWith(document.createTextNode('Arquivo indisponível'))">
                            </a>
                        <?php endif; ?>
                    </figure>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            </section>

            <section class="pf-card pf-section">
                <h3 class="pf-section-title">Atuação profissional</h3>
                <dl class="pf-fields">
                    <div class="pf-field">
                        <dt>Categoria profissional</dt>
                        <dd><?php echo e($categorias[$p->categoriaProfissional] ?? $p->categoriaProfissional); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>Especialidade</dt>
                        <dd><?php echo e($p->especialidadeProfissionalSaude ?: '—'); ?></dd>
                    </div>
                    <div class="pf-field pf-field--full">
                        <dt>Apresentação profissional</dt>
                        <dd><?php echo e($p->apresentacaoProfissional ?: '—'); ?></dd>
                    </div>
                </dl>
            </section>

            <section class="pf-card pf-section">
                <h3 class="pf-section-title">Dados do cadastro</h3>
                <dl class="pf-fields">
                    <div class="pf-field">
                        <dt>ID</dt>
                        <dd>#<?php echo e($p->getKey()); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>Status</dt>
                        <dd><?php echo e($statusRotulos[$p->statusConta] ?? $p->statusConta); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>Cadastro</dt>
                        <dd><?php echo e($fmt($p->dataCadastro)); ?></dd>
                    </div>
                    <div class="pf-field">
                        <dt>Verificação</dt>
                        <dd><?php echo e($verifRotulos[$p->statusVerificacao] ?? '—'); ?></dd>
                    </div>
                </dl>
            </section>

            <?php if($p->statusConta !== 'excluida'): ?>
                <div class="pf-acoes-conta">

                    <form method="POST" action="<?php echo e(route('profissional.status', $p)); ?>">
                        <?php echo csrf_field(); ?>
                        <?php echo method_field('PATCH'); ?>

                        <?php if($p->statusConta === 'ativa'): ?>
                            <button type="submit" name="statusConta" value="suspensa" class="btn-suspender">
                                <i data-lucide="user-round-x"></i>
                                <span>Suspender conta</span>
                            </button>
                        <?php else: ?>
                            <button type="submit" name="statusConta" value="ativa" class="btn-suspender">
                                <i data-lucide="user-round-check"></i>
                                <span>Reativar conta</span>
                            </button>
                        <?php endif; ?>
                    </form>

                    <a class="btn-excluir"
                       href="<?php echo e(route('profissional.index', ['detalhe' => $p->getKey(), 'excluir' => 1])); ?>">
                        <i data-lucide="trash-2"></i>
                        <span>Excluir conta</span>
                    </a>

                </div>
            <?php endif; ?>
        </aside>

    </div>

</div>

<?php $__env->stopSection(); ?>

<?php $__env->startPush('scripts'); ?>
<script src="https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"></script>
<script>
window.RELATORIO = {
    titulo: 'Relatório do profissional',
    arquivo: 'relatorio-profissional-<?php echo e($p->getKey()); ?>',
    periodo: false,

    total: <?php echo json_encode($totalUsuarias, 15, 512) ?>,
    grupo: <?php echo json_encode($tempoMedio, 15, 512) ?>,
    extra: <?php echo json_encode($avaliacaoMedia !== '—' ? $avaliacaoMedia . '/10' : '—', 15, 512) ?>,

    atendimentos: {
        labels:  <?php echo json_encode($labels, 15, 512) ?>,
        valores: <?php echo json_encode($valores, 15, 512) ?>
    }
};
</script>

<script>
document.addEventListener('DOMContentLoaded', function () {

    const elemento = document.getElementById('graficoAtendimentos');
    if (!elemento) return;

    const grafico = echarts.init(elemento);
    const dados = window.RELATORIO.atendimentos;

    grafico.setOption({
        tooltip: { trigger: 'axis' },

        grid: { top: 15, right: 15, bottom: 25, left: 35, containLabel: true },

        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: dados.labels,
            axisLine: { lineStyle: { color: '#EFE7E8' } },
            axisTick: { show: false },
            axisLabel: { color: '#7E7075', fontSize: 10 }
        },

        yAxis: {
            type: 'value',
            min: 0,
            minInterval: 1,
            splitLine: { lineStyle: { color: '#F1E9EA' } },
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#7E7075', fontSize: 10 }
        },

        series: [{
            name: 'Atendimentos',
            type: 'line',
            data: dados.valores,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { color: '#9B1B2A', width: 2.5 },
            itemStyle: { color: '#9B1B2A' },
            areaStyle: { color: 'rgba(155, 27, 42, 0.08)' }
        }]
    });

    window.addEventListener('resize', function () {
        grafico.resize();
    });
});
</script>
<?php $__env->stopPush(); ?>
<?php echo $__env->make('layouts.app', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\laravel\Venus-App\Painel-Administrador\resources\views/usuario/profissional-selecionado-lista.blade.php ENDPATH**/ ?>