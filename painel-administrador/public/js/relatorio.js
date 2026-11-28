/* =========================================================
   RELATÓRIOS (usuárias, atendimento, denúncias e profissionais)
   Cada página define window.RELATORIO com título, rótulos e gráficos.
   ========================================================= */
function paginaRelatorio() {
    // Se a página não tem a configuração, não é uma página de relatório
    const config = window.RELATORIO;
    if (!config) {
        return;
    }

    const graficos = config.graficos;
    const toast = document.getElementById('toast');
    const seletorPeriodo = document.getElementById('rel-p');
    const cores = [corTema('#9B1B2A'), '#D6576A', '#EDA3AE', '#B8A3A8', '#F5D5DA'];

    let charts = [];   // os gráficos que estão na tela

    // Mostra o aviso por alguns segundos
    function mostrarAviso(texto) {
        toast.querySelector('span').textContent = texto;
        toast.classList.add('is-show');
        clearTimeout(toast.tempo);
        toast.tempo = setTimeout(function () {
            toast.classList.remove('is-show');
        }, 2400);
    }

    // Soma os números de uma lista: [['A', 10], ['B', 5]] vira 15
    function somar(lista) {
        let total = 0;
        for (let i = 0; i < lista.length; i++) {
            total = total + lista[i][1];
        }
        return total;
    }

    // Acha o nome do item com o maior número (se todos forem 0, devolve um traço)
    function acharMaior(lista) {
        let nome = '—';
        let maior = 0;
        for (let i = 0; i < lista.length; i++) {
            if (lista[i][1] > maior) {
                maior = lista[i][1];
                nome = lista[i][0];
            }
        }
        return nome;
    }

    // Devolve os dados do período escolhido. "d" de cada gráfico pode ser:
    // - um objeto com um número para cada período: { '30': [...], '90': [...], '365': [...] }
    //   (usa a lista do período que está no seletor)
    // - uma lista simples: [['A', 10], ['B', 5]]
    //   (30 dias x1, 90 dias x2,8, 1 ano x11 se "periodo" for true; senão fica x1.
    //    É o caso das páginas em que o servidor já filtra pelo período, como Profissionais)
    function dadosDoPeriodo() {
        const resultado = [];
        for (let i = 0; i < graficos.length; i++) {
            let lista = graficos[i].d;
            let fator = 1;

            if (Array.isArray(lista)) {
                if (config.periodo) {
                    fator = Number(seletorPeriodo.value);
                }
            } else {
                lista = lista[seletorPeriodo.value] || [];
            }

            const itens = [];
            for (let j = 0; j < lista.length; j++) {
                const item = lista[j].slice();            // copia [nome, valor, alcance...] sem perder o 3º valor do ranking
                item[1] = Math.round(item[1] * fator);
                itens.push(item);
            }
            resultado.push({ t: graficos[i].t, s: graficos[i].s, rosa: graficos[i].rosa, tipo: graficos[i].tipo, cheio: graficos[i].cheio, unidade: graficos[i].unidade, colunas: graficos[i].colunas, d: itens });
        }
        return resultado;
    }

    // Cria um gráfico dentro de uma caixa (pizza, ou barras se for "ranking")
    function criarGrafico(caixa, grafico) {

        // Ranking: barras horizontais (cada item: [nome, publicados] ou [nome, publicados, alcance])
        if (grafico.tipo === 'ranking') {
            const nomes = [];
            const publicados = [];
            for (let i = 0; i < grafico.d.length; i++) {
                nomes.push(t(grafico.d[i][0]));
                publicados.push(grafico.d[i][1]);
            }

            const r = echarts.init(caixa);
            r.setOption({
                textStyle: { fontFamily: 'Nunito' },
                color: [corTema('#9B1B2A')],
                animationDuration: 800,
                grid: { left: 8, right: 36, top: 8, bottom: 8, containLabel: true },
                tooltip: {
                    trigger: 'axis',
                    axisPointer: { type: 'none' },
                    backgroundColor: corTema('#fff'),
                    borderWidth: 0,
                    textStyle: { color: corTema('#2B1F22') },
                    extraCssText: 'box-shadow:0 4px 16px rgba(0,0,0,.1);border-radius:10px',
                    formatter: function (p) {
                        const item = grafico.d[p[0].dataIndex];
                        // A página pode trocar a unidade: unidade: ['acesso', 'acessos']
                        const unidade = grafico.unidade
                            ? t(item[1] === 1 ? grafico.unidade[0] : grafico.unidade[1])
                            : t(item[1] === 1 ? 'conteúdo publicado' : 'conteúdos publicados');
                        let texto = '<b>' + t(item[0]) + '</b><br>' + Number(item[1]).toLocaleString(localeAtual()) + ' ' + unidade;
                        // O alcance só aparece se a página enviar o 3º número de cada item
                        if (item[2] !== undefined) {
                            texto += '<br>' + Number(item[2]).toLocaleString(localeAtual()) + ' ' + t('de alcance');
                        }
                        return texto;
                    }
                },
                xAxis: { type: 'value', minInterval: 1, splitLine: { lineStyle: { color: corTema('#F1EAEB') } }, axisLabel: { color: corTema('#7E7075') } },
                yAxis: { type: 'category', inverse: true, data: nomes, axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: corTema('#2B1F22'), width: 170, overflow: 'break' } },
                series: [{
                    type: 'bar',
                    data: publicados,
                    barWidth: 14,
                    itemStyle: { borderRadius: 7 },
                    label: { show: true, position: 'right', color: corTema('#7E7075') }
                }]
            });
            return r;
        }

        // Linha: uma linha para cada coluna depois da primeira (ex.: ['Período', 'Usuárias', 'Profissionais'])
        if (grafico.tipo === 'linha') {
            const nomesSeries = (grafico.colunas || []).slice(1).map(function (nome) { return t(nome); });
            const rotulos = [];
            for (let i = 0; i < grafico.d.length; i++) {
                rotulos.push(grafico.d[i][0]);
            }

            const series = [];
            for (let k = 0; k < nomesSeries.length; k++) {
                const valores = [];
                for (let i = 0; i < grafico.d.length; i++) {
                    valores.push(grafico.d[i][k + 1]);
                }
                series.push({ name: nomesSeries[k], type: 'line', smooth: true, symbolSize: 6, data: valores });
            }

            const l = echarts.init(caixa);
            l.setOption({
                textStyle: { fontFamily: 'Nunito' },
                color: ['#D6576A', corTema('#9B1B2A')],
                animationDuration: 800,
                tooltip: {
                    trigger: 'axis',
                    backgroundColor: corTema('#fff'),
                    borderWidth: 0,
                    textStyle: { color: corTema('#2B1F22') },
                    extraCssText: 'box-shadow:0 4px 16px rgba(0,0,0,.1);border-radius:10px'
                },
                legend: { right: 0, top: 0, icon: 'circle', itemWidth: 8, textStyle: { color: corTema('#7E7075') } },
                grid: { left: 36, right: 16, top: 36, bottom: 24 },
                xAxis: { type: 'category', data: rotulos, boundaryGap: false, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: corTema('#7E7075') } },
                yAxis: { type: 'value', minInterval: 1, axisLabel: { color: corTema('#7E7075') }, splitLine: { lineStyle: { color: corTema('#F1EAEB') } } },
                series: series
            });
            return l;
        }

        // Pizza
        const itens = [];
        for (let i = 0; i < grafico.d.length; i++) {
            itens.push({ name: t(grafico.d[i][0]), value: grafico.d[i][1] });
        }

        const opcoes = {
            textStyle: { fontFamily: 'Nunito' },
            color: cores,
            animationDuration: 800,
            tooltip: {
                trigger: 'item',
                formatter: '{b}: <b>{c}</b> ({d}%)',
                backgroundColor: corTema('#fff'),
                borderWidth: 0,
                textStyle: { color: corTema('#2B1F22') },
                extraCssText: 'box-shadow:0 4px 16px rgba(0,0,0,.1);border-radius:10px'
            },
            legend: { bottom: 0, icon: 'circle', itemWidth: 8, textStyle: { color: corTema('#7E7075') } },
            series: [{
                type: 'pie',
                radius: grafico.rosa ? ['18%', '68%'] : ['50%', '72%'],
                center: ['50%', '44%'],
                roseType: grafico.rosa ? 'radius' : false,
                itemStyle: { borderRadius: 8, borderColor: corTema('#fff'), borderWidth: 3 },
                label: { show: false },
                emphasis: { scaleSize: 8 },
                data: itens
            }]
        };

        // Os gráficos "rosa" não mostram o total no meio
        if (!grafico.rosa) {
            opcoes.title = {
                text: somar(grafico.d).toLocaleString(localeAtual()),
                subtext: t('total'),
                left: 'center',
                top: '36%',
                textStyle: { fontSize: 24, fontWeight: 800, color: corTema('#2B1F22') },
                subtextStyle: { color: corTema('#7E7075') }
            };
        }

        const g = echarts.init(caixa);
        g.setOption(opcoes);
        return g;
    }

    // Desenha a página: números de cima e os gráficos
    function desenhar() {
        // Apaga os gráficos antigos
        for (let i = 0; i < charts.length; i++) {
            charts[i].dispose();
        }
        charts = [];

        const dados = dadosDoPeriodo();

        // "extra" pode ser um texto só ou um texto para cada período: { '30': '+8%', '90': '+20%' }
        let extra = config.extra;
        if (typeof extra === 'object') {
            extra = extra[seletorPeriodo.value];
        }

        // Os 3 cards de cima usam o primeiro gráfico
        document.getElementById('k-total').textContent = somar(dados[0].d).toLocaleString(localeAtual());
        document.getElementById('k-grupo').textContent = acharMaior(dados[0].d);
        document.getElementById('k-extra').textContent = extra;

        // Cria as caixas dos gráficos
        let html = '';
        for (let i = 0; i < dados.length; i++) {
            html += '<div class="rel-card' + (dados[i].cheio ? ' rel-card--cheio' : (dados[i].tipo === 'linha' ? ' rel-card--largo' : '')) + '">'
                  +   '<h3>' + dados[i].t + '</h3>'
                  +   '<p>' + dados[i].s + '</p>'
                  +   '<div class="rel-grafico" id="rch' + i + '"></div>'
                  + '</div>';
        }
        document.getElementById('rel-c').innerHTML = html;

        // Desenha cada gráfico dentro da sua caixa
        for (let i = 0; i < dados.length; i++) {
            charts.push(criarGrafico(document.getElementById('rch' + i), dados[i]));
        }

        if (window.lucide) {
            lucide.createIcons();
        }
    }

    // Gera o PDF com os números e os gráficos
    function baixarPdf() {
        if (!window.jspdf) {
            mostrarAviso('Gerador de PDF indisponível. Verifique a conexão.');
            return;
        }

        const doc = new window.jspdf.jsPDF();
        const periodo = seletorPeriodo.options[seletorPeriodo.selectedIndex].text;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor(155, 27, 42);
        doc.text('Vênus', 14, 18);

        doc.setFontSize(13);
        doc.setTextColor(43, 31, 34);
        doc.text(t(config.titulo), 14, 27);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(126, 112, 117);
        doc.text(periodo + ' · ' + t('Gerado em') + ' ' + new Date().toLocaleString(localeAtual()), 14, 33);

        // Tabela com os 3 números
        doc.autoTable({
            startY: 38,
            head: [[t('Indicador'), t('Valor')]],
            body: [
                [t(config.rotulos[0]), document.getElementById('k-total').textContent],
                [t(config.rotulos[1]), document.getElementById('k-grupo').textContent],
                [t(config.rotulos[2]), document.getElementById('k-extra').textContent]
            ],
            styles: { font: 'helvetica', fontSize: 9, cellPadding: 3, textColor: [43, 31, 34] },
            headStyles: { fillColor: [155, 27, 42], textColor: 255 },
            alternateRowStyles: { fillColor: [253, 246, 247] },
            margin: { left: 14, right: 14 }
        });

        // Os gráficos, um embaixo do outro
        let y = doc.lastAutoTable.finalY + 10;
        for (let i = 0; i < charts.length; i++) {
            const largura = 120;
            const altura = largura * charts[i].getHeight() / charts[i].getWidth();

            // Não coube na página: começa outra
            if (y + altura + 14 > 282) {
                doc.addPage();
                y = 20;
            }

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            doc.setTextColor(155, 27, 42);
            doc.text(t(graficos[i].t), 14, y);

            const imagem = charts[i].getDataURL({ pixelRatio: 2, backgroundColor: corTema('#fff') });
            doc.addImage(imagem, 'PNG', 14, y + 3, largura, altura);
            y = y + altura + 14;
        }

        doc.save(config.arquivo + '-' + new Date().toISOString().slice(0, 10) + '.pdf');
        mostrarAviso('PDF gerado com sucesso.');
    }

    // ---------- Planilha (arquivo .csv: abre no Excel, Google Planilhas e LibreOffice) ----------

    // Protege textos que o Excel poderia entender como fórmula (começam com =, @, + ou -).
    // Números e valores como "+8,2%" ou "-3" não são alterados.
    function protegerFormula(texto) {
        const perigoso = /^[=@\t\r]/.test(texto) || /^[+-](?![\d.,]+\s*%?$)/.test(texto);
        return perigoso ? "'" + texto : texto;
    }

    // Transforma um valor em uma célula: coloca aspas se tiver ; " ou quebra de linha
    function celula(valor) {
        let texto = (valor === undefined || valor === null) ? '' : String(valor);
        if (typeof valor === 'string') {
            texto = protegerFormula(texto);
        }
        if (/[;"\r\n]/.test(texto)) {
            texto = '"' + texto.replace(/"/g, '""') + '"';
        }
        return texto;
    }

    // Junta uma lista de valores em uma linha da planilha (separador ";", o padrão do Excel em português)
    function linhaPlanilha(valores) {
        const celulas = [];
        for (let i = 0; i < valores.length; i++) {
            celulas.push(celula(valores[i]));
        }
        return celulas.join(';');
    }

    // Gera a planilha com os números e as tabelas de cada gráfico (do período escolhido)
    function baixarPlanilha() {
        const dados = dadosDoPeriodo();
        const periodo = seletorPeriodo.options[seletorPeriodo.selectedIndex].text;
        const linhas = [];

        // Cabeçalho
        linhas.push(linhaPlanilha([t(config.titulo)]));
        linhas.push(linhaPlanilha([periodo + ' · ' + t('Gerado em') + ' ' + new Date().toLocaleString(localeAtual())]));
        linhas.push('');

        // Os 3 números de cima
        linhas.push(linhaPlanilha([t('Indicador'), t('Valor')]));
        linhas.push(linhaPlanilha([t(config.rotulos[0]), document.getElementById('k-total').textContent]));
        linhas.push(linhaPlanilha([t(config.rotulos[1]), document.getElementById('k-grupo').textContent]));
        linhas.push(linhaPlanilha([t(config.rotulos[2]), document.getElementById('k-extra').textContent]));

        // Uma tabela para cada gráfico
        for (let i = 0; i < dados.length; i++) {
            const itens = dados[i].d;
            const temAlcance = itens.length > 0 && itens[0].length > 2;

            // Nomes das colunas: a página pode definir "colunas: ['Canal', 'Chamados']" no gráfico
            let colunas = dados[i].colunas;
            if (!colunas) {
                if (dados[i].tipo === 'ranking') {
                    colunas = temAlcance ? [dados[i].t, 'Conteúdos publicados', 'Alcance'] : [dados[i].t, 'Conteúdos publicados'];
                } else {
                    colunas = [dados[i].t, 'Quantidade'];
                }
            }

            linhas.push('');
            linhas.push(linhaPlanilha([t(dados[i].t)]));
            linhas.push(linhaPlanilha(colunas.map(function (coluna) { return t(coluna); })));
            for (let j = 0; j < itens.length; j++) {
                linhas.push(linhaPlanilha([t(itens[j][0])].concat(itens[j].slice(1))));
            }
        }

        // O "\uFEFF" no começo faz o Excel entender os acentos (UTF-8)
        const conteudo = '\uFEFF' + linhas.join('\r\n');
        const arquivo = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' });
        const endereco = URL.createObjectURL(arquivo);

        const link = document.createElement('a');
        link.href = endereco;
        link.download = config.arquivo + '-' + new Date().toISOString().slice(0, 10) + '.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () {
            URL.revokeObjectURL(endereco);
        }, 1000);

        mostrarAviso('Planilha gerada com sucesso.');
    }

    // Botão "Baixar PDF"
    document.getElementById('btn-pdf').addEventListener('click', baixarPdf);

    // Botão "Exportar planilha" (opcional: só funciona nas páginas que têm o botão)
    const botaoPlanilha = document.getElementById('btn-planilha');
    if (botaoPlanilha) {
        botaoPlanilha.addEventListener('click', baixarPlanilha);
    }

    // Trocou o período: desenha de novo
    seletorPeriodo.addEventListener('change', desenhar);

    // Ajusta os gráficos quando a janela muda de tamanho
    window.addEventListener('resize', function () {
        for (let i = 0; i < charts.length; i++) {
            charts[i].resize();
        }
    });

    desenhar();
}

// Roda quando a página termina de carregar.
// Se der erro, aparece no Console (F12) e não atrapalha outros arquivos.
document.addEventListener('DOMContentLoaded', function () {
    try {
        paginaRelatorio();
    } catch (erro) {
        console.error('Erro na página "Relatório":', erro);
    }
});