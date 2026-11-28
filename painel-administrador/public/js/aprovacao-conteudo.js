/* =========================================================
   Aprovação de conteúdos (enviados pelos profissionais)
   - Os dados vêm do banco (window.CONTEUDOS_APROVACAO).
   - Clicar numa linha abre a revisão com todos os dados.
   - Aprovar pergunta Sim/Não; Recusar pede o motivo.
   - A decisão é enviada ao servidor (POST) e a página recarrega.
   Usa funções do adm.js: escreverTexto, normalizar, mostrarToast,
   trocarStatus, marcarAtivos e baixarPdf.
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
    const corpo = document.getElementById('ct-corpo');
    if (!corpo || !window.CONTEUDOS_APROVACAO) {
        return;
    }

    const pagina = document.querySelector('.lst-page');
    const dados = {};
    window.CONTEUDOS_APROVACAO.forEach(function (c) {
        dados[c.id] = c;
    });

    const linhas = Array.from(corpo.querySelectorAll('tr[data-id]'));
    const linhaVazia = document.getElementById('ct-vazio');
    const toast = document.getElementById('ct-toast');
    const menu = document.getElementById('ct-menu');
    const botaoFiltro = document.getElementById('ct-filtro-btn');
    const modal = document.getElementById('ct-modal');
    const modalRecusa = document.getElementById('ct-modal-recusa');
    const modalPergunta = document.getElementById('ct-pergunta-modal');
    const caixaMotivo = document.getElementById('ct-motivo-caixa');
    const campoMotivo = document.getElementById('ct-motivo');

    const STATUS = {
        revisao:   { rotulo: 'Em análise', classe: 'lst-status--pendente' },
        publicado: { rotulo: 'Publicado',  classe: 'lst-status--ok' },
        recusado:  { rotulo: 'Recusado',   classe: 'lst-status--recusado' }
    };

    let filtro = 'todos';   // todos | revisao | publicado | recusado
    let busca = '';
    let aberto = null;      // conteúdo aberto na revisão
    let enviando = false;

    function celula(linha, numero) {
        return linha.cells[numero].textContent.trim();
    }

    function abrirOuFecharMenu(abrir) {
        menu.classList.toggle('is-open', abrir);
        botaoFiltro.setAttribute('aria-expanded', abrir);
    }

    // ---------- Filtro, busca e contadores ----------
    function aplicar() {
        let visiveis = 0;
        let recusados = 0;
        let emAnalise = 0;
        let publicados = 0;

        linhas.forEach(function (linha) {
            const status = linha.dataset.status;
            const texto = normalizar(linha.textContent);
            const passaFiltro = filtro === 'todos' || status === filtro;

            linha.hidden = !(passaFiltro && texto.includes(busca));
            if (!linha.hidden) {
                visiveis++;
            }
            if (status === 'recusado') recusados++;
            if (status === 'revisao') emAnalise++;
            if (status === 'publicado') publicados++;
        });

        linhaVazia.hidden = visiveis > 0;
        escreverTexto('ct-recusados', recusados);
        escreverTexto('ct-analise', emAnalise);
        escreverTexto('ct-publicados', publicados);

        marcarAtivos(pagina.querySelectorAll('[data-filtro]'), 'filtro', filtro, true);
        escreverTexto('ct-filtro-rotulo', filtro === 'todos' ? 'Filtro' : STATUS[filtro].rotulo);
    }

    // ---------- Montagem da revisão ----------
    // Preenche uma lista "rótulo: valor" (só entram os campos que têm valor)
    function preencherLista(id, itens) {
        const lista = document.getElementById(id);
        lista.textContent = '';

        itens.forEach(function (item) {
            const valor = item[1];
            if (valor === null || valor === undefined || valor === '') {
                return;
            }
            const dt = document.createElement('dt');
            dt.textContent = item[0];
            const dd = document.createElement('dd');
            dd.textContent = valor;
            lista.appendChild(dt);
            lista.appendChild(dd);
        });

        if (!lista.children.length) {
            const dd = document.createElement('dd');
            dd.className = 'lst-mute';
            dd.textContent = 'Não informado.';
            lista.appendChild(dd);
        }
    }

    // Mostra ou esconde um bloco opcional conforme o texto
    function blocoOpcional(caixa, campo, valor) {
        const tem = !!(valor && String(valor).trim());
        document.getElementById(caixa).hidden = !tem;
        if (tem) {
            escreverTexto(campo, valor);
        }
    }

    function abrirRevisao(id) {
        const c = dados[id];
        if (!c) {
            return;
        }
        aberto = c;
        const p = c.profissional;

        // Topo
        escreverTexto('ct-avatar', (p.nome || '?').charAt(0).toUpperCase());
        escreverTexto('ct-nome', p.nome);
        escreverTexto('ct-cargo', [p.categoria, p.especialidade].filter(Boolean).join(' · ') || 'Profissional de saúde');
        trocarStatus(document.getElementById('ct-status'), STATUS, c.status);

        // Capa
        const capa = document.getElementById('ct-capa');
        if (c.capa) {
            capa.style.backgroundImage = 'url("' + c.capa + '")';
            capa.hidden = false;
        } else {
            capa.style.backgroundImage = 'none';
            capa.hidden = true;
        }

        // Chips: categoria, formato, tempo de leitura
        const chips = document.getElementById('ct-chips');
        chips.textContent = '';
        [c.categoria, c.formato, c.leitura ? c.leitura + ' min de leitura' : null].forEach(function (texto) {
            if (!texto) {
                return;
            }
            const chip = document.createElement('span');
            chip.className = 'lst-rev-chip';
            chip.textContent = texto;
            chips.appendChild(chip);
        });

        escreverTexto('ct-titulo', c.titulo);
        escreverTexto('ct-id', c.codigo);
        blocoOpcional('ct-objetivo-caixa', 'ct-objetivo', c.objetivo);
        blocoOpcional('ct-mensagem-caixa', 'ct-mensagem', c.mensagem);
        blocoOpcional('ct-chamada-caixa', 'ct-chamada', c.chamada);
        escreverTexto('ct-texto', c.texto || 'Este conteúdo não tem texto.');
        escreverTexto('ct-fontes', c.fontes || 'Nenhuma fonte informada.');

        // Motivo da recusa
        blocoOpcional('ct-recusa-caixa', 'ct-recusa', c.status === 'recusado' ? c.motivoRecusa : '');

        // Dados ao lado
        preencherLista('ct-dados-prof', [
            ['Nome', p.nome],
            ['E-mail', p.email],
            ['Categoria', p.categoria],
            ['Especialidade', p.especialidade],
            ['Conselho', p.conselho && p.conselho !== '—' ? p.conselho : null],
            ['Registro', p.registro]
        ]);

        preencherLista('ct-dados-conteudo', [
            ['Categoria', c.categoria],
            ['Formato', c.formato],
            ['Tempo de leitura', c.leitura ? c.leitura + ' min' : null],
            ['Público-alvo', c.publicoAlvo],
            ['Período', c.periodo],
            ['Data planejada', c.dataPlanejada],
            ['Tags', c.tags && c.tags.length ? c.tags.join(', ') : null],
            ['Cor de fundo', c.fundo],
            ['Visualizações', c.status === 'publicado' ? c.visualizacoes : null],
            ['Curtidas', c.status === 'publicado' ? c.curtidas : null],
            ['Inscritas', c.status === 'publicado' ? c.inscritas : null]
        ]);

        preencherLista('ct-dados-datas', [
            ['Enviado em', c.enviadoEm],
            ['Atualizado em', c.atualizadoEm],
            ['Revisado em', c.revisadoEm],
            ['Publicado em', c.publicadoEm]
        ]);

        // Não faz sentido aprovar quem já está publicado (nem recusar quem já foi recusado)
        document.getElementById('ct-aprovar').disabled = c.status === 'publicado';
        document.getElementById('ct-recusar').disabled = c.status === 'recusado';

        modal.classList.add('is-open');
        modal.querySelector('.lst-modal-caixa').scrollTop = 0;
    }

    function fecharPergunta() {
        modalPergunta.classList.remove('is-open');
    }

    function fecharRecusa() {
        modalRecusa.classList.remove('is-open');
        caixaMotivo.classList.remove('is-erro');
        campoMotivo.value = '';
    }

    function fecharTudo() {
        modal.classList.remove('is-open');
        fecharRecusa();
        fecharPergunta();
        aberto = null;
    }

    // ---------- Envio da decisão ----------
    function enviar(decisao, motivo) {
        if (!aberto || enviando) {
            return;
        }
        enviando = true;

        const form = document.getElementById('ct-form');
        form.action = window.CONTEUDOS_DECIDIR_URL + '/' + aberto.id + '/decidir';
        document.getElementById('ct-form-decisao').value = decisao;
        document.getElementById('ct-form-motivo').value = motivo || '';
        form.submit();
    }

    // ---------- Cliques ----------
    pagina.addEventListener('click', function (e) {
        const alvo = e.target;

        if (!alvo.closest('.lst-filtro')) {
            abrirOuFecharMenu(false);
        }

        // Cards e opções do menu (clicar de novo num card ativo volta para "todos")
        const itemFiltro = alvo.closest('[data-filtro]');
        if (itemFiltro) {
            const ehCard = itemFiltro.classList.contains('lst-kpi');
            filtro = (ehCard && itemFiltro.dataset.filtro === filtro) ? 'todos' : itemFiltro.dataset.filtro;
            abrirOuFecharMenu(false);
            aplicar();
            return;
        }

        if (alvo.closest('#ct-filtro-btn')) {
            abrirOuFecharMenu(!menu.classList.contains('is-open'));
            return;
        }

        // Baixar PDF
        if (alvo.closest('[data-pdf]')) {
            const linhasPdf = [];
            linhas.forEach(function (l) {
                if (!l.hidden) {
                    linhasPdf.push([
                        celula(l, 0), dados[l.dataset.id].profissional.nome, celula(l, 2),
                        celula(l, 3), celula(l, 4), celula(l, 5), STATUS[l.dataset.status].rotulo
                    ]);
                }
            });
            baixarPdf(toast, 'Aprovação de conteúdos', ['ID', 'Profissional', 'Título', 'Categoria', 'Formato', 'Enviado em', 'Status'], linhasPdf, 'aprovacao-conteudos');
            return;
        }

        // Sim ou Não (aprovar)
        if (alvo.closest('#ct-pergunta-nao') || alvo === modalPergunta) {
            fecharPergunta();
            return;
        }
        if (alvo.closest('#ct-pergunta-sim')) {
            fecharPergunta();
            enviar('aprovar');
            return;
        }

        // Recusa com motivo
        if (alvo.closest('#ct-recusa-cancelar') || alvo === modalRecusa) {
            fecharRecusa();
            return;
        }
        if (alvo.closest('#ct-recusa-confirmar')) {
            const motivo = campoMotivo.value.trim();
            if (motivo.length < 10) {
                caixaMotivo.classList.add('is-erro');
                campoMotivo.focus();
                return;
            }
            enviar('recusar', motivo);
            return;
        }

        // Botões da revisão
        if (alvo.closest('#ct-aprovar')) {
            if (aberto) {
                escreverTexto('ct-pergunta-texto', 'Deseja aprovar e publicar "' + aberto.titulo + '"?');
                modalPergunta.classList.add('is-open');
            }
            return;
        }
        if (alvo.closest('#ct-recusar')) {
            modalRecusa.classList.add('is-open');
            campoMotivo.focus();
            return;
        }

        if (alvo.closest('[data-fechar]') || alvo === modal) {
            fecharTudo();
            return;
        }

        const linha = alvo.closest('tr[data-id]');
        if (linha) {
            abrirRevisao(linha.dataset.id);
        }
    });

    campoMotivo.addEventListener('input', function () {
        caixaMotivo.classList.remove('is-erro');
    });

    document.getElementById('ct-busca').addEventListener('input', function (e) {
        busca = normalizar(e.target.value.trim());
        aplicar();
    });

    // Esc fecha primeiro o que está por cima
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') {
            return;
        }
        if (modalPergunta.classList.contains('is-open')) {
            fecharPergunta();
        } else if (modalRecusa.classList.contains('is-open')) {
            fecharRecusa();
        } else if (modal.classList.contains('is-open')) {
            fecharTudo();
        } else {
            abrirOuFecharMenu(false);
        }
    });

    aplicar();
});
