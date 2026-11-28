# Integração Profissional ⇄ Admin

Os dois projetos usam **o mesmo banco (`dbvenus`)** e precisam compartilhar a pasta de arquivos enviados.

## 1. Configuração (uma vez)

**Mesmo banco nos dois `.env`:** `DB_DATABASE=dbvenus`, mesmo usuário/senha.

**Mesma pasta de arquivos.** Fotos, comprovantes, capas e anexos são gravados pelo site do profissional em `storage/app/public`. Para o admin enxergar, no `.env` do **admin**:

```
VENUS_STORAGE_PUBLIC=C:/xampp/htdocs/ProfissionalSaude/storage/app/public
VENUS_PROFISSIONAL_PORTA=8000
VENUS_REENVIO_DIAS=7
```

(ajuste o caminho; o `.env` do profissional não precisa definir nada). O admin passa a entregar os arquivos pela rota protegida `/painel/arquivos/...`, então **não precisa de `storage:link`**. Se já havia capas/destaques no `storage` do admin, copie `destaques/` e `capas-conteudos/` para a pasta do profissional.

**E-mail do admin:** o admin envia os e-mails de aprovado / recusado / reenvio de documentos. Preencha `MAIL_*` no `.env` **do admin**.

Se o `config/venus.php` do admin já existir, apenas confira as 4 chaves (`profissional_url`, `profissional_porta`, `reenvio_dias`, `storage_publico`).

## 2. Banco

Rode `php artisan migrate` nos dois projetos, **em qualquer ordem**: as migrations de tabelas compartilhadas (`tbprofissionalsaude`, `tbconteudo`, `tbtipocategoria`, `tbtipoconteudo`, `tbusuario`, `tbChamadoSuporte`, `tbReenvioDocumentos`) agora verificam se a tabela/coluna já existe.

## 3. Como as telas conversam

| Profissional faz | Admin vê / faz | Volta para o profissional |
|---|---|---|
| Cadastra-se (status **Em análise**, documentos enviados) | **Cadastros**: confere documentos, aprova, reprova ou pede reenvio | Login libera só com **Aprovado** |
| — | **Aprovar** → `Aprovado` + e-mail | Consegue entrar (e-mail/senha ou Google) |
| — | **Reprovar** → `Pendência` + conta `Suspensa` + motivo por e-mail | Login mostra "cadastro recusado" |
| — | **Pedir reenvio** → `Pendência` + link por e-mail (`/user.reenviar-documentos/{chave}`) | Abre o link, envia só o pedido, volta para **Em análise** (link de uso único) |
| Envia conteúdo para revisão (`em_revisao`) | **Aprovação de conteúdo**: publica ou recusa com motivo | **Feedback**: vê aprovados/recusados e o motivo; "Corrigir e reenviar" volta para revisão |
| **Suporte → Fale com a equipe**: abre chamado (assunto, descrição, anexo) | **Suporte**: chamado aparece como *Aberto*; **Responder** (texto + até 5 anexos JPG/PNG/PDF) grava, vira *Em atendimento* e avisa por e-mail; "Marcar como resolvido" grava no banco | **Suporte → Meus chamados**: vê o status e a conversa |

No chamado, a conversa vai e volta: a equipe responde pelo admin e o profissional responde em **Suporte → Meus chamados** (texto + até 5 anexos). Quando o profissional responde, o chamado volta para *Aberto* (aparece com a bolinha em **Suporte** no admin, mesmo que estivesse resolvido); quando a equipe responde, vira *Em atendimento*.

Tabela: `tbRespostaChamado` (coluna `autorResposta` = Admin ou Profissional). Criada pelo `migrate` de qualquer um dos dois projetos.
