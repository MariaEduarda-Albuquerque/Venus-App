/* =========================================================
   Todos os conteúdos (só visualização)
   - Filtra os cards por status, categoria e pesquisa.
   - Clicar em um card abre os detalhes em um painel de leitura.
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
    const grade = document.getElementById('pub-grade');
    if (!grade) return;

    const cards = Array.from(grade.querySelectorAll('.lst-pub-card'));
    const vazio = document.getElementById('pub-vazio');
    const abas = document.querySelectorAll('#pub-status [data-status]');
    const selectCategoria = document.getElementById('pub-categoria');
    const busca = document.getElementById('pub-busca');

    let status = 'todos';

    // ---------- Filtros ----------
    function filtrar() {
        const categoria = selectCategoria.value;
        const termo = busca.value.trim().toLowerCase();
        let visiveis = 0;

        cards.forEach((card) => {
            const mostrar =
                (status === 'todos' || card.dataset.status === status) &&
                (!categoria || card.dataset.categoria === categoria) &&
                (!termo || card.dataset.busca.includes(termo));

            card.hidden = !mostrar;
            if (mostrar) visiveis++;
        });

        vazio.hidden = visiveis > 0;
    }

    abas.forEach((aba) => {
        aba.addEventListener('click', () => {
            status = aba.dataset.status;
            abas.forEach((a) => {
                const ativa = a === aba;
                a.classList.toggle('is-active', ativa);
                a.setAttribute('aria-pressed', ativa ? 'true' : 'false');
            });
            filtrar();
        });
    });

    selectCategoria.addEventListener('change', filtrar);
    busca.addEventListener('input', filtrar);

    // ---------- Painel de detalhes (somente leitura) ----------
    const painel = document.getElementById('pub-painel');
    const capa = document.getElementById('pub-capa');
    const selo = document.getElementById('pub-status-detalhe');
    const titulo = document.getElementById('pub-titulo');
    const meta = document.getElementById('pub-meta');
    const texto = document.getElementById('pub-texto');
    const fontesCaixa = document.getElementById('pub-fontes-caixa');
    const fontes = document.getElementById('pub-fontes');

    const botaoEditar = document.getElementById('pub-editar');
    const botaoExcluir = document.getElementById('pub-excluir');
    const formExcluir = document.getElementById('pub-form-excluir');
    const modalExcluir = document.getElementById('pub-modal-excluir');
    const cancelarExcluir = document.getElementById('pub-excluir-cancelar');
    const confirmarExcluir = document.getElementById('pub-excluir-confirmar');
    const urlExcluir = (id) => `${window.location.pathname.replace(/\/$/, '')}/${id}`;

    let ultimoCard = null;

    function fecharModalExcluir() {
        modalExcluir.classList.remove('is-open');
        confirmarExcluir.disabled = false;
    }

    function abrir(card) {
        const d = card.dataset;
        ultimoCard = card;

        if (d.capa) {
            capa.style.backgroundImage = `url("${d.capa}")`;
            capa.hidden = false;
        } else {
            capa.hidden = true;
        }

        selo.className = 'lst-status ' + (d.classe || '');
        selo.textContent = d.rotulo;

        titulo.textContent = d.titulo;

        const partes = [d.formato, d.categoriaNome, 'por ' + d.autor];
        if (d.data) partes.push(d.data);
        if (d.leitura) partes.push(d.leitura + ' min de leitura');
        meta.textContent = partes.join(' · ');

        texto.textContent = d.texto || 'Este conteúdo ainda não tem texto.';

        fontes.textContent = d.fontes;
        fontesCaixa.hidden = !d.fontes;

        // Só conteúdos reais (com id) podem ser excluídos; os de exemplo não
        fecharModalExcluir();
        botaoExcluir.hidden = !d.id;

        // Só conteúdos criados pelo admin têm link de edição
        botaoEditar.hidden = !d.editar;
        botaoEditar.href = d.editar || '#';
        formExcluir.action = d.id ? urlExcluir(d.id) : '';

        painel.classList.add('is-open');
        painel.querySelector('.lst-painel-caixa').scrollTop = 0;
    }

    function fechar() {
        painel.classList.remove('is-open');
        if (ultimoCard) ultimoCard.focus();
    }

    grade.addEventListener('click', (e) => {
        const card = e.target.closest('.lst-pub-card');
        if (card) abrir(card);
    });

    // Exclusão: abre o pop-up de confirmação; só apaga se confirmar
    botaoExcluir.addEventListener('click', () => {
        modalExcluir.classList.add('is-open');
        cancelarExcluir.focus();
    });

    cancelarExcluir.addEventListener('click', fecharModalExcluir);

    modalExcluir.addEventListener('click', (e) => {
        if (e.target === modalExcluir) fecharModalExcluir();
    });

    confirmarExcluir.addEventListener('click', () => {
        confirmarExcluir.disabled = true;
        formExcluir.submit();
    });

    painel.addEventListener('click', (e) => {
        if (e.target.closest('[data-fechar]')) fechar();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;

        // Esc fecha primeiro o pop-up de exclusão; só depois o painel
        if (modalExcluir.classList.contains('is-open')) {
            fecharModalExcluir();
        } else if (painel.classList.contains('is-open')) {
            fechar();
        }
    });
});
