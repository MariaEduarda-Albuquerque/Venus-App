/* =========================================================
   Tema do painel (Claro, Escuro ou Sistema)
   - Roda no <head>, antes da página aparecer, para não piscar o tema errado.
   - A escolha fica guardada neste navegador (localStorage).
   - O CSS do modo escuro está em css/tema-escuro.css e só vale com <html data-tema="escuro">.
   ========================================================= */
(function () {
    var CHAVE = 'venus-tema';
    var raiz = document.documentElement;
    var sistemaEscuro = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    // Escolha guardada: claro | escuro | sistema (o padrão é sistema)
    function lerEscolha() {
        try {
            var valor = localStorage.getItem(CHAVE);
            if (valor === 'claro' || valor === 'escuro' || valor === 'sistema') {
                return valor;
            }
        } catch (erro) { /* navegador sem localStorage: usa o padrão */ }
        return 'sistema';
    }

    function estaEscuro(escolha) {
        return escolha === 'escuro' || (escolha === 'sistema' && !!sistemaEscuro && sistemaEscuro.matches);
    }

    function aplicar(escolha) {
        if (estaEscuro(escolha)) {
            raiz.setAttribute('data-tema', 'escuro');
        } else {
            raiz.removeAttribute('data-tema');
        }
    }

    function guardar(escolha) {
        try {
            localStorage.setItem(CHAVE, escolha);
        } catch (erro) { /* sem localStorage: vale só até recarregar */ }
        aplicar(escolha);
    }

    aplicar(lerEscolha());

    // No modo "Sistema", acompanha quando o computador troca de claro para escuro
    if (sistemaEscuro) {
        var aoMudar = function () {
            if (lerEscolha() === 'sistema') {
                aplicar('sistema');
            }
        };
        if (sistemaEscuro.addEventListener) {
            sistemaEscuro.addEventListener('change', aoMudar);
        } else if (sistemaEscuro.addListener) {
            sistemaEscuro.addListener(aoMudar);
        }
    }

    // Cores dos gráficos (ECharts não lê o CSS): devolve a cor do modo escuro quando ele está ativo
    var CORES_ESCURAS = {
        '#FFF': '#2A1920',
        '#2B1F22': '#FCEAEE',
        '#7E7075': '#CDA5B0',
        '#777': '#CDA5B0',
        '#F1EAEB': '#46282F',
        '#ECECEC': '#46282F',
        '#9B1B2A': '#C93A56',
        '#9E182B': '#C93A56'
    };
    window.corTema = function (cor) {
        if (raiz.getAttribute('data-tema') !== 'escuro') {
            return cor;
        }
        return CORES_ESCURAS[String(cor).toUpperCase()] || cor;
    };

    // Tela de Configurações > Aparência: os três botões de tema
    document.addEventListener('DOMContentLoaded', function () {
        var opcoes = document.querySelectorAll('input[name="tema"]');
        if (!opcoes.length) {
            return;
        }

        var atual = lerEscolha();
        for (var i = 0; i < opcoes.length; i++) {
            opcoes[i].checked = opcoes[i].value === atual;
            opcoes[i].addEventListener('change', function (e) {
                if (!e.target.checked) {
                    return;
                }
                guardar(e.target.value);
                if (typeof mostrarToast === 'function') {
                    mostrarToast(document.getElementById('cfg-toast'), 'Preferência salva.');
                }
            });
        }
    });
})();
