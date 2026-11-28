/* =========================================================
   Denúncias (conteúdo e mensagens)
   O servidor desenha cada cartão e devolve o cartão novo depois de cada decisão.
   Aqui ficam só: filtros, busca, pop-ups, painel de análise e PDF.

   Depende de funções do adm.js: criarIcones, normalizar, mostrarToast, baixarPdf.
   ========================================================= */
(function () {
    const pagina = document.querySelector('.dn-page');
    if (!pagina) {
        return;
    }

    const lista = document.getElementById('dn-lista');
    const vazio = document.getElementById('dn-vazio');
    const toast = document.getElementById('dn-toast');
    const painel = document.getElementById('dn-painel');
    const painelCorpo = document.getElementById('dn-painel-corpo');
    const painelDecisao = document.getElementById('dn-decisao');
    const decisaoTexto = document.getElementById('dn-decisao-texto');
    const decisaoCaixa = document.getElementById('dn-decisao-caixa');
    const decisaoErro = document.getElementById('dn-decisao-erro');
    const modal = document.getElementById('dn-modal');
    const modalCampo = document.getElementById('dn-modal-campo');
    const modalTexto = document.getElementById('dn-modal-justificativa');
    const modalCaixa = document.getElementById('dn-modal-caixa');
    const modalErro = document.getElementById('dn-modal-erro');
    const modalOk = document.getElementById('dn-modal-ok');
    const ehMensagem = pagina.dataset.tipo === 'mensagem';

    let filtro = 'pendente';   // pendente | analise | concluida | todos
    let resultado = '';        // '' | Resolvida | Arquivada (quando o filtro vem dos cartões de resumo)
    let busca = '';
    let cartaoAberto = null;   // cartão que está no painel de análise
    let pedido = null;         // decisão esperando confirmação no pop-up
    let enviando = false;

    const cartoes = function () {
        return Array.from(lista.querySelectorAll('.dn-card'));
    };

    // ---------- Filtros e busca ----------

    function aplicar() {
        let visiveis = 0;

        cartoes().forEach(function (cartao) {
            const passaFiltro = filtro === 'todos' || cartao.dataset.filtro === filtro;
            const passaResultado = resultado === '' || cartao.dataset.resultado === resultado;
            const passaBusca = busca === '' || normalizar(cartao.dataset.busca).includes(busca);
            const mostrar = passaFiltro && passaResultado && passaBusca;

            cartao.hidden = !mostrar;
            if (mostrar) {
                visiveis++;
            }
        });

        vazio.hidden = visiveis > 0;

        // Abas da lista e cartões de resumo
        pagina.querySelectorAll('.lst-aba[data-filtro]').forEach(function (aba) {
            const ativa = aba.dataset.filtro === filtro && resultado === '';
            aba.classList.toggle('is-active', ativa);
            aba.setAttribute('aria-pressed', ativa ? 'true' : 'false');
        });

        pagina.querySelectorAll('.lst-kpi[data-filtro]').forEach(function (kpi) {
            const ativo = kpi.dataset.filtro === filtro && (kpi.dataset.resultado || '') === resultado;
            kpi.classList.toggle('is-active', ativo);
            kpi.setAttribute('aria-pressed', ativo ? 'true' : 'false');
        });
    }

    function escolherFiltro(novoFiltro, novoResultado) {
        filtro = novoFiltro;
        resultado = novoResultado || '';
        aplicar();
    }

    // ---------- Números (cartões de resumo e selos das abas) ----------

    function atualizarNumeros(c) {
        pagina.querySelectorAll('[data-contagem]').forEach(function (el) {
            const valor = c[el.dataset.contagem];
            if (valor !== undefined) {
                el.textContent = valor;
            }
        });
    }

    // ---------- Pop-up de confirmação ----------
    // campo: 'nenhum' | 'opcional' | 'obrigatorio'

    function abrirModal(config) {
        pedido = config;

        document.getElementById('dn-modal-titulo').textContent = config.titulo;
        document.getElementById('dn-modal-texto').textContent = config.texto;
        modalOk.textContent = config.botao;
        modalOk.classList.toggle('is-perigo', !!config.perigo);

        const icone = document.getElementById('dn-modal-icone');
        icone.classList.toggle('is-perigo', !!config.perigo);
        icone.innerHTML = '<i data-lucide="' + (config.icone || 'message-square-warning') + '"></i>';

        modalCampo.hidden = config.campo === 'nenhum';
        modalTexto.value = config.justificativa || '';
        modalCaixa.classList.remove('is-erro');

        if (config.campo !== 'nenhum') {
            document.getElementById('dn-modal-rotulo').textContent =
                config.campo === 'obrigatorio' ? 'Justificativa da decisão *' : 'Observação (opcional)';
            modalTexto.placeholder = config.placeholder || 'Explique o motivo da sua decisão...';
        }

        modal.classList.add('is-open');
        criarIcones();

        if (config.campo !== 'nenhum') {
            modalTexto.focus();
        }
    }

    function fecharModal() {
        modal.classList.remove('is-open');
        pedido = null;
    }

    // ---------- Envio da decisão ao servidor ----------

    function enviar(cartao, acao, justificativa) {
        if (enviando) {
            return Promise.resolve(false);
        }
        enviando = true;
        modalOk.disabled = true;

        return fetch(cartao.dataset.url, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': pagina.dataset.token
            },
            body: JSON.stringify({ acao: acao, justificativa: justificativa })
        })
            .then(function (resposta) {
                return resposta.json().catch(function () { return {}; }).then(function (dados) {
                    if (!resposta.ok) {
                        // O servidor manda o cartão atualizado quando outra pessoa já decidiu
                        if (dados.html) {
                            trocarCartao(cartao, dados.html);
                        }
                        let mensagem = dados.message || 'Não foi possível atualizar a denúncia.';
                        if (dados.errors) {
                            mensagem = Object.values(dados.errors)[0][0];
                        }
                        throw new Error(mensagem);
                    }
                    return dados;
                });
            })
            .then(function (dados) {
                const novo = trocarCartao(cartao, dados.html);
                atualizarNumeros(dados.contagens);
                mostrarToast(toast, dados.message);

                // Conteúdo aceito: abre a análise na hora
                if (dados.abrirAnalise) {
                    escolherFiltro('analise');
                    abrirPainel(novo);
                } else {
                    aplicar();
                }
                return true;
            })
            .catch(function (erro) {
                mostrarToast(toast, erro.message);
                return false;
            })
            .then(function (ok) {
                enviando = false;
                modalOk.disabled = false;
                return ok;
            });
    }

    // Troca o cartão antigo pelo que veio do servidor
    function trocarCartao(antigo, html) {
        const molde = document.createElement('div');
        molde.innerHTML = html.trim();
        const novo = molde.firstElementChild;

        antigo.replaceWith(novo);
        criarIcones();
        novo.classList.add('is-flash');

        if (cartaoAberto === antigo) {
            cartaoAberto = novo;
        }
        return novo;
    }

    // ---------- Painel de análise do conteúdo ----------

    function abrirPainel(cartao) {
        cartaoAberto = cartao;

        const detalhe = cartao.querySelector('.dn-detalhe');
        painelCorpo.innerHTML = detalhe ? detalhe.innerHTML : '';

        // Só dá para decidir enquanto está "Em análise"
        painelDecisao.hidden = cartao.dataset.status !== 'Em análise';
        decisaoTexto.value = '';
        decisaoCaixa.classList.remove('is-erro');

        document.getElementById('dn-painel-titulo').textContent =
            cartao.dataset.status === 'Em análise' ? 'Análise do conteúdo' : 'Detalhes da denúncia';

        painel.classList.add('is-open');
        painel.querySelector('.lst-painel-caixa').scrollTop = 0;
        criarIcones();
    }

    function fecharPainel() {
        painel.classList.remove('is-open');
        cartaoAberto = null;
    }

    // Remover ou manter, vindo do painel
    function decidirNoPainel(acao) {
        const justificativa = decisaoTexto.value.trim();

        if (justificativa.length < 5) {
            decisaoCaixa.classList.add('is-erro');
            decisaoErro.textContent = justificativa === ''
                ? 'Informe a justificativa antes de decidir.'
                : 'A justificativa precisa ter pelo menos 5 caracteres.';
            decisaoTexto.focus();
            return;
        }
        decisaoCaixa.classList.remove('is-erro');

        const cartao = cartaoAberto;
        const remover = acao === 'remover';

        abrirModal({
            cartao: cartao,
            acao: acao,
            campo: 'nenhum',
            justificativa: justificativa,
            perigo: remover,
            icone: remover ? 'trash-2' : 'shield-check',
            titulo: remover ? 'Remover este conteúdo?' : 'Manter este conteúdo?',
            texto: remover
                ? 'O conteúdo sai do ar e a denúncia é marcada como resolvida.'
                : 'O conteúdo continua no ar e a denúncia é arquivada.',
            botao: remover ? 'Remover conteúdo' : 'Manter conteúdo',
            aoConfirmar: function () {
                return enviar(cartao, acao, justificativa).then(function (ok) {
                    if (ok) {
                        fecharPainel();
                    }
                    return ok;
                });
            }
        });
    }

    // ---------- Cliques ----------

    pagina.addEventListener('click', function (e) {
        // Abas e cartões de resumo
        const filtrador = e.target.closest('[data-filtro]');
        if (filtrador && !filtrador.closest('.dn-card')) {
            escolherFiltro(filtrador.dataset.filtro, filtrador.dataset.resultado);
            return;
        }

        // Fechar painel
        if (e.target.closest('[data-fechar]')) {
            fecharPainel();
            return;
        }

        // Decidir no painel
        const decidir = e.target.closest('[data-decidir]');
        if (decidir) {
            decidirNoPainel(decidir.dataset.decidir);
            return;
        }

        const cartao = e.target.closest('.dn-card');
        if (!cartao) {
            return;
        }

        // Ver detalhes / continuar análise
        if (e.target.closest('[data-ver]')) {
            abrirPainel(cartao);
            return;
        }

        const botao = e.target.closest('[data-acao]');
        if (!botao) {
            return;
        }

        const acao = botao.dataset.acao;

        if (acao === 'aceitar' && ehMensagem) {
            abrirModal({
                cartao: cartao,
                acao: 'aceitar',
                campo: 'opcional',
                perigo: true,
                icone: 'trash-2',
                titulo: 'Aceitar e remover a mensagem?',
                texto: 'A mensagem de ' + cartao.dataset.autor + ' será removida da comunidade imediatamente.',
                botao: 'Aceitar e remover',
                placeholder: 'Se quiser, registre o motivo...'
            });
        } else if (acao === 'aceitar') {
            abrirModal({
                cartao: cartao,
                acao: 'aceitar',
                campo: 'nenhum',
                icone: 'search-check',
                titulo: 'Aceitar e analisar o conteúdo?',
                texto: 'A denúncia passa para "Em análise" e o conteúdo é aberto para você decidir se ele será removido.',
                botao: 'Aceitar e analisar'
            });
        } else {
            abrirModal({
                cartao: cartao,
                acao: 'recusar',
                campo: 'obrigatorio',
                icone: 'x-circle',
                titulo: 'Recusar a denúncia?',
                texto: ehMensagem
                    ? 'A mensagem continua visível na comunidade.'
                    : 'O conteúdo continua no ar e a denúncia é arquivada.',
                botao: 'Recusar denúncia'
            });
        }
    });

    // Pop-up: botões
    document.getElementById('dn-modal-cancelar').addEventListener('click', fecharModal);

    modalOk.addEventListener('click', function () {
        if (!pedido) {
            return;
        }

        const config = pedido;
        let justificativa = config.justificativa || '';

        if (config.campo !== 'nenhum') {
            justificativa = modalTexto.value.trim();

            if (config.campo === 'obrigatorio' && justificativa.length < 5) {
                modalCaixa.classList.add('is-erro');
                modalErro.textContent = justificativa === ''
                    ? 'Informe a justificativa antes de confirmar.'
                    : 'A justificativa precisa ter pelo menos 5 caracteres.';
                modalTexto.focus();
                return;
            }
        }

        const concluir = config.aoConfirmar
            ? config.aoConfirmar
            : function () { return enviar(config.cartao, config.acao, justificativa); };

        concluir().then(function () {
            fecharModal();
        });
    });

    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            fecharModal();
        }
    });

    modalTexto.addEventListener('input', function () {
        modalCaixa.classList.remove('is-erro');
    });

    decisaoTexto.addEventListener('input', function () {
        decisaoCaixa.classList.remove('is-erro');
    });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') {
            return;
        }
        if (modal.classList.contains('is-open')) {
            fecharModal();
        } else if (painel.classList.contains('is-open')) {
            fecharPainel();
        }
    });

    // ---------- Busca ----------

    document.getElementById('dn-busca').addEventListener('input', function (e) {
        busca = normalizar(e.target.value);
        aplicar();
    });

    // ---------- PDF (o que está na tela) ----------

    pagina.querySelector('[data-pdf]').addEventListener('click', function () {
        const linhas = cartoes()
            .filter(function (c) { return !c.hidden; })
            .map(function (c) {
                const d = c.dataset;
                const partes = d.data.split('-');
                return [
                    d.codigo,
                    d.denunciante,
                    d.motivo,
                    d.autor,
                    partes[2] + '/' + partes[1] + '/' + partes[0],
                    d.textoStatus
                ];
            });

        baixarPdf(
            toast,
            ehMensagem ? 'Mensagens denunciadas comunidade' : 'Conteúdo denunciado',
            ['ID', 'Denunciante', 'Motivo', ehMensagem ? 'Autora da mensagem' : 'Autor(a)', 'Data', 'Status'],
            linhas,
            ehMensagem ? 'mensagens-denunciadas' : 'conteudo-denunciado'
        );
    });

    aplicar();
})();
