/* =========================================================
   Destaque sazonal
   - Aviso da lista (mensagem que veio do servidor).
   - Formulário "Criar / Editar destaque" (4 etapas), enviado por fetch.
   ========================================================= */
(function () {
    'use strict';

    const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    const icones = () => { if (window.lucide) window.lucide.createIcons(); };

    let temporizador;
    function toast(mensagem) {
        const caixa = document.getElementById('dst-toast');
        if (!caixa) return;
        caixa.querySelector('span').textContent = mensagem;
        caixa.classList.add('is-show');
        clearTimeout(temporizador);
        temporizador = setTimeout(() => caixa.classList.remove('is-show'), 3500);
    }

    /* =====================================================
       LISTA: só mostra o aviso que veio do servidor
       ===================================================== */
    function iniciarLista() {
        const caixa = document.getElementById('dst-toast');
        if (caixa && caixa.dataset.mensagem) toast(caixa.dataset.mensagem);
    }

    /* =====================================================
       CRIAR DESTAQUE
       ===================================================== */
    function iniciarCriar() {
        const form = document.getElementById('form-destaque');
        const passos = [...document.querySelectorAll('#dst-passos .dst-passo')];
        const etapas = [...document.querySelectorAll('.dst-etapa')];

        const OBRIGATORIOS = {
            1: ['titulo', 'objetivo', 'publico', 'faixa', 'categoria', 'duracao'],
            2: ['mensagem', 'texto', 'cta', 'fontes'],
            3: ['principal'],
        };

        const CFG = window.DESTAQUE || { modo: 'criar' };
        const editando = CFG.modo === 'editar';

        const dados = {};
        let etapa = 1;
        let tags = [];
        let peca = null;          // { nome, tamanho, url, arquivo } (arquivo só quando é novo)
        let complementares = [];  // [{ nome, tamanho, id }] (já salvos) ou [{ nome, tamanho, arquivo }] (novos)
        let removidos = [];       // ids dos materiais já salvos que a pessoa tirou

        const tamanho = (b) => (b > 1048576
            ? (b / 1048576).toFixed(1) + ' MB'
            : Math.max(1, Math.round(b / 1024)) + ' KB');

        // ---------- Etapas ----------
        function mostrarEtapa(n) {
            etapa = n;

            etapas.forEach((e) => e.classList.toggle('is-on', +e.dataset.etapa === n));
            passos.forEach((p) => {
                const k = +p.dataset.passo;
                p.classList.toggle('is-on', k === n);
                p.classList.toggle('is-done', k < n);
            });

            if (n === 4) desenharResumo();

            window.scrollTo({ top: 0, behavior: 'smooth' });
            const titulo = document.querySelector(`.dst-etapa[data-etapa="${n}"] .dst-etapa-titulo`);
            if (titulo) titulo.focus({ preventScroll: true });
            icones();
        }

        function campoDe(chave) {
            return form.querySelector(`[data-campo="${chave}"]`);
        }

        function validar(n) {
            let primeiro = null;

            (OBRIGATORIOS[n] || []).forEach((chave) => {
                const campo = campoDe(chave);
                const vazio = chave === 'principal' ? !peca : !(dados[chave] || '').trim();
                campo.classList.toggle('is-erro', vazio);
                if (vazio && !primeiro) primeiro = campo;
            });

            if (primeiro) {
                const el = primeiro.querySelector('[data-k]');
                if (el) el.focus();
                else primeiro.scrollIntoView({ behavior: 'smooth', block: 'center' });
                toast('Preencha os campos destacados.');
                return false;
            }
            return true;
        }

        form.addEventListener('click', (e) => {
            if (e.target.closest('[data-proximo]')) {
                if (validar(etapa)) mostrarEtapa(etapa + 1);
            } else if (e.target.closest('[data-voltar]')) {
                mostrarEtapa(etapa - 1);
            } else if (e.target.closest('[data-editar]')) {
                mostrarEtapa(1);
            }
        });

        // Clicar numa etapa já concluída volta para ela
        passos.forEach((p) => p.addEventListener('click', () => {
            if (+p.dataset.passo < etapa) mostrarEtapa(+p.dataset.passo);
        }));

        // ---------- Campos + prévia ----------
        function texto(id, valor, padrao) {
            const el = document.getElementById(id);
            el.textContent = valor || padrao;
            el.classList.toggle('dst-vazio', !valor);
        }

        function previa() {
            texto('pv-titulo', dados.titulo, 'Título do destaque');
            texto('pv-mensagem', dados.mensagem, 'Mensagem principal');
            texto('pv-texto', dados.texto, 'O texto de apresentação aparece aqui conforme você digita.');
            document.getElementById('pv-publico').textContent = dados.publico || 'Público';
            document.getElementById('pv-faixa').textContent = dados.faixa || 'Faixa etária';
            document.getElementById('pv-duracao').textContent = dados.duracao || 'Duração';
            document.getElementById('pv-categoria').textContent = dados.categoria
                ? dados.categoria.replace(/ \(.*\)/, '') : 'Categoria';
            document.getElementById('pv-cta').textContent = dados.cta || 'Chamada para ação';
            document.getElementById('pv-fontes').textContent = dados.fontes ? 'Fontes: ' + dados.fontes : '';
            document.getElementById('pv-tags').innerHTML = tags
                .map((t) => `<span class="dst-chip">#${esc(t)}</span>`).join('');

            const imagem = document.getElementById('pv-imagem');
            imagem.style.backgroundImage = peca && peca.url ? `url("${peca.url}")` : '';
            imagem.classList.toggle('tem-imagem', !!(peca && peca.url));
        }

        function aoDigitar(e) {
            const chave = e.target.dataset.k;
            if (!chave) return;

            // Nos selects, mostramos o texto da opção (o valor enviado é o id/número)
            dados[chave] = e.target.tagName === 'SELECT'
                ? (e.target.value ? e.target.selectedOptions[0].textContent.trim() : '')
                : e.target.value;

            const campo = e.target.closest('.dst-campo');
            const contador = campo.querySelector('.dst-contador');
            if (contador) contador.textContent = `${e.target.value.length}/${e.target.maxLength}`;
            if (e.target.value.trim()) campo.classList.remove('is-erro');

            previa();
        }
        form.addEventListener('input', aoDigitar);
        form.addEventListener('change', aoDigitar);

        // ---------- Tags ----------
        const caixaTags = document.getElementById('dst-tags');
        const entradaTag = document.getElementById('d-tag-entrada');
        const dicaTags = document.getElementById('dst-tags-dica');
        const DICA = 'Até 8 tags. Use Enter ou vírgula para adicionar.';

        function desenharTags() {
            caixaTags.querySelectorAll('.dst-tag').forEach((t) => t.remove());
            tags.forEach((t, i) => {
                const span = document.createElement('span');
                span.className = 'dst-tag';
                span.innerHTML = `${esc(t)}<button type="button" data-remover-tag="${i}" aria-label="Remover ${esc(t)}"><i data-lucide="x"></i></button>`;
                entradaTag.before(span);
            });
            icones();
            previa();
        }

        function avisoTag(msg, erro) {
            dicaTags.textContent = msg;
            dicaTags.classList.toggle('is-erro', !!erro);
        }

        function adicionarTag() {
            const valor = entradaTag.value.replace(/,/g, '').replace(/^#+/, '').trim();
            if (!valor) return;

            if (tags.some((t) => t.toLowerCase() === valor.toLowerCase())) {
                avisoTag('Essa tag já foi adicionada.', true);
                entradaTag.value = '';
                return;
            }
            if (tags.length >= 8) {
                avisoTag('Limite de 8 tags atingido.', true);
                return;
            }

            tags.push(valor);
            entradaTag.value = '';
            avisoTag(DICA, false);
            desenharTags();
        }

        entradaTag.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                adicionarTag();
            } else if (e.key === 'Backspace' && !entradaTag.value && tags.length) {
                tags.pop();
                avisoTag(DICA, false);
                desenharTags();
            }
        });
        entradaTag.addEventListener('blur', adicionarTag);

        caixaTags.addEventListener('click', (e) => {
            const botao = e.target.closest('[data-remover-tag]');
            if (botao) {
                tags.splice(+botao.dataset.removerTag, 1);
                avisoTag(DICA, false);
                desenharTags();
            }
            entradaTag.focus();
        });

        // ---------- Materiais ----------
        const arquivoPeca = document.getElementById('arquivo-peca');
        const arquivoComp = document.getElementById('arquivo-comp');
        const pecaVazio = document.getElementById('peca-vazio');
        const pecaArquivo = document.getElementById('peca-arquivo');
        const pecaMiniatura = document.getElementById('peca-miniatura');
        const listaComp = document.getElementById('dst-complementares');

        function desenharPeca() {
            pecaVazio.hidden = !!peca;
            pecaArquivo.hidden = !peca;

            if (peca) {
                document.getElementById('peca-nome').textContent = peca.nome;
                document.getElementById('peca-tamanho').textContent = tamanho(peca.tamanho);
                pecaMiniatura.style.backgroundImage = `url("${peca.url}")`;
                pecaMiniatura.querySelector('svg, i') && (pecaMiniatura.querySelector('svg, i').style.display = 'none');
            }
            previa();
        }

        function desenharComplementares() {
            const icone = (n) => (/\.(png|jpe?g|gif|webp)$/i.test(n) ? 'file-image'
                : /\.(mp3|wav|ogg)$/i.test(n) ? 'file-audio' : 'file-text');

            listaComp.innerHTML = complementares.map((c, i) => `
                <div class="dst-arquivo">
                    <div class="dst-icone"><i data-lucide="${icone(c.nome)}"></i></div>
                    <div class="dst-arquivo-info">
                        <b>${esc(c.nome)}</b>
                        <div class="dst-mute">${tamanho(c.tamanho)}</div>
                    </div>
                    <button type="button" class="dst-icone-btn" data-remover-comp="${i}" aria-label="Remover ${esc(c.nome)}">
                        <i data-lucide="x"></i>
                    </button>
                </div>
            `).join('');
            icones();
        }

        document.querySelectorAll('[data-escolher-peca]').forEach((b) => b.addEventListener('click', () => arquivoPeca.click()));
        document.getElementById('dst-add-comp').addEventListener('click', () => arquivoComp.click());

        arquivoPeca.addEventListener('change', () => {
            const f = arquivoPeca.files[0];
            arquivoPeca.value = '';
            if (!f) return;

            if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
                toast('Formato inválido. Utilize JPG, PNG ou WEBP.');
                return;
            }
            if (f.size > 5 * 1024 * 1024) {
                toast('A imagem deve ter no máximo 5 MB.');
                return;
            }

            if (peca && peca.arquivo) URL.revokeObjectURL(peca.url);
            peca = { nome: f.name, tamanho: f.size, url: URL.createObjectURL(f), arquivo: f };
            campoDe('principal').classList.remove('is-erro');
            desenharPeca();
        });

        document.getElementById('peca-remover').addEventListener('click', () => {
            if (peca && peca.arquivo) URL.revokeObjectURL(peca.url);
            peca = null;
            pecaMiniatura.style.backgroundImage = '';
            const ic = pecaMiniatura.querySelector('svg, i');
            if (ic) ic.style.display = '';
            desenharPeca();
        });

        arquivoComp.addEventListener('change', () => {
            [...arquivoComp.files].forEach((f) => complementares.push({ nome: f.name, tamanho: f.size, arquivo: f }));
            arquivoComp.value = '';
            desenharComplementares();
        });

        listaComp.addEventListener('click', (e) => {
            const b = e.target.closest('[data-remover-comp]');
            if (!b) return;
            const [tirado] = complementares.splice(+b.dataset.removerComp, 1);
            if (tirado && tirado.id) removidos.push(tirado.id);
            desenharComplementares();
        });

        // ---------- Resumo (etapa 4) ----------
        function desenharResumo() {
            const secao = (titulo, linhas) => `
                <div class="dst-secao">
                    <h3>${titulo}</h3>
                    <dl class="dst-resumo">
                        ${linhas.map(([rotulo, valor]) => `<dt>${rotulo}</dt><dd>${esc(valor || '—')}</dd>`).join('')}
                    </dl>
                </div>`;

            document.getElementById('dst-resumo').innerHTML =
                secao('Informações básicas', [
                    ['Título', dados.titulo], ['Objetivo', dados.objetivo], ['Público-alvo', dados.publico],
                    ['Faixa etária', dados.faixa], ['Categoria', dados.categoria], ['Duração', dados.duracao],
                    ['Tags', tags.join(', ')],
                ]) +
                secao('Conteúdo do destaque', [
                    ['Mensagem', dados.mensagem], ['Texto', dados.texto], ['CTA', dados.cta], ['Fontes', dados.fontes],
                ]) +
                secao('Materiais e divulgação', [
                    ['Principal', peca && peca.nome], ['Outros', complementares.map((c) => c.nome).join(', ')],
                ]);
        }

        // ---------- Publicar / salvar ----------
        const modal = document.getElementById('modal-publicar');
        const botaoPublicar = document.getElementById('dst-publicar');
        const botaoConfirmar = document.querySelector('[data-confirmar-publicacao]');
        let enviando = false;

        botaoPublicar.addEventListener('click', () => modal.classList.add('is-open'));
        document.querySelector('[data-cancelar-publicacao]').addEventListener('click', () => modal.classList.remove('is-open'));
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('is-open'); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal.classList.remove('is-open'); });

        function montarEnvio() {
            const fd = new FormData(form); // campos com name + _token
            fd.append('tags', JSON.stringify(tags));

            if (peca && peca.arquivo) fd.append('peca', peca.arquivo);
            complementares.filter((c) => c.arquivo).forEach((c) => fd.append('complementares[]', c.arquivo));
            removidos.forEach((id) => fd.append('remover_comp[]', id));

            if (editando) fd.append('_method', 'PUT');
            return fd;
        }

        botaoConfirmar.addEventListener('click', async () => {
            if (enviando) return;
            enviando = true;
            modal.classList.remove('is-open');
            botaoPublicar.disabled = true;

            try {
                const resposta = await fetch(CFG.url, {
                    method: 'POST',
                    headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                    body: montarEnvio(),
                });

                if (resposta.ok) {
                    const json = await resposta.json();
                    window.location.href = json.redirect || CFG.lista;
                    return;
                }

                let mensagem = 'Não foi possível salvar o destaque. Tente de novo.';
                if (resposta.status === 422) {
                    const json = await resposta.json();
                    mensagem = Object.values(json.errors || {})[0]?.[0] || mensagem;
                } else if (resposta.status === 419) {
                    mensagem = 'A sessão expirou. Recarregue a página e tente de novo.';
                } else {
                    // Com APP_DEBUG ligado o servidor diz o que deu errado
                    try {
                        const json = await resposta.json();
                        if (json.message && json.message !== 'Server Error') {
                            mensagem = 'Erro do servidor: ' + json.message.slice(0, 160);
                        }
                    } catch (e) { /* resposta sem JSON */ }
                }
                toast(mensagem);
            } catch (e) {
                toast('Sem conexão com o servidor. Tente de novo.');
            }

            enviando = false;
            botaoPublicar.disabled = false;
        });

        // ---------- Edição: preenche o formulário com o que já foi salvo ----------
        function preencher(chave, valor) {
            const el = form.querySelector(`[data-k="${chave}"]`);
            if (!el) return;
            el.value = valor ?? '';
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        }

        if (editando) {
            Object.entries(CFG.dados || {}).forEach(([chave, valor]) => preencher(chave, valor));

            tags = [...(CFG.tags || [])];
            desenharTags();

            if (CFG.peca) {
                peca = { nome: CFG.peca.nome, tamanho: CFG.peca.tamanho, url: CFG.peca.url };
                desenharPeca();
            }

            complementares = (CFG.complementares || []).map((c) => ({ id: c.id, nome: c.nome, tamanho: c.tamanho }));
            desenharComplementares();
        }

        previa();
        icones();
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('dst-lista')) iniciarLista();
        if (document.getElementById('form-destaque')) iniciarCriar();
    });
})();
