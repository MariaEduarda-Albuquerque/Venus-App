@extends('layouts.app')

@section('titulo', ($destaque ? 'Editar' : 'Criar') . ' destaque - Vênus')

@push('css')
    <link rel="stylesheet" href="{{ asset('css/destaque.css') }}">
@endpush

@section('content')
<div class="dst-page" id="dst-criar-pagina">

    {{-- Cabeçalho --}}
    <div class="dst-topo">
        <div class="dst-topo-texto">
            <h1>{{ $destaque ? 'Editar destaque' : 'Criar destaque' }}</h1>
            <p class="dst-mute">{{ $destaque ? 'Altere o que precisar e salve. As mudanças valem na hora.' : 'Monte uma ação sazonal em 4 etapas e publique para as usuárias.' }}</p>
        </div>
    </div>

    {{-- Barra de etapas (o destaques.js marca a etapa atual) --}}
    <div class="dst-passos" id="dst-passos">
        @foreach (['Informações básicas', 'Conteúdo do destaque', 'Materiais e divulgação', 'Revisão e publicação'] as $i => $nome)
            <div class="dst-passo {{ $i === 0 ? 'is-on' : '' }}" data-passo="{{ $i + 1 }}">
                <span class="dst-passo-num">
                    <span class="dst-numero">{{ $i + 1 }}</span>
                    <i data-lucide="check"></i>
                </span>
                {{ $nome }}
            </div>
        @endforeach
    </div>

    <form class="dst-trabalho" id="form-destaque" novalidate onsubmit="return false">
        @csrf

        {{-- ================= Coluna esquerda: etapas ================= --}}
        <div class="dst-card">

            {{-- Etapa 1 --}}
            <div class="dst-etapa is-on" data-etapa="1">
                <h3 class="dst-etapa-titulo" tabindex="-1">Informações básicas</h3>

                <div class="dst-campo" data-campo="titulo">
                    <label for="d-titulo">Título do destaque <em>*</em></label>
                    <div class="dst-entrada">
                        <input id="d-titulo" name="titulo" data-k="titulo" maxlength="80" placeholder="Ex.: Maio Vermelho — cuide da sua saúde">
                        <span class="dst-contador">0/80</span>
                    </div>
                    <span class="dst-erro">Informe o título do destaque.</span>
                </div>

                <div class="dst-campo" data-campo="objetivo">
                    <label for="d-objetivo">Objetivo do destaque <em>*</em></label>
                    <div class="dst-entrada">
                        <textarea id="d-objetivo" name="objetivo" data-k="objetivo" maxlength="250" placeholder="O que este destaque quer alcançar?"></textarea>
                        <span class="dst-contador">0/250</span>
                    </div>
                    <span class="dst-erro">Descreva o objetivo.</span>
                </div>

                <div class="dst-duas">
                    <div class="dst-campo" data-campo="publico">
                        <label for="d-publico">Público-alvo <em>*</em></label>
                        <select id="d-publico" name="publico" data-k="publico">
                            <option value="">Selecione</option>
                            <option>Adolescentes e jovens</option>
                            <option>Mulheres adultas</option>
                            <option>Gestantes</option>
                            <option>Todas as usuárias</option>
                        </select>
                        <span class="dst-erro">Selecione o público.</span>
                    </div>

                    <div class="dst-campo" data-campo="faixa">
                        <label for="d-faixa">Faixa etária <em>*</em></label>
                        <select id="d-faixa" name="faixa" data-k="faixa">
                            <option value="">Selecione</option>
                            <option>14 a 25 anos</option>
                            <option>26 a 40 anos</option>
                            <option>41 a 60 anos</option>
                            <option>Todas as idades</option>
                        </select>
                        <span class="dst-erro">Selecione a faixa etária.</span>
                    </div>

                    <div class="dst-campo" data-campo="categoria">
                        <label for="d-categoria">Categoria <em>*</em></label>
                        <select id="d-categoria" name="categoria" data-k="categoria">
                            <option value="">Selecione</option>
                            @foreach ($categorias as $categoria)
                                <option value="{{ $categoria->codTipoCategoria }}">{{ $categoria->nomeTipoCategoria }}</option>
                            @endforeach
                        </select>
                        <span class="dst-erro">Selecione a categoria.</span>
                    </div>

                    <div class="dst-campo" data-campo="duracao">
                        <label for="d-duracao">Duração <em>*</em></label>
                        <select id="d-duracao" name="duracao" data-k="duracao">
                            <option value="">Selecione</option>
                            <option value="7">7 dias</option>
                            <option value="15">15 dias</option>
                            <option value="30">30 dias</option>
                            <option value="90">90 dias</option>
                        </select>
                        <span class="dst-erro">Selecione a duração.</span>
                    </div>
                </div>

                <div class="dst-campo">
                    <label for="d-tag-entrada">Tags <span class="dst-mute">(opcional)</span></label>
                    <div class="dst-tags" id="dst-tags">
                        <input id="d-tag-entrada" placeholder="Digite e pressione Enter" autocomplete="off">
                    </div>
                    <div class="dst-dica" id="dst-tags-dica">Até 8 tags. Use Enter ou vírgula para adicionar.</div>
                </div>

                <div class="dst-acoes">
                    <span></span>
                    <div>
                        <button type="button" class="dst-btn dst-btn--primario" data-proximo>
                            Continuar <i data-lucide="arrow-right"></i>
                        </button>
                    </div>
                </div>
            </div>

            {{-- Etapa 2 --}}
            <div class="dst-etapa" data-etapa="2">
                <h3 class="dst-etapa-titulo" tabindex="-1">Conteúdo do destaque</h3>
                <p class="dst-mute dst-etapa-sub">Defina as informações e mensagens que serão compartilhadas.</p>

                <div class="dst-campo" data-campo="mensagem">
                    <label for="d-mensagem">Mensagem principal <em>*</em></label>
                    <div class="dst-entrada">
                        <input id="d-mensagem" name="mensagem" data-k="mensagem" maxlength="80" placeholder="A frase que aparece em destaque">
                        <span class="dst-contador">0/80</span>
                    </div>
                    <span class="dst-erro">Escreva a mensagem principal.</span>
                </div>

                <div class="dst-campo" data-campo="texto">
                    <label for="d-texto">Texto de apresentação <em>*</em></label>
                    <div class="dst-entrada">
                        <textarea id="d-texto" name="texto" data-k="texto" maxlength="250" placeholder="Explique o tema em poucas linhas"></textarea>
                        <span class="dst-contador">0/250</span>
                    </div>
                    <span class="dst-erro">Escreva o texto de apresentação.</span>
                </div>

                <div class="dst-campo" data-campo="cta">
                    <label for="d-cta">Chamada para ação (CTA) <em>*</em></label>
                    <div class="dst-entrada">
                        <input id="d-cta" name="cta" data-k="cta" maxlength="30" placeholder="Ex.: Agende seu exame">
                        <span class="dst-contador">0/30</span>
                    </div>
                    <span class="dst-erro">Informe a chamada para ação.</span>
                </div>

                <div class="dst-campo" data-campo="fontes">
                    <label for="d-fontes">Fontes de referência <em>*</em></label>
                    <input id="d-fontes" name="fontes" data-k="fontes" maxlength="300" placeholder="Ex.: Ministério da Saúde, OMS">
                    <span class="dst-erro">Cite ao menos uma fonte.</span>
                </div>

                <div class="dst-acoes">
                    <button type="button" class="dst-btn dst-btn--neutro" data-voltar>
                        <i data-lucide="arrow-left"></i> Voltar
                    </button>
                    <div>
                        <button type="button" class="dst-btn dst-btn--primario" data-proximo>
                            Continuar <i data-lucide="arrow-right"></i>
                        </button>
                    </div>
                </div>
            </div>

            {{-- Etapa 3 --}}
            <div class="dst-etapa" data-etapa="3">
                <h3 class="dst-etapa-titulo" tabindex="-1">Materiais e divulgação</h3>
                <p class="dst-mute dst-etapa-sub">Adicione os materiais que serão usados para informar e engajar o público.</p>

                <div class="dst-campo" data-campo="principal">
                    <label>Peça principal do destaque <em>*</em></label>

                    <button type="button" class="dst-soltar" id="peca-vazio" data-escolher-peca>
                        <i data-lucide="image-up"></i>
                        <b>Enviar peça principal</b>
                        <span class="dst-mute">PNG, JPG ou WEBP, clique para escolher</span>
                    </button>

                    <div class="dst-arquivo dst-arquivo--grande" id="peca-arquivo" hidden>
                        <div class="dst-miniatura" id="peca-miniatura"><i data-lucide="image"></i></div>
                        <div class="dst-arquivo-info">
                            <b id="peca-nome"></b>
                            <div class="dst-mute" id="peca-tamanho"></div>
                            <div class="dst-ok">Arquivo selecionado</div>
                        </div>
                        <button type="button" class="dst-btn dst-btn--neutro dst-btn--pequeno" data-escolher-peca>Substituir</button>
                        <button type="button" class="dst-icone-btn" id="peca-remover" aria-label="Remover peça principal">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>

                    <span class="dst-erro">Envie a peça principal para continuar.</span>
                </div>

                <div class="dst-campo">
                    <label>Materiais complementares <span class="dst-mute">(opcional)</span></label>
                    <div class="dst-arquivos" id="dst-complementares"></div>
                    <button type="button" class="dst-adicionar" id="dst-add-comp">
                        <i data-lucide="plus"></i> Adicionar mais materiais
                    </button>
                </div>

                <input type="file" id="arquivo-peca" accept="image/jpeg,image/png,image/webp" hidden>
                <input type="file" id="arquivo-comp" multiple hidden>

                <div class="dst-acoes">
                    <button type="button" class="dst-btn dst-btn--neutro" data-voltar>
                        <i data-lucide="arrow-left"></i> Voltar
                    </button>
                    <div>
                        <button type="button" class="dst-btn dst-btn--primario" data-proximo>
                            Continuar <i data-lucide="arrow-right"></i>
                        </button>
                    </div>
                </div>
            </div>

            {{-- Etapa 4 --}}
            <div class="dst-etapa" data-etapa="4">
                <h3 class="dst-etapa-titulo" tabindex="-1">Resumo do destaque</h3>
                <p class="dst-mute dst-etapa-sub">Confira todas as informações antes de publicar.</p>

                <div id="dst-resumo"></div>

                <div class="dst-acoes">
                    <button type="button" class="dst-btn dst-btn--neutro" data-voltar>
                        <i data-lucide="arrow-left"></i> Voltar
                    </button>
                    <div>
                        <button type="button" class="dst-btn dst-btn--primario" id="dst-publicar">
                            <i data-lucide="send"></i> {{ $destaque ? 'Salvar alterações' : 'Publicar' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {{-- ================= Coluna direita: prévia e dicas ================= --}}
        <div class="dst-lateral">

            <article class="dst-card dst-previa">
                <div class="dst-previa-topo">
                    <h3>Prévia do destaque</h3>
                    <button type="button" class="dst-btn dst-btn--neutro dst-btn--pequeno" data-editar>
                        <i data-lucide="pencil"></i> Editar
                    </button>
                </div>

                <div class="dst-previa-imagem" id="pv-imagem">
                    <i data-lucide="image"></i>
                    <span class="dst-chip" id="pv-categoria">Categoria</span>
                </div>

                <div class="dst-previa-corpo">
                    <h4 class="dst-previa-titulo dst-vazio" id="pv-titulo">Título do destaque</h4>
                    <p class="dst-previa-mensagem dst-vazio" id="pv-mensagem">Mensagem principal</p>
                    <p class="dst-vazio" id="pv-texto">O texto de apresentação aparece aqui conforme você digita.</p>

                    <div class="dst-previa-meta">
                        <span><i data-lucide="users"></i><b id="pv-publico">Público</b></span>
                        <span><i data-lucide="cake"></i><b id="pv-faixa">Faixa etária</b></span>
                        <span><i data-lucide="calendar-range"></i><b id="pv-duracao">Duração</b></span>
                    </div>

                    <div class="dst-previa-tags" id="pv-tags"></div>

                    <span class="dst-cta" id="pv-cta">Chamada para ação</span>

                    <div class="dst-previa-fontes dst-mute" id="pv-fontes"></div>
                </div>
            </article>

            <div class="dst-card dst-dicas">
                <h3>Dicas para seu destaque</h3>
                <p class="dst-mute">Destaques educativos ajudam a levar informação de qualidade para mulheres e jovens da nossa comunidade.</p>
                <ul>
                    <li>Use linguagem simples e acolhedora.</li>
                    <li>Baseie-se em fontes confiáveis (OMS, Ministério da Saúde).</li>
                    <li>Inclua orientações práticas de prevenção e cuidado.</li>
                    <li>Respeite a diversidade e promova a inclusão.</li>
                </ul>
            </div>
        </div>
    </form>

    {{-- Modal de confirmação de publicação --}}
    <div class="dst-modal" id="modal-publicar" role="dialog" aria-modal="true" aria-labelledby="modal-publicar-titulo">
        <div class="dst-card dst-modal-caixa">
            <div class="dst-icone dst-icone--grande"><i data-lucide="send"></i></div>
            <h3 id="modal-publicar-titulo">{{ $destaque ? 'Salvar as alterações?' : 'Publicar este destaque?' }}</h3>
            <p>{{ $destaque ? 'O destaque será atualizado e as mudanças aparecem na hora.' : 'Ele ficará visível para o público selecionado assim que for publicado.' }}</p>
            <div class="dst-modal-acoes">
                <button type="button" class="dst-btn dst-btn--neutro" data-cancelar-publicacao>Cancelar</button>
                <button type="button" class="dst-btn dst-btn--primario" data-confirmar-publicacao>{{ $destaque ? 'Confirmar alterações' : 'Confirmar publicação' }}</button>
            </div>
        </div>
    </div>

    {{-- Aviso rápido --}}
    <div class="dst-toast" id="dst-toast" role="status" aria-live="polite">
        <i data-lucide="check-circle-2"></i>
        <span></span>
    </div>

</div>
@endsection

@push('scripts')
    <script>window.DESTAQUE = @json($config);</script>
    <script src="{{ asset('js/destaques.js') }}"></script>
@endpush
