/* =========================================================
   Idioma do painel (Português, English ou Español)
   - Roda no <head>, antes da página aparecer.
   - A escolha fica guardada neste navegador (localStorage), igual ao tema.
   - Em Configurações > Aparência, o seletor "Idioma" troca o site todo:
     salva a escolha e recarrega a página já no novo idioma.
   - Os textos do site estão escritos em português. Quando o idioma é inglês
     ou espanhol, este arquivo troca cada texto pela tradução (telas, avisos,
     pop-ups, textos que o JavaScript cria depois, gráficos e PDFs).
   - Para corrigir ou acrescentar uma tradução, mexa na lista TEXTOS
     (cada linha é: [português, inglês, espanhol]).
   ========================================================= */
(function () {
    var CHAVE = 'venus-idioma';
    var CHAVE_AVISO = 'venus-idioma-aviso';
    var POSICAO = { 'pt-BR': 0, 'en': 1, 'es': 2 };
    var LOCAIS = { 'pt-BR': 'pt-BR', 'en': 'en-US', 'es': 'es-ES' };
    var raiz = document.documentElement;

    // Escolha guardada: pt-BR | en | es (o padrão é pt-BR)
    function lerEscolha() {
        try {
            var valor = localStorage.getItem(CHAVE);
            if (valor === 'pt-BR' || valor === 'en' || valor === 'es') {
                return valor;
            }
        } catch (erro) { /* navegador sem localStorage: usa o padrão */ }
        return 'pt-BR';
    }

    var atual = lerEscolha();
    var indice = POSICAO[atual];
    raiz.setAttribute('lang', atual);

    // Para outros arquivos .js saberem o idioma (datas e números nos gráficos e PDFs)
    window.idiomaAtual = function () { return atual; };
    window.localeAtual = function () { return LOCAIS[atual]; };

    /* ---------------------------------------------------------
       Lista de traduções: [português, inglês, espanhol]
       --------------------------------------------------------- */
    var TEXTOS = [
        // ----- Menu lateral e barra de cima -----
        ['Painel administrativo', 'Administrative panel', 'Panel administrativo'],
        ['Painel', 'Dashboard', 'Panel'],
        ['Relatório geral', 'General report', 'Informe general'],
        ['Gestão', 'Management', 'Gestión'],
        ['Conta', 'Account', 'Cuenta'],
        ['Contas', 'Accounts', 'Cuentas'],
        ['Aprovação de cadastros', 'Registration approval', 'Aprobación de registros'],
        ['Denúncias', 'Reports', 'Denuncias'],
        ['Mensagens denunciadas', 'Reported messages', 'Mensajes denunciados'],
        ['Mensagens denunciadas comunidade', 'Reported community messages', 'Mensajes denunciados de la comunidad'],
        ['Conteúdos', 'Content', 'Contenidos'],
        ['Todos os conteúdos', 'All content', 'Todos los contenidos'],
        ['Criar conteúdo', 'Create content', 'Crear contenido'],
        ['Aprovação de conteúdos', 'Content approval', 'Aprobación de contenidos'],
        ['Destaque sazonal', 'Seasonal highlight', 'Destacado de temporada'],
        ['Relatórios', 'Reports', 'Informes'],
        ['Usuárias', 'Users', 'Usuarias'],
        ['Profissionais', 'Professionals', 'Profesionales'],
        ['Atendimento', 'Support desk', 'Atención'],
        ['Feedbacks', 'Feedback', 'Comentarios'],
        ['Suporte', 'Support', 'Soporte'],
        ['Configurações', 'Settings', 'Configuración'],
        ['Sair', 'Log out', 'Salir'],
        ['Deseja sair da conta?', 'Do you want to log out?', '¿Quieres cerrar sesión?'],
        ['Você precisará entrar novamente para acessar o painel.', 'You will need to log in again to access the panel.', 'Tendrás que iniciar sesión de nuevo para acceder al panel.'],
        ['Menu', 'Menu', 'Menú'],
        ['Pesquisar…', 'Search…', 'Buscar…'],
        ['Pesquisar', 'Search', 'Buscar'],
        ['Notificações', 'Notifications', 'Notificaciones'],
        ['Meu perfil', 'My profile', 'Mi perfil'],

        // ----- Botões e palavras comuns -----
        ['Cancelar', 'Cancel', 'Cancelar'],
        ['Confirmar', 'Confirm', 'Confirmar'],
        ['Fechar', 'Close', 'Cerrar'],
        ['Editar', 'Edit', 'Editar'],
        ['Excluir', 'Delete', 'Eliminar'],
        ['Salvar', 'Save', 'Guardar'],
        ['Voltar', 'Back', 'Volver'],
        ['Continuar', 'Continue', 'Continuar'],
        ['Sim', 'Yes', 'Sí'],
        ['Não', 'No', 'No'],
        ['Ver', 'View', 'Ver'],
        ['Todos', 'All', 'Todos'],
        ['Todas', 'All', 'Todas'],
        ['Baixar PDF', 'Download PDF', 'Descargar PDF'],
        ['Exportar planilha', 'Export spreadsheet', 'Exportar hoja de cálculo'],
        ['Filtro', 'Filter', 'Filtro'],
        ['Status', 'Status', 'Estado'],
        ['Data', 'Date', 'Fecha'],
        ['Assunto', 'Subject', 'Asunto'],
        ['Mensagem', 'Message', 'Mensaje'],
        ['Título', 'Title', 'Título'],
        ['Nome', 'Name', 'Nombre'],
        ['E-mail', 'Email', 'Correo electrónico'],
        ['Telefone', 'Phone', 'Teléfono'],
        ['Senha', 'Password', 'Contraseña'],
        ['Categoria', 'Category', 'Categoría'],
        ['Selecione', 'Select', 'Selecciona'],
        ['Anterior', 'Previous', 'Anterior'],
        ['Próxima', 'Next', 'Siguiente'],
        ['Próximo', 'Next', 'Siguiente'],
        ['Paginação', 'Pagination', 'Paginación'],
        ['Mostrar senha', 'Show password', 'Mostrar contraseña'],
        ['Mostrar ou ocultar', 'Show or hide', 'Mostrar u ocultar'],
        ['Não informado', 'Not provided', 'No informado'],
        ['Anônimo', 'Anonymous', 'Anónimo'],
        ['Total', 'Total', 'Total'],
        ['total', 'total', 'total'],
        ['hoje', 'today', 'hoy'],
        ['agora', 'now', 'ahora'],
        ['ontem', 'yesterday', 'ayer'],
        ['Ativa', 'Active', 'Activa'],
        ['Ativo', 'Active', 'Activo'],
        ['Ativas', 'Active', 'Activas'],
        ['Suspensa', 'Suspended', 'Suspendida'],
        ['Suspenso', 'Suspended', 'Suspendido'],
        ['Suspensas', 'Suspended', 'Suspendidas'],
        ['Desativado', 'Deactivated', 'Desactivado'],
        ['Excluída', 'Deleted', 'Eliminada'],
        ['Excluídas', 'Deleted', 'Eliminadas'],
        ['Pendente', 'Pending', 'Pendiente'],
        ['Pendentes', 'Pending', 'Pendientes'],
        ['Pendência', 'Pending issue', 'Pendiente de corrección'],
        ['Pendências', 'Pending items', 'Pendientes'],
        ['Resolvida', 'Resolved', 'Resuelta'],
        ['Resolvidas', 'Resolved', 'Resueltas'],
        ['Resolvido', 'Resolved', 'Resuelto'],
        ['Resolvidos', 'Resolved', 'Resueltos'],
        ['Aberto', 'Open', 'Abierto'],
        ['Abertos', 'Open', 'Abiertos'],
        ['Aberta', 'Open', 'Abierta'],
        ['Arquivada', 'Archived', 'Archivada'],
        ['Respondido', 'Answered', 'Respondido'],
        ['Respondidos', 'Answered', 'Respondidos'],
        ['Analisado', 'Reviewed', 'Analizado'],
        ['Aprovado', 'Approved', 'Aprobado'],
        ['Aprovados', 'Approved', 'Aprobados'],
        ['Reprovado', 'Rejected', 'Rechazado'],
        ['Reprovados', 'Rejected', 'Rechazados'],
        ['Recusado', 'Declined', 'Rechazado'],
        ['Recusados', 'Declined', 'Rechazados'],
        ['Aceitas', 'Accepted', 'Aceptadas'],
        ['Recusadas', 'Declined', 'Rechazadas'],
        ['Publicado', 'Published', 'Publicado'],
        ['Publicados', 'Published', 'Publicados'],
        ['Rascunho', 'Draft', 'Borrador'],
        ['Rascunhos', 'Drafts', 'Borradores'],
        ['Em revisão', 'In review', 'En revisión'],
        ['Em análise', 'Under review', 'En análisis'],
        ['Em andamento', 'In progress', 'En curso'],
        ['Encerrado', 'Ended', 'Finalizado'],
        ['Reenvio solicitado', 'Resubmission requested', 'Reenvío solicitado'],
        ['Reenvio', 'Resubmission', 'Reenvío'],

        // ----- Login -----
        ['Login Administrador', 'Administrator login', 'Inicio de sesión de administrador'],
        ['Login ADM', 'Admin login', 'Acceso administrador'],
        ['Entre no site para gerenciar e administrar o nosso aplicativo e o site de profissional.', 'Log in to manage and administer our app and the professionals website.', 'Inicia sesión para gestionar y administrar nuestra aplicación y el sitio de profesionales.'],
        ['email@endereço', 'email@address', 'correo@dirección'],
        ['Digite sua senha', 'Enter your password', 'Escribe tu contraseña'],
        ['Esqueci minha senha', 'I forgot my password', 'Olvidé mi contraseña'],
        ['Entrar', 'Log in', 'Entrar'],
        ['Campo e-mail obrigatório.', 'The email field is required.', 'El campo de correo electrónico es obligatorio.'],
        ['Informe um e-mail válido.', 'Enter a valid email.', 'Introduce un correo electrónico válido.'],
        ['Campo senha obrigatório.', 'The password field is required.', 'El campo de contraseña es obligatorio.'],
        ['E-mail não encontrado.', 'Email not found.', 'Correo electrónico no encontrado.'],
        ['Esta conta não existe.', 'This account does not exist.', 'Esta cuenta no existe.'],
        ['Senha incorreta.', 'Incorrect password.', 'Contraseña incorrecta.'],
        ['Sua conta foi excluída.', 'Your account has been deleted.', 'Tu cuenta fue eliminada.'],

        // ----- Painel (dashboard) -----
        ['Painel Administrativo', 'Administrative Dashboard', 'Panel Administrativo'],
        ['Bem-vindo(a) ao painel administrativo da Vênus.', 'Welcome to the Vênus administrative panel.', 'Te damos la bienvenida al panel administrativo de Vênus.'],
        ['Período', 'Period', 'Período'],
        ['Usuárias ativas', 'Active users', 'Usuarias activas'],
        ['Profissionais aprovados', 'Approved professionals', 'Profesionales aprobados'],
        ['Cadastros pendentes', 'Pending registrations', 'Registros pendientes'],
        ['Aguardando aprovação', 'Awaiting approval', 'Esperando aprobación'],
        ['Denúncias pendentes', 'Pending reports', 'Denuncias pendientes'],
        ['Ainda sem resolução', 'Not yet resolved', 'Aún sin resolver'],
        ['Chamados de suporte', 'Support tickets', 'Tickets de soporte'],
        ['Em aberto', 'Open', 'Abiertos'],
        ['Crescimento da comunidade', 'Community growth', 'Crecimiento de la comunidad'],
        ['Gráfico de linhas com o total de usuárias e profissionais no período', 'Line chart with the total number of users and professionals in the period', 'Gráfico de líneas con el total de usuarias y profesionales en el período'],
        ['Fila prioritária', 'Priority queue', 'Cola prioritaria'],
        ['O que está esperando há mais tempo', 'What has been waiting the longest', 'Lo que lleva más tiempo esperando'],
        ['Nenhuma pendência. Tudo em dia!', 'Nothing pending. All caught up!', 'Nada pendiente. ¡Todo al día!'],
        ['cadastro de profissional aguarda a sua análise.', 'professional registration is awaiting your review.', 'registro de profesional espera tu análisis.'],
        ['cadastros de profissionais aguardam a sua análise.', 'professional registrations are awaiting your review.', 'registros de profesionales esperan tu análisis.'],
        ['Ir para conteúdos', 'Go to content', 'Ir a contenidos'],
        ['Últimos cadastros de profissionais', 'Latest professional registrations', 'Últimos registros de profesionales'],
        ['Os 5 cadastros mais recentes, com a situação da verificação', 'The 5 most recent registrations, with their verification status', 'Los 5 registros más recientes, con el estado de la verificación'],
        ['Nenhum profissional cadastrado ainda.', 'No professionals registered yet.', 'Aún no hay profesionales registrados.'],
        ['Cadastro', 'Registration', 'Registro'],
        ['Denúncia', 'Report', 'Denuncia'],
        ['Total acumulado de usuárias e profissionais', 'Cumulative total of users and professionals', 'Total acumulado de usuarias y profesionales'],

        // ----- Contas (usuárias e profissionais) -----
        ['Contas de usuárias', 'User accounts', 'Cuentas de usuarias'],
        ['Contas de profissionais', 'Professional accounts', 'Cuentas de profesionales'],
        ['Consulte os dados e a situação da conta de cada usuária do aplicativo.', 'View the data and account status of each app user.', 'Consulta los datos y el estado de la cuenta de cada usuaria de la aplicación.'],
        ['Consulte a situação da conta e do cadastro de cada profissional de saúde.', 'View the account and registration status of each health professional.', 'Consulta el estado de la cuenta y del registro de cada profesional de la salud.'],
        ['Tipo de conta', 'Account type', 'Tipo de cuenta'],
        ['Buscar por nome ou e-mail', 'Search by name or email', 'Buscar por nombre o correo electrónico'],
        ['Usuária', 'User', 'Usuaria'],
        ['Idade', 'Age', 'Edad'],
        ['Cadastro em', 'Registered on', 'Registro el'],
        ['Verificação', 'Verification', 'Verificación'],
        ['Conselho', 'Council', 'Consejo'],
        ['Nenhuma usuária encontrada.', 'No users found.', 'No se encontró ninguna usuaria.'],
        ['Nenhum profissional encontrado.', 'No professionals found.', 'No se encontró ningún profesional.'],
        ['Usuária do aplicativo', 'App user', 'Usuaria de la aplicación'],
        ['Dados da conta', 'Account details', 'Datos de la cuenta'],
        ['Data de nascimento', 'Date of birth', 'Fecha de nacimiento'],
        ['Código', 'Code', 'Código'],
        ['Situação', 'Status', 'Situación'],
        ['Denúncias mais recentes', 'Most recent reports', 'Denuncias más recientes'],
        ['Nenhuma denúncia.', 'No reports.', 'Ninguna denuncia.'],
        ['Histórico', 'History', 'Historial'],
        ['Conta criada', 'Account created', 'Cuenta creada'],
        ['Última alteração na conta', 'Last account change', 'Último cambio en la cuenta'],
        ['Situação da conta', 'Account status', 'Estado de la cuenta'],
        ['Suspender conta', 'Suspend account', 'Suspender cuenta'],
        ['Reativar conta', 'Reactivate account', 'Reactivar cuenta'],
        ['Suspender esta conta?', 'Suspend this account?', '¿Suspender esta cuenta?'],
        ['Reativar esta conta?', 'Reactivate this account?', '¿Reactivar esta cuenta?'],
        ['Suspender conta?', 'Suspend account?', '¿Suspender la cuenta?'],
        ['Reativar conta?', 'Reactivate account?', '¿Reactivar la cuenta?'],
        ['Remover', 'Remove', 'Quitar'],
        ['Suspender', 'Suspend', 'Suspender'],
        ['Reativar', 'Reactivate', 'Reactivar'],
        ['Conta suspensa.', 'Account suspended.', 'Cuenta suspendida.'],
        ['Conta reativada.', 'Account reactivated.', 'Cuenta reactivada.'],
        ['Conta excluída.', 'Account deleted.', 'Cuenta eliminada.'],
        ['Esta conta foi desativada pela própria usuária.', 'This account was deactivated by the user herself.', 'Esta cuenta fue desactivada por la propia usuaria.'],
        ['A conta já está com esta situação.', 'The account already has this status.', 'La cuenta ya tiene este estado.'],
        ['A usuária pode usar o aplicativo normalmente.', 'The user can use the app normally.', 'La usuaria puede usar la aplicación con normalidad.'],
        ['Acesso bloqueado pela administração. A conta pode ser reativada.', 'Access blocked by the administration. The account can be reactivated.', 'Acceso bloqueado por la administración. La cuenta puede reactivarse.'],
        ['A própria usuária desativou a conta. Só ela pode voltar a usá-la.', 'The user deactivated the account herself. Only she can use it again.', 'La propia usuaria desactivó la cuenta. Solo ella puede volver a usarla.'],
        ['Lista de usuárias', 'User list', 'Lista de usuarias'],
        ['Lista de profissionais', 'Professional list', 'Lista de profesionales'],
        ['Lista de usuários', 'User list', 'Lista de usuarios'],

        // ----- Aprovação de cadastros -----
        ['Aprovar cadastros', 'Approve registrations', 'Aprobar registros'],
        ['Analise os cadastros de profissionais antes de liberar o acesso ao portal.', 'Review professional registrations before granting access to the portal.', 'Analiza los registros de profesionales antes de liberar el acceso al portal.'],
        ['Aprovar selecionados', 'Approve selected', 'Aprobar seleccionados'],
        ['Solicitar reenvio', 'Request resubmission', 'Solicitar reenvío'],
        ['Cadastros de profissionais', 'Professional registrations', 'Registros de profesionales'],
        ['Status do cadastro', 'Registration status', 'Estado del registro'],
        ['Buscar por nome ou registro', 'Search by name or registration', 'Buscar por nombre o registro'],
        ['Selecionar todos', 'Select all', 'Seleccionar todos'],
        ['Explique o que precisa ser corrigido...', 'Explain what needs to be corrected...', 'Explica qué hay que corregir...'],
        ['Profissional', 'Professional', 'Profesional'],
        ['Nº fiscal', 'Tax ID', 'N.º fiscal'],
        ['Espera', 'Waiting', 'Espera'],
        ['Analisar', 'Review', 'Analizar'],
        ['Documentos para reenviar', 'Documents to resubmit', 'Documentos para reenviar'],
        ['Foto de perfil', 'Profile photo', 'Foto de perfil'],
        ['Documento complementar', 'Supporting document', 'Documento complementario'],
        ['Comprovante do conselho', 'Council proof', 'Comprobante del consejo'],
        ['Comprovante do conselho de classe', 'Professional council proof', 'Comprobante del consejo profesional'],
        ['Escolha pelo menos um documento.', 'Choose at least one document.', 'Elige al menos un documento.'],
        ['Escolha pelo menos um documento para reenviar.', 'Choose at least one document to resubmit.', 'Elige al menos un documento para reenviar.'],
        ['Foto ilegível', 'Unreadable photo', 'Foto ilegible'],
        ['Documento vencido', 'Expired document', 'Documento vencido'],
        ['Nome diferente', 'Different name', 'Nombre diferente'],
        ['Número não confere', 'Number does not match', 'El número no coincide'],
        ['Registro não localizado', 'Registration not found', 'Registro no encontrado'],
        ['Registro inativo', 'Inactive registration', 'Registro inactivo'],
        ['Irregularidade', 'Irregularity', 'Irregularidad'],
        ['Escreva o motivo (pelo menos 10 letras).', 'Write the reason (at least 10 characters).', 'Escribe el motivo (al menos 10 letras).'],
        ['Escreva o motivo...', 'Write the reason...', 'Escribe el motivo...'],
        ['Tudo em dia! Nenhum cadastro aguardando análise.', 'All caught up! No registrations awaiting review.', '¡Todo al día! Ningún registro esperando análisis.'],
        ['Nenhum cadastro nesta aba.', 'No registrations in this tab.', 'Ningún registro en esta pestaña.'],
        ['O acesso ao portal é liberado na hora e o e-mail de boas-vindas é enviado.', 'Portal access is granted right away and the welcome email is sent.', 'El acceso al portal se libera al instante y se envía el correo de bienvenida.'],
        ['Aprovar', 'Approve', 'Aprobar'],
        ['Enviar solicitação', 'Send request', 'Enviar solicitud'],
        ['Erro ao salvar', 'Error while saving', 'Error al guardar'],
        ['Cadastro aprovado.', 'Registration approved.', 'Registro aprobado.'],
        ['Reenvio solicitado.', 'Resubmission requested.', 'Reenvío solicitado.'],
        ['Cadastro reprovado.', 'Registration rejected.', 'Registro rechazado.'],
        ['Não foi possível salvar. Tente novamente.', 'Could not save. Please try again.', 'No se pudo guardar. Inténtalo de nuevo.'],
        [' Mas o e-mail não pôde ser enviado.', ' But the email could not be sent.', ' Pero no se pudo enviar el correo.'],
        ['Mas o e-mail não pôde ser enviado.', 'But the email could not be sent.', 'Pero no se pudo enviar el correo.'],
        ['Escolha uma decisão.', 'Choose a decision.', 'Elige una decisión.'],
        ['Escreva o motivo.', 'Write the reason.', 'Escribe el motivo.'],
        ['O motivo precisa ter pelo menos 10 letras.', 'The reason must have at least 10 characters.', 'El motivo debe tener al menos 10 letras.'],
        ['Este cadastro já foi analisado.', 'This registration has already been reviewed.', 'Este registro ya fue analizado.'],

        // ----- Analisar cadastro -----
        ['Cadastro anterior', 'Previous registration', 'Registro anterior'],
        ['Próximo cadastro', 'Next registration', 'Siguiente registro'],
        ['Voltar para a lista', 'Back to the list', 'Volver a la lista'],
        ['Ver documentos', 'View documents', 'Ver documentos'],
        ['Consultar o conselho', 'Check the council', 'Consultar el consejo'],
        ['Conferir o checklist', 'Go through the checklist', 'Revisar la lista de verificación'],
        ['Decidir', 'Decide', 'Decidir'],
        ['Documentos', 'Documents', 'Documentos'],
        ['Documentos enviados', 'Submitted documents', 'Documentos enviados'],
        ['Documento não enviado ou indisponível.', 'Document not submitted or unavailable.', 'Documento no enviado o no disponible.'],
        ['Diminuir zoom', 'Zoom out', 'Reducir zoom'],
        ['Aumentar zoom', 'Zoom in', 'Aumentar zoom'],
        ['Girar documento', 'Rotate document', 'Girar documento'],
        ['Copiar número', 'Copy number', 'Copiar número'],
        ['Número copiado.', 'Number copied.', 'Número copiado.'],
        ['Dados do cadastro', 'Registration details', 'Datos del registro'],
        ['Especialidade', 'Specialty', 'Especialidad'],
        ['Conselho de classe', 'Professional council', 'Consejo profesional'],
        ['País', 'Country', 'País'],
        ['Cidade', 'City', 'Ciudad'],
        ['Endereço', 'Address', 'Dirección'],
        ['Apresentação', 'Introduction', 'Presentación'],
        ['Cadastro enviado', 'Registration submitted', 'Registro enviado'],
        ['Consulta no conselho', 'Council lookup', 'Consulta en el consejo'],
        ['Número fiscal', 'Tax number', 'Número fiscal'],
        ['Abrir consulta pública', 'Open public lookup', 'Abrir consulta pública'],
        ['Não possui conselho: continuar', 'Has no council: continue', 'No tiene consejo: continuar'],
        ['Checklist', 'Checklist', 'Lista de verificación'],
        ['Marque tudo para liberar a aprovação.', 'Check everything to enable approval.', 'Marca todo para habilitar la aprobación.'],
        ['O nome no documento é o mesmo do cadastro', 'The name on the document matches the registration', 'El nombre del documento coincide con el del registro'],
        ['Compare com o nome informado.', 'Compare it with the name provided.', 'Compáralo con el nombre informado.'],
        ['O documento complementar está legível e válido', 'The supporting document is legible and valid', 'El documento complementario es legible y válido'],
        ['O comprovante do conselho está legível e válido', 'The council proof is legible and valid', 'El comprobante del consejo es legible y válido'],
        ['Veja o comprovante do conselho de classe.', 'Check the professional council proof.', 'Revisa el comprobante del consejo profesional.'],
        ['O registro está ativo na consulta pública', 'The registration is active in the public lookup', 'El registro está activo en la consulta pública'],
        ['Confirme no site oficial do conselho.', 'Confirm on the council’s official website.', 'Confirma en el sitio oficial del consejo.'],
        ['Ex.: psicóloga com registro no CRP.', 'E.g.: psychologist registered with the CRP.', 'Ej.: psicóloga con registro en el CRP.'],
        ['Cadastro já analisado', 'Registration already reviewed', 'Registro ya analizado'],
        ['Aprovar cadastro', 'Approve registration', 'Aprobar registro'],
        ['Reprovar', 'Reject', 'Rechazar'],
        ['Reprovar cadastro?', 'Reject registration?', '¿Rechazar el registro?'],
        ['Use quando o registro não for localizado ou houver irregularidade. O motivo fica no log.', 'Use when the registration is not found or there is an irregularity. The reason is kept in the log.', 'Úsalo cuando el registro no se encuentre o haya una irregularidad. El motivo queda en el registro de actividad.'],
        ['Falta 1 item do checklist para liberar a aprovação.', '1 checklist item left to enable approval.', 'Falta 1 elemento de la lista para habilitar la aprobación.'],
        ['✓ Seguindo sem consulta ao conselho. Marque o checklist.', '✓ Continuing without the council lookup. Complete the checklist.', '✓ Continuando sin consulta al consejo. Marca la lista de verificación.'],
        ['✓ Consulta aberta. Volte aqui e marque o checklist.', '✓ Lookup opened. Come back here and complete the checklist.', '✓ Consulta abierta. Vuelve aquí y marca la lista de verificación.'],
        ['Confirme nome, número e situação no site oficial.', 'Confirm name, number and status on the official website.', 'Confirma nombre, número y situación en el sitio oficial.'],

        // ----- Denúncias e mensagens denunciadas -----
        ['Lista de denúncias', 'Report list', 'Lista de denuncias'],
        ['Analise as denúncias enviadas pelas usuárias e registre a decisão.', 'Review the reports submitted by users and record your decision.', 'Analiza las denuncias enviadas por las usuarias y registra la decisión.'],
        ['Tipo de denúncia', 'Report type', 'Tipo de denuncia'],
        ['Total de denúncias', 'Total reports', 'Total de denuncias'],
        ['Denúncias resolvidas', 'Resolved reports', 'Denuncias resueltas'],
        ['Mostrar todas as denúncias', 'Show all reports', 'Mostrar todas las denuncias'],
        ['Mostrar só as pendentes', 'Show only pending', 'Mostrar solo las pendientes'],
        ['Mostrar só as resolvidas', 'Show only resolved', 'Mostrar solo las resueltas'],
        ['Status da denúncia', 'Report status', 'Estado de la denuncia'],
        ['Pesquisar denúncias', 'Search reports', 'Buscar denuncias'],
        ['Solicitante', 'Requester', 'Solicitante'],
        ['Nenhuma denúncia encontrada.', 'No reports found.', 'No se encontró ninguna denuncia.'],
        ['Clique em uma linha para ver os detalhes e atualizar o status.', 'Click a row to see the details and update the status.', 'Haz clic en una fila para ver los detalles y actualizar el estado.'],
        ['Explique o motivo da sua decisão...', 'Explain the reason for your decision...', 'Explica el motivo de tu decisión...'],
        ['Justificativa da decisão *', 'Reason for the decision *', 'Justificación de la decisión *'],
        ['Informe a justificativa antes de confirmar.', 'Provide a reason before confirming.', 'Indica la justificación antes de confirmar.'],
        ['Descrição enviada pela solicitante. Na versão final, o texto completo da ocorrência aparece aqui.', 'Description sent by the requester. In the final version, the full text of the report appears here.', 'Descripción enviada por la solicitante. En la versión final, aquí aparece el texto completo de la denuncia.'],
        ['Reabrir denúncia', 'Reopen report', 'Reabrir denuncia'],
        ['Marcar como resolvida', 'Mark as resolved', 'Marcar como resuelta'],
        ['Denúncia marcada como resolvida.', 'Report marked as resolved.', 'Denuncia marcada como resuelta.'],
        ['Denúncia reaberta.', 'Report reopened.', 'Denuncia reabierta.'],
        ['Não foi possível atualizar a denúncia.', 'Could not update the report.', 'No se pudo actualizar la denuncia.'],
        ['O status da denúncia é obrigatório.', 'The report status is required.', 'El estado de la denuncia es obligatorio.'],
        ['O status informado é inválido.', 'The status provided is invalid.', 'El estado indicado no es válido.'],
        ['A denúncia já está com este status.', 'The report already has this status.', 'La denuncia ya tiene este estado.'],
        ['Analise as mensagens denunciadas pelas usuárias e aceite ou recuse cada denúncia.', 'Review the messages reported by users and accept or decline each report.', 'Analiza los mensajes denunciados por las usuarias y acepta o rechaza cada denuncia.'],
        ['Pesquisar mensagens denunciadas', 'Search reported messages', 'Buscar mensajes denunciados'],
        ['Calúnia e Injúria', 'Slander and Defamation', 'Calumnia e Injuria'],
        ['Contato Vazado', 'Leaked Contact', 'Contacto filtrado'],
        ['Outro', 'Other', 'Otro'],
        ['Outros', 'Other', 'Otros'],
        ['Nenhuma mensagem aqui.', 'No messages here.', 'Ningún mensaje aquí.'],
        ['Aceitar denúncia', 'Accept report', 'Aceptar denuncia'],
        ['Recusar denúncia', 'Decline report', 'Rechazar denuncia'],
        ['Reverter', 'Revert', 'Revertir'],
        ['Aceitar denúncia?', 'Accept report?', '¿Aceptar la denuncia?'],
        ['Recusar denúncia?', 'Decline report?', '¿Rechazar la denuncia?'],
        ['Reverter denúncia?', 'Revert report?', '¿Revertir la denuncia?'],
        ['Reverter denúncia', 'Revert report', 'Revertir denuncia'],
        ['A mensagem será analisada para remoção.', 'The message will be reviewed for removal.', 'El mensaje será analizado para su eliminación.'],
        ['A mensagem continuará visível na plataforma.', 'The message will remain visible on the platform.', 'El mensaje seguirá visible en la plataforma.'],
        ['A denúncia voltará para a lista de pendentes.', 'The report will go back to the pending list.', 'La denuncia volverá a la lista de pendientes.'],
        ['Denúncia aceita. A mensagem será analisada para remoção.', 'Report accepted. The message will be reviewed for removal.', 'Denuncia aceptada. El mensaje será analizado para su eliminación.'],
        ['Denúncia recusada.', 'Report declined.', 'Denuncia rechazada.'],
        ['Denúncia revertida para pendente.', 'Report reverted to pending.', 'Denuncia revertida a pendiente.'],
        ['Denúncias por motivo', 'Reports by reason', 'Denuncias por motivo'],

        // ----- Moderação: conteúdo e mensagens denunciadas (nova tela) -----
        ['Conteúdo denunciado', 'Reported content', 'Contenido denunciado'],
        ['Leia a mensagem e decida: ao aceitar a denúncia, a mensagem é removida da comunidade na hora.', 'Read the message and decide: accepting the report removes the message from the community right away.', 'Lee el mensaje y decide: al aceptar la denuncia, el mensaje se elimina de la comunidad al instante.'],
        ['Ao aceitar uma denúncia, o conteúdo vai para análise e você decide se ele será removido ou mantido.', 'Accepting a report sends the content to review, and you decide whether it is removed or kept.', 'Al aceptar una denuncia, el contenido pasa a análisis y decides si se elimina o se mantiene.'],
        ['Como funciona', 'How it works', 'Cómo funciona'],
        ['Você lê a denúncia.', 'You read the report.', 'Lees la denuncia.'],
        ['Você lê a mensagem e a denúncia.', 'You read the message and the report.', 'Lees el mensaje y la denuncia.'],
        ['Aceitar → Em análise', 'Accept → Under review', 'Aceptar → En análisis'],
        ['O conteúdo é aberto por inteiro para você avaliar.', 'The full content is opened for you to evaluate.', 'El contenido se abre completo para que lo evalúes.'],
        ['Remover ou manter', 'Remove or keep', 'Eliminar o mantener'],
        ['Você decide e registra o motivo.', 'You decide and record the reason.', 'Decides y registras el motivo.'],
        ['Aceitar', 'Accept', 'Aceptar'],
        ['A mensagem é removida da comunidade automaticamente.', 'The message is removed from the community automatically.', 'El mensaje se elimina de la comunidad automáticamente.'],
        ['A mensagem continua visível e a denúncia é arquivada.', 'The message stays visible and the report is archived.', 'El mensaje sigue visible y la denuncia se archiva.'],
        ['Concluídas', 'Completed', 'Concluidas'],
        ['Mensagens removidas', 'Removed messages', 'Mensajes eliminados'],
        ['Conteúdos removidos', 'Removed content', 'Contenidos eliminados'],
        ['Denúncias recusadas', 'Declined reports', 'Denuncias rechazadas'],
        ['Recusadas ou mantidos', 'Declined or kept', 'Rechazadas o mantenidos'],
        ['Mostrar só as em análise', 'Show only under review', 'Mostrar solo las en análisis'],
        ['Mostrar o que foi removido', 'Show what was removed', 'Mostrar lo eliminado'],
        ['Mostrar o que foi mantido', 'Show what was kept', 'Mostrar lo mantenido'],
        ['Nenhuma denúncia aqui.', 'No reports here.', 'Ninguna denuncia aquí.'],
        ['Mensagem do fórum', 'Forum message', 'Mensaje del foro'],
        ['Gravidade', 'Severity', 'Gravedad'],
        ['Removida da comunidade', 'Removed from the community', 'Eliminado de la comunidad'],
        ['Mensagem removida', 'Message removed', 'Mensaje eliminado'],
        ['Conteúdo removido', 'Content removed', 'Contenido eliminado'],
        ['Conteúdo mantido', 'Content kept', 'Contenido mantenido'],
        ['Denúncia recusada', 'Report declined', 'Denuncia rechazada'],
        ['Análise em andamento', 'Review in progress', 'Análisis en curso'],
        ['Denúncia aceita. Abra o conteúdo e decida se ele será removido ou mantido.', 'Report accepted. Open the content and decide whether it will be removed or kept.', 'Denuncia aceptada. Abre el contenido y decide si se elimina o se mantiene.'],
        ['Ver detalhes', 'View details', 'Ver detalles'],
        ['Abrir conteúdo', 'Open content', 'Abrir contenido'],
        ['Continuar análise', 'Continue review', 'Continuar análisis'],
        ['Aceitar e remover mensagem', 'Accept and remove message', 'Aceptar y eliminar mensaje'],
        ['Aceitar e analisar', 'Accept and review', 'Aceptar y analizar'],
        ['O que foi denunciado', 'What was reported', 'Qué se denunció'],
        ['A denúncia', 'The report', 'La denuncia'],
        ['Análise do conteúdo', 'Content review', 'Análisis del contenido'],
        ['Detalhes da denúncia', 'Report details', 'Detalles de la denuncia'],
        ['Explique por que o conteúdo será removido ou mantido...', 'Explain why the content will be removed or kept...', 'Explica por qué el contenido se eliminará o se mantendrá...'],
        ['Informe a justificativa antes de decidir.', 'Provide a reason before deciding.', 'Indica la justificación antes de decidir.'],
        ['Manter conteúdo', 'Keep content', 'Mantener contenido'],
        ['Remover conteúdo', 'Remove content', 'Eliminar contenido'],
        ['Observação (opcional)', 'Note (optional)', 'Observación (opcional)'],
        ['Se quiser, registre o motivo...', 'If you wish, record the reason...', 'Si quieres, registra el motivo...'],
        ['Aceitar e remover a mensagem?', 'Accept and remove the message?', '¿Aceptar y eliminar el mensaje?'],
        ['Aceitar e remover', 'Accept and remove', 'Aceptar y eliminar'],
        ['Aceitar e analisar o conteúdo?', 'Accept and review the content?', '¿Aceptar y analizar el contenido?'],
        ['A denúncia passa para "Em análise" e o conteúdo é aberto para você decidir se ele será removido.', 'The report moves to "Under review" and the content is opened for you to decide whether it will be removed.', 'La denuncia pasa a "En análisis" y el contenido se abre para que decidas si se elimina.'],
        ['Recusar a denúncia?', 'Decline the report?', '¿Rechazar la denuncia?'],
        ['A mensagem continua visível na comunidade.', 'The message stays visible in the community.', 'El mensaje sigue visible en la comunidad.'],
        ['O conteúdo continua no ar e a denúncia é arquivada.', 'The content stays online and the report is archived.', 'El contenido sigue publicado y la denuncia se archiva.'],
        ['Remover este conteúdo?', 'Remove this content?', '¿Eliminar este contenido?'],
        ['Manter este conteúdo?', 'Keep this content?', '¿Mantener este contenido?'],
        ['O conteúdo sai do ar e a denúncia é marcada como resolvida.', 'The content goes offline and the report is marked as resolved.', 'El contenido deja de estar publicado y la denuncia se marca como resuelta.'],
        ['A justificativa precisa ter pelo menos 5 caracteres.', 'The reason must be at least 5 characters.', 'La justificación debe tener al menos 5 caracteres.'],
        ['Denúncia aceita. A mensagem foi removida da comunidade.', 'Report accepted. The message was removed from the community.', 'Denuncia aceptada. El mensaje fue eliminado de la comunidad.'],
        ['Denúncia aceita. Analise o conteúdo e decida se ele será removido.', 'Report accepted. Review the content and decide whether it will be removed.', 'Denuncia aceptada. Analiza el contenido y decide si se elimina.'],
        ['Denúncia recusada. Nada foi removido.', 'Report declined. Nothing was removed.', 'Denuncia rechazada. No se eliminó nada.'],
        ['Conteúdo removido da comunidade.', 'Content removed from the community.', 'Contenido eliminado de la comunidad.'],
        ['Conteúdo mantido. Denúncia arquivada.', 'Content kept. Report archived.', 'Contenido mantenido. Denuncia archivada.'],
        ['Esta denúncia já foi decidida.', 'This report has already been decided.', 'Esta denuncia ya fue decidida.'],
        ['Esta decisão não está disponível para a denúncia neste momento.', 'This decision is not available for the report right now.', 'Esta decisión no está disponible para la denuncia en este momento.'],
        ['Denunciante', 'Reporter', 'Denunciante'],
        ['Autora da mensagem', 'Message author', 'Autora del mensaje'],
        [/^A mensagem de (.+) será removida da comunidade imediatamente\.$/, 'The message by $1 will be removed from the community immediately.', 'El mensaje de $1 se eliminará de la comunidad de inmediato.'],
        [/^Denunciado por (.+)$/, 'Reported by $1', 'Denunciado por $1'],

        // ----- Conteúdos -----
        ['Publicação de conteúdo', 'Content publishing', 'Publicación de contenido'],
        ['Crie artigos, vídeos e infográficos para o catálogo do Aprender.', 'Create articles, videos and infographics for the Learn catalog.', 'Crea artículos, vídeos e infografías para el catálogo de Aprender.'],
        ['Status do conteúdo', 'Content status', 'Estado del contenido'],
        ['Filtrar por categoria', 'Filter by category', 'Filtrar por categoría'],
        ['Todas as categorias', 'All categories', 'Todas las categorías'],
        ['Pesquisar conteúdos', 'Search content', 'Buscar contenidos'],
        ['Nenhum conteúdo encontrado.', 'No content found.', 'No se encontró ningún contenido.'],
        ['Detalhes do conteúdo', 'Content details', 'Detalles del contenido'],
        ['Fontes e referências', 'Sources and references', 'Fuentes y referencias'],
        ['Fontes:', 'Sources:', 'Fuentes:'],
        ['Fontes', 'Sources', 'Fuentes'],
        ['Excluir apaga o conteúdo e a capa de vez. Não dá para desfazer.', 'Deleting removes the content and its cover permanently. This cannot be undone.', 'Eliminar borra el contenido y la portada definitivamente. No se puede deshacer.'],
        ['Excluir conteúdo', 'Delete content', 'Eliminar contenido'],
        ['Confirmar exclusão', 'Confirm deletion', 'Confirmar eliminación'],
        ['Este conteúdo ainda não tem texto.', 'This content has no text yet.', 'Este contenido aún no tiene texto.'],
        ['Artigo', 'Article', 'Artículo'],
        ['Artigos', 'Articles', 'Artículos'],
        ['Vídeo curto', 'Short video', 'Vídeo corto'],
        ['Vídeo animado', 'Animated video', 'Vídeo animado'],
        ['Infográfico', 'Infographic', 'Infografía'],
        ['Cartilha', 'Booklet', 'Cartilla'],
        ['Card comparativo', 'Comparison card', 'Tarjeta comparativa'],
        ['Autor desconhecido', 'Unknown author', 'Autor desconocido'],
        ['Conteúdo publicado com sucesso!', 'Content published successfully!', '¡Contenido publicado con éxito!'],
        ['Conteúdo salvo como rascunho!', 'Content saved as a draft!', '¡Contenido guardado como borrador!'],
        ['Conteúdo excluído com sucesso!', 'Content deleted successfully!', '¡Contenido eliminado con éxito!'],
        ['Conteúdo aprovado e publicado.', 'Content approved and published.', 'Contenido aprobado y publicado.'],
        ['Conteúdo recusado.', 'Content declined.', 'Contenido rechazado.'],
        ['Conteúdo enviado pelo profissional para revisão. O texto completo aparece aqui na versão final.', 'Content submitted by the professional for review. The full text appears here in the final version.', 'Contenido enviado por el profesional para revisión. El texto completo aparece aquí en la versión final.'],
        ['Conteúdos Aprender', 'Learn content', 'Contenidos Aprender'],
        ['Recusados', 'Declined', 'Rechazados'],
        ['Aguardando revisão', 'Awaiting review', 'Esperando revisión'],
        ['Conteúdo aguardando revisão', 'Content awaiting review', 'Contenido esperando revisión'],
        ['Conteúdos aguardando revisão', 'Content awaiting review', 'Contenidos esperando revisión'],
        ['Clique em um conteúdo para revisar, aprovar ou recusar.', 'Click a content item to review, approve or decline it.', 'Haz clic en un contenido para revisarlo, aprobarlo o rechazarlo.'],
        ['ID do conteúdo', 'Content ID', 'ID del contenido'],
        ['Título do conteúdo', 'Content title', 'Título del contenido'],
        ['Ver conteúdo', 'View content', 'Ver contenido'],
        ['Recusar', 'Decline', 'Rechazar'],
        ['Mostrar só os recusados', 'Show only declined', 'Mostrar solo los rechazados'],
        ['Mostrar só os aguardando revisão', 'Show only awaiting review', 'Mostrar solo los pendientes de revisión'],
        ['Mostrar só os publicados', 'Show only published', 'Mostrar solo los publicados'],
        ['Mostrar todos os feedbacks', 'Show all feedback', 'Mostrar todos los comentarios'],
        ['Ativa', 'Active', 'Activa'],
        ['Principais tipos de ISTs', 'Main types of STIs', 'Principales tipos de ITS'],
        ['HIV/AIDS', 'HIV/AIDS', 'VIH/SIDA'],
        ['Vírus que afeta o sistema imunológico. Com tratamento, a pessoa vive com qualidade.', 'A virus that affects the immune system. With treatment, people live well.', 'Virus que afecta el sistema inmunitario. Con tratamiento, la persona vive con calidad.'],
        ['Sífilis', 'Syphilis', 'Sífilis'],
        ['Bactéria curável. Quanto antes o diagnóstico, mais simples o tratamento.', 'A curable bacterium. The earlier the diagnosis, the simpler the treatment.', 'Bacteria curable. Cuanto antes se diagnostique, más sencillo es el tratamiento.'],
        ['Gonorreia e Clamídia', 'Gonorrhea and Chlamydia', 'Gonorrea y Clamidia'],
        ['Infecções bacterianas comuns, tratadas com antibióticos.', 'Common bacterial infections, treated with antibiotics.', 'Infecciones bacterianas comunes, tratadas con antibióticos.'],
        ['HPV', 'HPV', 'VPH'],
        ['Vírus frequente, com vacina gratuita no SUS.', 'A common virus, with a free vaccine through the SUS.', 'Virus frecuente, con vacuna gratuita en el SUS.'],
        ['Como me proteger?', 'How can I protect myself?', '¿Cómo protegerme?'],
        ['Use camisinha sempre', 'Always use a condom', 'Usa siempre preservativo'],
        ['É o método que mais protege contra ISTs e gravidez.', 'It is the method that best protects against STIs and pregnancy.', 'Es el método que más protege contra las ITS y el embarazo.'],
        ['Faça exames regulares', 'Get tested regularly', 'Hazte pruebas con regularidad'],
        ['Os testes rápidos são gratuitos no SUS.', 'Rapid tests are free through the SUS.', 'Las pruebas rápidas son gratuitas en el SUS.'],
        ['Tome a vacina contra HPV', 'Get the HPV vaccine', 'Ponte la vacuna contra el VPH'],
        ['Disponível gratuitamente para meninas e meninos.', 'Available for free to girls and boys.', 'Disponible gratis para niñas y niños.'],
        ['Fontes consultadas', 'Sources consulted', 'Fuentes consultadas'],
        ['Ministério da Saúde · OMS · UNAIDS', 'Ministry of Health · WHO · UNAIDS', 'Ministerio de Salud · OMS · ONUSIDA'],
        ['Dra.', 'Dr.', 'Dra.'],

        // ----- Criar conteúdo -----
        ['Crie artigos, vídeos e infográficos para compartilhar informações de saúde.', 'Create articles, videos and infographics to share health information.', 'Crea artículos, vídeos e infografías para compartir información de salud.'],
        ['Informações do conteúdo', 'Content information', 'Información del contenido'],
        ['Ex.: Saúde menstrual: tudo que você precisa saber', 'E.g.: Menstrual health: everything you need to know', 'Ej.: Salud menstrual: todo lo que necesitas saber'],
        ['Informe o título do conteúdo.', 'Enter the content title.', 'Indica el título del contenido.'],
        ['Selecione a categoria.', 'Select the category.', 'Selecciona la categoría.'],
        ['Formato', 'Format', 'Formato'],
        ['Selecione o formato do conteúdo.', 'Select the content format.', 'Selecciona el formato del contenido.'],
        ['Capa', 'Cover', 'Portada'],
        ['Enviar capa', 'Upload cover', 'Subir portada'],
        ['PNG, JPG ou WEBP, clique para escolher', 'PNG, JPG or WEBP, click to choose', 'PNG, JPG o WEBP, haz clic para elegir'],
        ['Arquivo selecionado', 'Selected file', 'Archivo seleccionado'],
        ['Substituir', 'Replace', 'Reemplazar'],
        ['Remover capa', 'Remove cover', 'Quitar portada'],
        ['Envie uma capa para publicar o conteúdo.', 'Upload a cover to publish the content.', 'Sube una portada para publicar el contenido.'],
        ['Texto', 'Text', 'Texto'],
        ['Escreva o artigo. Use parágrafos curtos e linguagem simples.', 'Write the article. Use short paragraphs and simple language.', 'Escribe el artículo. Usa párrafos cortos y lenguaje sencillo.'],
        ['Escreva o texto do conteúdo.', 'Write the content text.', 'Escribe el texto del contenido.'],
        ['Tempo de leitura', 'Reading time', 'Tiempo de lectura'],
        ['(calculado automaticamente)', '(calculated automatically)', '(calculado automáticamente)'],
        ['Uma por linha. Ex.: Ministério da Saúde (saude.gov.br)', 'One per line. E.g.: Ministry of Health (saude.gov.br)', 'Una por línea. Ej.: Ministerio de Salud (saude.gov.br)'],
        ['Cite ao menos uma fonte ou referência.', 'Cite at least one source or reference.', 'Cita al menos una fuente o referencia.'],
        ['Salvar rascunho', 'Save draft', 'Guardar borrador'],
        ['Publicar', 'Publish', 'Publicar'],
        ['Prévia do conteúdo', 'Content preview', 'Vista previa del contenido'],
        ['· como a usuária vê', '· as the user sees it', '· como la ve la usuaria'],
        ['Capa do conteúdo', 'Content cover', 'Portada del contenido'],
        ['Categoria · Formato', 'Category · Format', 'Categoría · Formato'],
        ['O resumo aparece aqui conforme você escreve o texto.', 'The summary appears here as you write the text.', 'El resumen aparece aquí a medida que escribes el texto.'],
        ['Tempo de leitura automático', 'Automatic reading time', 'Tiempo de lectura automático'],
        ['Dicas para seu conteúdo', 'Tips for your content', 'Consejos para tu contenido'],
        ['Conteúdos claros e bem fundamentados ajudam a cuidar da saúde de quem usa a Vênus.', 'Clear, well-grounded content helps look after the health of those who use Vênus.', 'Los contenidos claros y bien fundamentados ayudan a cuidar la salud de quienes usan Vênus.'],
        ['Escolha um título claro e acolhedor.', 'Choose a clear, welcoming title.', 'Elige un título claro y acogedor.'],
        ['Use linguagem simples e explique termos técnicos.', 'Use simple language and explain technical terms.', 'Usa un lenguaje sencillo y explica los términos técnicos.'],
        ['Cite fontes confiáveis (OMS, Ministério da Saúde).', 'Cite reliable sources (WHO, Ministry of Health).', 'Cita fuentes confiables (OMS, Ministerio de Salud).'],
        ['Revise as informações e as fontes antes de publicar.', 'Review the information and sources before publishing.', 'Revisa la información y las fuentes antes de publicar.'],
        ['Publicar conteúdo?', 'Publish content?', '¿Publicar contenido?'],
        ['O conteúdo será publicado diretamente e ficará disponível conforme as regras de exibição da plataforma.', 'The content will be published directly and made available according to the platform’s display rules.', 'El contenido se publicará directamente y estará disponible según las reglas de visualización de la plataforma.'],
        ['Confirmar publicação', 'Confirm publication', 'Confirmar publicación'],
        ['Formato inválido. Utilize JPG, PNG ou WEBP.', 'Invalid format. Use JPG, PNG or WEBP.', 'Formato no válido. Usa JPG, PNG o WEBP.'],
        ['A imagem deve ter no máximo 5 MB.', 'The image must be 5 MB or smaller.', 'La imagen debe pesar como máximo 5 MB.'],
        ['Deseja remover a capa selecionada?', 'Do you want to remove the selected cover?', '¿Quieres quitar la portada seleccionada?'],
        ['Confira os campos obrigatórios.', 'Check the required fields.', 'Revisa los campos obligatorios.'],
        ['Salvando...', 'Saving...', 'Guardando...'],
        ['Enviando...', 'Sending...', 'Enviando...'],
        ['Categoria inválida. Escolha uma das opções.', 'Invalid category. Choose one of the options.', 'Categoría no válida. Elige una de las opciones.'],
        ['Formato inválido. Escolha uma das opções.', 'Invalid format. Choose one of the options.', 'Formato no válido. Elige una de las opciones.'],
        ['A capa deve ter no máximo 5 MB.', 'The cover must be 5 MB or smaller.', 'La portada debe pesar como máximo 5 MB.'],

        // ----- Destaque sazonal -----
        ['Campanhas e ações com data de início e fim, como o Maio Vermelho.', 'Campaigns and actions with a start and end date, such as Red May.', 'Campañas y acciones con fecha de inicio y fin, como Mayo Rojo.'],
        ['Criar destaque', 'Create highlight', 'Crear destacado'],
        ['Editar destaque', 'Edit highlight', 'Editar destacado'],
        ['Monte uma ação sazonal em 4 etapas e publique para as usuárias.', 'Build a seasonal campaign in 4 steps and publish it for users.', 'Crea una acción de temporada en 4 pasos y publícala para las usuarias.'],
        ['Altere o que precisar e salve. As mudanças valem na hora.', 'Change what you need and save. Changes take effect immediately.', 'Cambia lo que necesites y guarda. Los cambios se aplican al instante.'],
        ['Sem categoria', 'No category', 'Sin categoría'],
        ['Objetivo', 'Goal', 'Objetivo'],
        ['Público', 'Audience', 'Público'],
        ['Período', 'Period', 'Período'],
        ['Chamada', 'Call to action', 'Llamada'],
        ['Tags', 'Tags', 'Etiquetas'],
        ['Nenhum destaque publicado ainda.', 'No highlights published yet.', 'Aún no hay destacados publicados.'],
        ['Informações básicas', 'Basic information', 'Información básica'],
        ['Conteúdo do destaque', 'Highlight content', 'Contenido del destacado'],
        ['Materiais e divulgação', 'Materials and promotion', 'Materiales y difusión'],
        ['Revisão e publicação', 'Review and publication', 'Revisión y publicación'],
        ['Título do destaque', 'Highlight title', 'Título del destacado'],
        ['Ex.: Maio Vermelho — cuide da sua saúde', 'E.g.: Red May — take care of your health', 'Ej.: Mayo Rojo — cuida tu salud'],
        ['Informe o título do destaque.', 'Enter the highlight title.', 'Indica el título del destacado.'],
        ['Objetivo do destaque', 'Highlight goal', 'Objetivo del destacado'],
        ['O que este destaque quer alcançar?', 'What does this highlight aim to achieve?', '¿Qué quiere lograr este destacado?'],
        ['Descreva o objetivo.', 'Describe the goal.', 'Describe el objetivo.'],
        ['Público-alvo', 'Target audience', 'Público objetivo'],
        ['Adolescentes e jovens', 'Teenagers and young people', 'Adolescentes y jóvenes'],
        ['Mulheres adultas', 'Adult women', 'Mujeres adultas'],
        ['Gestantes', 'Pregnant women', 'Gestantes'],
        ['Todas as usuárias', 'All users', 'Todas las usuarias'],
        ['Selecione o público.', 'Select the audience.', 'Selecciona el público.'],
        ['Faixa etária', 'Age group', 'Rango de edad'],
        ['Selecione a faixa etária.', 'Select the age group.', 'Selecciona el rango de edad.'],
        ['Todas as idades', 'All ages', 'Todas las edades'],
        ['Duração', 'Duration', 'Duración'],
        ['Selecione a duração.', 'Select the duration.', 'Selecciona la duración.'],
        ['(opcional)', '(optional)', '(opcional)'],
        ['Digite e pressione Enter', 'Type and press Enter', 'Escribe y pulsa Enter'],
        ['Até 8 tags. Use Enter ou vírgula para adicionar.', 'Up to 8 tags. Use Enter or a comma to add.', 'Hasta 8 etiquetas. Usa Enter o coma para añadir.'],
        ['Essa tag já foi adicionada.', 'That tag has already been added.', 'Esa etiqueta ya fue añadida.'],
        ['Limite de 8 tags atingido.', 'Limit of 8 tags reached.', 'Límite de 8 etiquetas alcanzado.'],
        ['Defina as informações e mensagens que serão compartilhadas.', 'Define the information and messages that will be shared.', 'Define la información y los mensajes que se compartirán.'],
        ['Mensagem principal', 'Main message', 'Mensaje principal'],
        ['A frase que aparece em destaque', 'The phrase shown prominently', 'La frase que aparece destacada'],
        ['Escreva a mensagem principal.', 'Write the main message.', 'Escribe el mensaje principal.'],
        ['Texto de apresentação', 'Introductory text', 'Texto de presentación'],
        ['Explique o tema em poucas linhas', 'Explain the topic in a few lines', 'Explica el tema en pocas líneas'],
        ['Escreva o texto de apresentação.', 'Write the introductory text.', 'Escribe el texto de presentación.'],
        ['Chamada para ação (CTA)', 'Call to action (CTA)', 'Llamada a la acción (CTA)'],
        ['Chamada para ação', 'Call to action', 'Llamada a la acción'],
        ['Ex.: Agende seu exame', 'E.g.: Book your exam', 'Ej.: Agenda tu examen'],
        ['Informe a chamada para ação.', 'Enter the call to action.', 'Indica la llamada a la acción.'],
        ['Fontes de referência', 'Reference sources', 'Fuentes de referencia'],
        ['Ex.: Ministério da Saúde, OMS', 'E.g.: Ministry of Health, WHO', 'Ej.: Ministerio de Salud, OMS'],
        ['Cite ao menos uma fonte.', 'Cite at least one source.', 'Cita al menos una fuente.'],
        ['Adicione os materiais que serão usados para informar e engajar o público.', 'Add the materials that will be used to inform and engage the audience.', 'Añade los materiales que se usarán para informar e involucrar al público.'],
        ['Peça principal do destaque', 'Main piece of the highlight', 'Pieza principal del destacado'],
        ['Enviar peça principal', 'Upload main piece', 'Subir pieza principal'],
        ['Envie a peça principal para continuar.', 'Upload the main piece to continue.', 'Sube la pieza principal para continuar.'],
        ['Remover peça principal', 'Remove main piece', 'Quitar pieza principal'],
        ['Materiais complementares', 'Supplementary materials', 'Materiales complementarios'],
        ['Adicionar mais materiais', 'Add more materials', 'Añadir más materiales'],
        ['Resumo do destaque', 'Highlight summary', 'Resumen del destacado'],
        ['Confira todas as informações antes de publicar.', 'Check all the information before publishing.', 'Revisa toda la información antes de publicar.'],
        ['Salvar alterações', 'Save changes', 'Guardar cambios'],
        ['Prévia do destaque', 'Highlight preview', 'Vista previa del destacado'],
        ['O texto de apresentação aparece aqui conforme você digita.', 'The introductory text appears here as you type.', 'El texto de presentación aparece aquí a medida que escribes.'],
        ['Dicas para seu destaque', 'Tips for your highlight', 'Consejos para tu destacado'],
        ['Destaques educativos ajudam a levar informação de qualidade para mulheres e jovens da nossa comunidade.', 'Educational highlights help bring quality information to women and young people in our community.', 'Los destacados educativos ayudan a llevar información de calidad a las mujeres y jóvenes de nuestra comunidad.'],
        ['Use linguagem simples e acolhedora.', 'Use simple, welcoming language.', 'Usa un lenguaje sencillo y acogedor.'],
        ['Baseie-se em fontes confiáveis (OMS, Ministério da Saúde).', 'Rely on reliable sources (WHO, Ministry of Health).', 'Básate en fuentes confiables (OMS, Ministerio de Salud).'],
        ['Inclua orientações práticas de prevenção e cuidado.', 'Include practical guidance on prevention and care.', 'Incluye orientaciones prácticas de prevención y cuidado.'],
        ['Respeite a diversidade e promova a inclusão.', 'Respect diversity and promote inclusion.', 'Respeta la diversidad y promueve la inclusión.'],
        ['Salvar as alterações?', 'Save the changes?', '¿Guardar los cambios?'],
        ['Publicar este destaque?', 'Publish this highlight?', '¿Publicar este destacado?'],
        ['O destaque será atualizado e as mudanças aparecem na hora.', 'The highlight will be updated and the changes appear immediately.', 'El destacado se actualizará y los cambios aparecen al instante.'],
        ['Ele ficará visível para o público selecionado assim que for publicado.', 'It will be visible to the selected audience as soon as it is published.', 'Será visible para el público seleccionado en cuanto se publique.'],
        ['Confirmar alterações', 'Confirm changes', 'Confirmar cambios'],
        ['Preencha os campos destacados.', 'Fill in the highlighted fields.', 'Rellena los campos resaltados.'],
        ['Destaque publicado.', 'Highlight published.', 'Destacado publicado.'],
        ['Destaque publicado com sucesso!', 'Highlight published successfully!', '¡Destacado publicado con éxito!'],
        ['Destaque atualizado com sucesso!', 'Highlight updated successfully!', '¡Destacado actualizado con éxito!'],
        ['Mensagem', 'Message', 'Mensaje'],
        ['Principal', 'Main', 'Principal'],
        ['Peça principal removida.', 'Main piece removed.', 'Pieza principal quitada.'],
        ['Material removido.', 'Material removed.', 'Material quitado.'],
        ['Deseja remover a peça principal?', 'Do you want to remove the main piece?', '¿Quieres quitar la pieza principal?'],
        ['Informações básicas', 'Basic information', 'Información básica'],
        ['Não foi possível salvar o destaque. Tente de novo.', 'Could not save the highlight. Please try again.', 'No se pudo guardar el destacado. Inténtalo de nuevo.'],
        ['A sessão expirou. Recarregue a página e tente de novo.', 'Your session has expired. Reload the page and try again.', 'La sesión expiró. Recarga la página e inténtalo de nuevo.'],
        ['Sem conexão com o servidor. Tente de novo.', 'No connection to the server. Please try again.', 'Sin conexión con el servidor. Inténtalo de nuevo.'],
        ['Informe o título do destaque.', 'Enter the highlight title.', 'Indica el título del destacado.'],
        ['Selecione o público.', 'Select the audience.', 'Selecciona el público.'],
        ['Duração inválida. Escolha uma das opções.', 'Invalid duration. Choose one of the options.', 'Duración no válida. Elige una de las opciones.'],
        ['A peça principal precisa ser uma imagem.', 'The main piece must be an image.', 'La pieza principal debe ser una imagen.'],
        ['A peça principal deve ser PNG, JPG ou WEBP.', 'The main piece must be PNG, JPG or WEBP.', 'La pieza principal debe ser PNG, JPG o WEBP.'],
        ['A peça principal deve ter no máximo 5 MB.', 'The main piece must be 5 MB or smaller.', 'La pieza principal debe pesar como máximo 5 MB.'],
        ['Envie no máximo 10 materiais complementares.', 'Upload at most 10 supplementary materials.', 'Sube como máximo 10 materiales complementarios.'],
        ['Material complementar inválido. Use imagem, PDF, áudio ou vídeo.', 'Invalid supplementary material. Use an image, PDF, audio or video.', 'Material complementario no válido. Usa imagen, PDF, audio o vídeo.'],
        ['Cada material complementar deve ter no máximo 10 MB.', 'Each supplementary material must be 10 MB or smaller.', 'Cada material complementario debe pesar como máximo 10 MB.'],

        // ----- Feedbacks -----
        ['Leia o que as pessoas enviaram sobre o Vênus e responda por e-mail.', 'Read what people sent about Vênus and reply by email.', 'Lee lo que las personas enviaron sobre Vênus y responde por correo electrónico.'],
        ['Total de feedbacks', 'Total feedback', 'Total de comentarios'],
        ['Aguardando resposta', 'Awaiting reply', 'Esperando respuesta'],
        ['Mostrar só os aguardando resposta', 'Show only awaiting reply', 'Mostrar solo los pendientes de respuesta'],
        ['Mostrar só os respondidos', 'Show only answered', 'Mostrar solo los respondidos'],
        ['Status do feedback', 'Feedback status', 'Estado del comentario'],
        ['Pesquisar feedbacks', 'Search feedback', 'Buscar comentarios'],
        ['Responder', 'Reply', 'Responder'],
        ['Nenhum feedback encontrado.', 'No feedback found.', 'No se encontró ningún comentario.'],
        ['Clique em um feedback para ler a mensagem completa e responder.', 'Click a feedback item to read the full message and reply.', 'Haz clic en un comentario para leer el mensaje completo y responder.'],
        ['Suporte Vênus', 'Vênus Support', 'Soporte Vênus'],
        ['Feedback anônimo: não há e-mail para enviar uma resposta.', 'Anonymous feedback: there is no email to send a reply to.', 'Comentario anónimo: no hay correo electrónico para enviar una respuesta.'],
        ['Agradecer', 'Thank', 'Agradecer'],
        ['Pedir detalhes', 'Ask for details', 'Pedir detalles'],
        ['Olá! Obrigada pelo seu feedback, vamos encaminhá-lo para a equipe responsável.', 'Hello! Thank you for your feedback, we will forward it to the team in charge.', '¡Hola! Gracias por tu comentario, lo enviaremos al equipo responsable.'],
        ['Olá! Estamos trabalhando nessa melhoria e avisaremos assim que estiver disponível.', 'Hello! We are working on this improvement and will let you know as soon as it is available.', '¡Hola! Estamos trabajando en esta mejora y te avisaremos en cuanto esté disponible.'],
        ['Olá! Pode nos enviar mais detalhes ou uma captura de tela?', 'Hello! Could you send us more details or a screenshot?', '¡Hola! ¿Puedes enviarnos más detalles o una captura de pantalla?'],
        ['Escreva sua resposta…', 'Write your reply…', 'Escribe tu respuesta…'],
        ['Resposta', 'Reply', 'Respuesta'],
        ['Enviar resposta', 'Send reply', 'Enviar respuesta'],
        ['Marcar como analisado', 'Mark as reviewed', 'Marcar como analizado'],
        ['Feedback marcado como analisado.', 'Feedback marked as reviewed.', 'Comentario marcado como analizado.'],
        ['Resposta enviada.', 'Reply sent.', 'Respuesta enviada.'],

        // ----- Suporte -----
        ['Buscar chamado…', 'Search ticket…', 'Buscar ticket…'],
        ['Buscar chamado', 'Search ticket', 'Buscar ticket'],
        ['Nenhum chamado.', 'No tickets.', 'Ningún ticket.'],
        ['Profissional removido', 'Professional removed', 'Profesional eliminado'],
        ['Marcar como resolvido', 'Mark as resolved', 'Marcar como resuelto'],
        [' Marcar como resolvido', ' Mark as resolved', ' Marcar como resuelto'],
        [' Reabrir', ' Reopen', ' Reabrir'],
        ['Reabrir', 'Reopen', 'Reabrir'],
        ['Nenhum chamado selecionado.', 'No ticket selected.', 'Ningún ticket seleccionado.'],
        ['Problema corrigido', 'Issue fixed', 'Problema corregido'],
        ['Pedir mais detalhes', 'Ask for more details', 'Pedir más detalles'],
        ['Digite sua resposta aqui…', 'Type your reply here…', 'Escribe tu respuesta aquí…'],
        ['Anexar', 'Attach', 'Adjuntar'],
        ['Ctrl + Enter envia', 'Ctrl + Enter sends', 'Ctrl + Enter envía'],
        ['Marcar como resolvido?', 'Mark as resolved?', '¿Marcar como resuelto?'],
        ['Reabrir chamado?', 'Reopen ticket?', '¿Reabrir el ticket?'],
        ['Você pode mudar isso depois, se precisar.', 'You can change this later if you need to.', 'Puedes cambiarlo después si lo necesitas.'],
        ['Chamado resolvido.', 'Ticket resolved.', 'Ticket resuelto.'],
        ['Chamado reaberto.', 'Ticket reopened.', 'Ticket reabierto.'],
        ['Chamados', 'Tickets', 'Tickets'],

        // ----- Perfil, editar perfil e alterar senha -----
        ['Localização não informada', 'Location not provided', 'Ubicación no informada'],
        ['Mudar senha', 'Change password', 'Cambiar contraseña'],
        ['Editar perfil', 'Edit profile', 'Editar perfil'],
        ['Contato', 'Contact', 'Contacto'],
        ['Localização', 'Location', 'Ubicación'],
        ['Excluir conta', 'Delete account', 'Eliminar cuenta'],
        ['Ao excluir, você perde o acesso ao painel e não poderá mais entrar com esta conta.', 'If you delete it, you lose access to the panel and will no longer be able to log in with this account.', 'Al eliminarla, pierdes el acceso al panel y ya no podrás entrar con esta cuenta.'],
        ['Excluir minha conta', 'Delete my account', 'Eliminar mi cuenta'],
        ['Informações pessoais', 'Personal information', 'Información personal'],
        ['Estado', 'State', 'Estado'],
        ['CEP', 'ZIP code', 'Código postal'],
        ['Atividade recente', 'Recent activity', 'Actividad reciente'],
        ['Nenhuma atividade registrada ainda.', 'No activity recorded yet.', 'Aún no hay actividad registrada.'],
        ['Deseja excluir sua conta?', 'Do you want to delete your account?', '¿Quieres eliminar tu cuenta?'],
        ['Você será desconectado e não poderá mais acessar o painel com esta conta.', 'You will be logged out and will no longer be able to access the panel with this account.', 'Se cerrará tu sesión y ya no podrás acceder al panel con esta cuenta.'],
        ['Atualize seus dados para manter o perfil em dia.', 'Update your details to keep your profile up to date.', 'Actualiza tus datos para mantener tu perfil al día.'],
        ['Confira os campos destacados e tente de novo.', 'Check the highlighted fields and try again.', 'Revisa los campos resaltados e inténtalo de nuevo.'],
        ['Como você aparece para a equipe.', 'How you appear to the team.', 'Cómo apareces para el equipo.'],
        ['Usado em relatórios e documentos oficiais.', 'Used in reports and official documents.', 'Se usa en informes y documentos oficiales.'],
        ['Estado (UF)', 'State', 'Estado (UF)'],
        ['Rua', 'Street', 'Calle'],
        ['Número', 'Number', 'Número'],
        ['Complemento', 'Address line 2', 'Complemento'],
        ['Mantenha o acesso ao painel protegido.', 'Keep access to the panel protected.', 'Mantén protegido el acceso al panel.'],
        ['As alterações só valem depois de salvar.', 'Changes only take effect after saving.', 'Los cambios solo se aplican después de guardar.'],
        ['Atualizou o perfil', 'Updated the profile', 'Actualizó el perfil'],
        ['Dados pessoais e endereço', 'Personal data and address', 'Datos personales y dirección'],
        ['Perfil atualizado com sucesso.', 'Profile updated successfully.', 'Perfil actualizado con éxito.'],
        ['Alterou a senha', 'Changed the password', 'Cambió la contraseña'],
        ['Senha de acesso ao painel', 'Panel access password', 'Contraseña de acceso al panel'],
        ['Saiu de todos os dispositivos', 'Logged out of all devices', 'Cerró sesión en todos los dispositivos'],
        ['Todas as sessões foram encerradas', 'All sessions were ended', 'Se cerraron todas las sesiones'],
        ['Publicou conteúdo', 'Published content', 'Publicó contenido'],
        ['Salvou rascunho de conteúdo', 'Saved a content draft', 'Guardó un borrador de contenido'],
        ['Excluiu conteúdo', 'Deleted content', 'Eliminó contenido'],
        ['Publicou destaque sazonal', 'Published a seasonal highlight', 'Publicó un destacado de temporada'],
        ['Editou destaque sazonal', 'Edited a seasonal highlight', 'Editó un destacado de temporada'],
        ['Resolveu denúncia', 'Resolved a report', 'Resolvió una denuncia'],
        ['Reabriu denúncia', 'Reopened a report', 'Reabrió una denuncia'],
        ['Suspendeu conta', 'Suspended an account', 'Suspendió una cuenta'],
        ['Reativou conta', 'Reactivated an account', 'Reactivó una cuenta'],
        ['Aprovou cadastro profissional', 'Approved a professional registration', 'Aprobó un registro profesional'],
        ['Pediu reenvio de documentos', 'Requested document resubmission', 'Solicitó el reenvío de documentos'],
        ['Reprovou cadastro profissional', 'Rejected a professional registration', 'Rechazó un registro profesional'],
        ['Alterar senha', 'Change password', 'Cambiar contraseña'],
        ['Escolha uma senha forte para proteger o seu acesso ao painel.', 'Choose a strong password to protect your access to the panel.', 'Elige una contraseña segura para proteger tu acceso al panel.'],
        ['Definir nova senha', 'Set a new password', 'Definir nueva contraseña'],
        ['Informe a senha atual e escolha a nova.', 'Enter your current password and choose the new one.', 'Introduce la contraseña actual y elige la nueva.'],
        ['Senha atual', 'Current password', 'Contraseña actual'],
        ['Nova senha', 'New password', 'Nueva contraseña'],
        ['Confirmar nova senha', 'Confirm new password', 'Confirmar nueva contraseña'],
        ['Requisitos da senha', 'Password requirements', 'Requisitos de la contraseña'],
        ['Mínimo de 8 caracteres', 'At least 8 characters', 'Mínimo de 8 caracteres'],
        ['Uma letra maiúscula', 'One uppercase letter', 'Una letra mayúscula'],
        ['Uma letra minúscula', 'One lowercase letter', 'Una letra minúscula'],
        ['Um número', 'One number', 'Un número'],
        ['Um caractere especial (ex.: ! @ # $)', 'One special character (e.g.: ! @ # $)', 'Un carácter especial (ej.: ! @ # $)'],
        ['Força da senha', 'Password strength', 'Seguridad de la contraseña'],
        ['A nova senha precisa ser diferente da atual. Depois de salvar, você continua conectada.', 'The new password must be different from the current one. After saving, you stay logged in.', 'La nueva contraseña debe ser distinta de la actual. Después de guardar, sigues conectada.'],
        ['A senha só muda depois de salvar.', 'The password only changes after saving.', 'La contraseña solo cambia después de guardar.'],
        ['Salvar nova senha', 'Save new password', 'Guardar nueva contraseña'],
        ['Senha alterada com sucesso.', 'Password changed successfully.', 'Contraseña cambiada con éxito.'],
        ['Informe a sua senha atual.', 'Enter your current password.', 'Introduce tu contraseña actual.'],
        ['Informe a nova senha.', 'Enter the new password.', 'Introduce la nueva contraseña.'],
        ['A confirmação não é igual à nova senha.', 'The confirmation does not match the new password.', 'La confirmación no coincide con la nueva contraseña.'],
        ['A nova senha não atende a todos os requisitos.', 'The new password does not meet all the requirements.', 'La nueva contraseña no cumple todos los requisitos.'],
        ['Senha atual incorreta.', 'Current password is incorrect.', 'La contraseña actual es incorrecta.'],
        ['Não foi possível salvar a nova senha. Tente novamente.', 'Could not save the new password. Please try again.', 'No se pudo guardar la nueva contraseña. Inténtalo de nuevo.'],
        ['Campo nome obrigatório.', 'The name field is required.', 'El campo de nombre es obligatorio.'],
        ['Esse e-mail já está cadastrado.', 'This email is already registered.', 'Este correo electrónico ya está registrado.'],
        ['Informe o telefone com DDD. Ex: 11 99999-9999.', 'Enter the phone number with area code. E.g.: 11 99999-9999.', 'Introduce el teléfono con código de área. Ej.: 11 99999-9999.'],
        ['Estado inválido. Escolha uma das opções.', 'Invalid state. Choose one of the options.', 'Estado no válido. Elige una de las opciones.'],
        ['Informe o CEP com 8 números. Ex: 01100-000.', 'Enter the ZIP code with 8 digits. E.g.: 01100-000.', 'Introduce el código postal con 8 números. Ej.: 01100-000.'],

        // ----- Configurações -----
        ['Gerencie sua conta, segurança e preferências.', 'Manage your account, security and preferences.', 'Gestiona tu cuenta, seguridad y preferencias.'],
        ['Seções de configurações', 'Settings sections', 'Secciones de configuración'],
        ['Segurança', 'Security', 'Seguridad'],
        ['Aparência', 'Appearance', 'Apariencia'],
        ['Zona de risco', 'Danger zone', 'Zona de riesgo'],
        ['Dados de acesso e dispositivos conectados.', 'Access details and connected devices.', 'Datos de acceso y dispositivos conectados.'],
        ['E-mail de login', 'Login email', 'Correo de inicio de sesión'],
        ['Recomendamos trocar a cada 90 dias.', 'We recommend changing it every 90 days.', 'Recomendamos cambiarla cada 90 días.'],
        ['Sessões ativas', 'Active sessions', 'Sesiones activas'],
        ['Esta sessão', 'This session', 'Esta sesión'],
        ['Encerrar', 'End', 'Cerrar'],
        ['Sessão encerrada.', 'Session ended.', 'Sesión cerrada.'],
        ['Verificação em duas etapas, obrigatória para Admin.', 'Two-step verification, mandatory for Admin.', 'Verificación en dos pasos, obligatoria para Admin.'],
        ['Autenticação de dois fatores', 'Two-factor authentication', 'Autenticación de dos factores'],
        ['Não pode ser desativada no papel Admin.', 'Cannot be turned off for the Admin role.', 'No se puede desactivar en el rol Admin.'],
        ['E-mail para envio do código', 'Email to receive the code', 'Correo para el envío del código'],
        ['Telefone para envio do código', 'Phone to receive the code', 'Teléfono para el envío del código'],
        ['Tema e idioma do painel.', 'Panel theme and language.', 'Tema e idioma del panel.'],
        ['Tema', 'Theme', 'Tema'],
        ['Claro', 'Light', 'Claro'],
        ['Escuro', 'Dark', 'Oscuro'],
        ['Sistema', 'System', 'Sistema'],
        ['Idioma', 'Language', 'Idioma'],
        ['Preferência salva.', 'Preference saved.', 'Preferencia guardada.'],
        ['Alterações salvas (demonstração).', 'Changes saved (demo).', 'Cambios guardados (demostración).'],
        ['Ações de alto impacto, pedimos confirmação.', 'High-impact actions, we ask for confirmation.', 'Acciones de alto impacto, pedimos confirmación.'],
        ['Sair de todos os dispositivos', 'Log out of all devices', 'Cerrar sesión en todos los dispositivos'],
        ['Encerra todas as sessões, inclusive esta. Você precisará entrar de novo.', 'Ends all sessions, including this one. You will need to log in again.', 'Cierra todas las sesiones, incluida esta. Tendrás que iniciar sesión de nuevo.'],
        ['Sair de todos', 'Log out of all', 'Cerrar todas'],
        ['Sair de todos os dispositivos?', 'Log out of all devices?', '¿Cerrar sesión en todos los dispositivos?'],
        ['Todas as sessões serão encerradas, inclusive esta.', 'All sessions will be ended, including this one.', 'Se cerrarán todas las sesiones, incluida esta.'],

        // ----- Relatórios -----
        ['Últimos 30 dias', 'Last 30 days', 'Últimos 30 días'],
        ['Últimos 90 dias', 'Last 90 days', 'Últimos 90 días'],
        ['Último ano', 'Last year', 'Último año'],
        ['Pendências para analisar', 'Items to review', 'Pendientes por analizar'],
        ['Maior pendência', 'Largest backlog', 'Mayor pendiente'],
        ['Variação de cadastros', 'Change in registrations', 'Variación de registros'],
        ['Cadastros, denúncias e chamados aguardando resposta', 'Registrations, reports and tickets awaiting a reply', 'Registros, denuncias y tickets esperando respuesta'],
        ['Novos cadastros', 'New registrations', 'Nuevos registros'],
        ['Usuárias e profissionais no período', 'Users and professionals in the period', 'Usuarias y profesionales en el período'],
        ['Verificação dos cadastros', 'Registration verification', 'Verificación de los registros'],
        ['Situação dos profissionais cadastrados', 'Status of registered professionals', 'Situación de los profesionales registrados'],
        ['Relatório de usuárias', 'User report', 'Informe de usuarias'],
        ['Usuárias cadastradas', 'Registered users', 'Usuarias registradas'],
        ['Faixa etária mais comum', 'Most common age group', 'Rango de edad más común'],
        ['Variação no período', 'Change in the period', 'Variación en el período'],
        ['Idade das usuárias cadastradas', 'Age of registered users', 'Edad de las usuarias registradas'],
        ['Ativas, suspensas e excluídas', 'Active, suspended and deleted', 'Activas, suspendidas y eliminadas'],
        ['Região', 'Region', 'Región'],
        ['Onde as usuárias estão', 'Where users are', 'Dónde están las usuarias'],
        ['Norte', 'North', 'Norte'],
        ['Nordeste', 'Northeast', 'Nordeste'],
        ['Centro-Oeste', 'Central-West', 'Centro-Oeste'],
        ['Sudeste', 'Southeast', 'Sudeste'],
        ['Sul', 'South', 'Sur'],
        ['Serviços mais utilizados', 'Most used services', 'Servicios más utilizados'],
        ['Acessos a cada serviço do aplicativo', 'Accesses to each app service', 'Accesos a cada servicio de la aplicación'],
        ['Serviço', 'Service', 'Servicio'],
        ['Acessos', 'Accesses', 'Accesos'],
        ['Comunidade', 'Community', 'Comunidad'],
        ['Informativos sobre os serviços que o SUS oferece', 'Information about the services offered by the SUS', 'Información sobre los servicios que ofrece el SUS'],
        ['Diário', 'Diary', 'Diario'],
        ['Usuárias cadastradas ao longo do tempo', 'Registered users over time', 'Usuarias registradas a lo largo del tiempo'],
        ['Até 17 anos', 'Up to 17 years', 'Hasta 17 años'],
        ['Mais de 60 anos', 'Over 60 years', 'Más de 60 años'],
        ['Relatório de profissionais', 'Professional report', 'Informe de profesionales'],
        ['Profissionais cadastrados', 'Registered professionals', 'Profesionales registrados'],
        ['Categoria mais comum', 'Most common category', 'Categoría más común'],
        ['Categoria profissional', 'Professional category', 'Categoría profesional'],
        ['Áreas de atuação dos profissionais', 'Professionals’ areas of practice', 'Áreas de actuación de los profesionales'],
        ['Verificação do cadastro', 'Registration verification', 'Verificación del registro'],
        ['Situação da análise dos cadastros', 'Status of registration reviews', 'Estado del análisis de los registros'],
        ['Conselhos dos profissionais', 'Professionals’ councils', 'Consejos de los profesionales'],
        ['Profissionais cadastrados ao longo do tempo', 'Registered professionals over time', 'Profesionales registrados a lo largo del tiempo'],
        ['Psicologo', 'Psychologist', 'Psicólogo'],
        ['Psicólogo', 'Psychologist', 'Psicólogo'],
        ['Relatório de atendimento', 'Support report', 'Informe de atención'],
        ['Chamados abertos', 'Open tickets', 'Tickets abiertos'],
        ['Situação mais comum', 'Most common status', 'Situación más común'],
        ['Taxa de resolução', 'Resolution rate', 'Tasa de resolución'],
        ['Situação dos chamados', 'Ticket status', 'Estado de los tickets'],
        ['Como estão os chamados do suporte', 'How the support tickets are doing', 'Cómo van los tickets de soporte'],
        ['Assuntos dos chamados', 'Ticket subjects', 'Asuntos de los tickets'],
        ['Assuntos mais comuns', 'Most common subjects', 'Asuntos más comunes'],
        ['Chamados ao longo do tempo', 'Tickets over time', 'Tickets a lo largo del tiempo'],
        ['Chamados abertos pelos profissionais', 'Tickets opened by professionals', 'Tickets abiertos por los profesionales'],
        ['Fórum publicação', 'Forum post', 'Publicación del foro'],
        ['Fórum resposta', 'Forum reply', 'Respuesta del foro'],
        ['Perfil profissional', 'Professional profile', 'Perfil profesional'],
        ['Relatório de denúncias', 'Reports report', 'Informe de denuncias'],
        ['Motivo mais frequente', 'Most frequent reason', 'Motivo más frecuente'],
        ['Motivos mais citados', 'Most cited reasons', 'Motivos más citados'],
        ['Denúncias por status', 'Reports by status', 'Denuncias por estado'],
        ['Situação atual', 'Current status', 'Situación actual'],
        ['Denúncias por origem', 'Reports by origin', 'Denuncias por origen'],
        ['Onde aconteceram', 'Where they happened', 'Dónde ocurrieron'],
        ['Indicador', 'Indicator', 'Indicador'],
        ['Valor', 'Value', 'Valor'],
        ['Quantidade', 'Quantity', 'Cantidad'],
        ['Conteúdos publicados', 'Published content', 'Contenidos publicados'],
        ['Alcance', 'Reach', 'Alcance'],
        ['conteúdo publicado', 'published content item', 'contenido publicado'],
        ['conteúdos publicados', 'published content items', 'contenidos publicados'],
        ['Gerador de PDF indisponível. Verifique a conexão.', 'PDF generator unavailable. Check your connection.', 'Generador de PDF no disponible. Verifica la conexión.'],
        ['PDF gerado com sucesso.', 'PDF generated successfully.', 'PDF generado con éxito.'],
        ['Planilha gerada com sucesso.', 'Spreadsheet generated successfully.', 'Hoja de cálculo generada con éxito.'],
        ['Gráfico de linhas', 'Line chart', 'Gráfico de líneas'],
        ['Gerado em', 'Generated on', 'Generado el'],
        ['página', 'page', 'página'],
        ['de', 'of', 'de'],
        ['de alcance', 'reach', 'de alcance'],

        // ----- Textos que ficam em e-mails, sistema e erros -----
        ['Falha ao enviar e-mail da decisão de cadastro', 'Failed to send the registration decision email', 'Error al enviar el correo de la decisión del registro'],
        ['Server Error', 'Server Error', 'Error del servidor'],
        ['Erro do servidor', 'Server error', 'Error del servidor'],
        ['Descrição', 'Description', 'Descripción']
    ];

    /* ---------------------------------------------------------
       Textos que mudam no meio (nomes, números, datas...).
       $1 = trecho copiado igual; {1} = trecho copiado e também traduzido
       --------------------------------------------------------- */
    var UNIDADES = {
        'segundo': ['second', 'segundo'], 'segundos': ['seconds', 'segundos'],
        'minuto': ['minute', 'minuto'], 'minutos': ['minutes', 'minutos'],
        'hora': ['hour', 'hora'], 'horas': ['hours', 'horas'],
        'dia': ['day', 'día'], 'dias': ['days', 'días'],
        'semana': ['week', 'semana'], 'semanas': ['weeks', 'semanas'],
        'mês': ['month', 'mes'], 'meses': ['months', 'meses'],
        'ano': ['year', 'año'], 'anos': ['years', 'años']
    };
    var DIAS_SEMANA = {
        'Segunda-feira': ['Monday', 'Lunes'], 'Terça-feira': ['Tuesday', 'Martes'],
        'Quarta-feira': ['Wednesday', 'Miércoles'], 'Quinta-feira': ['Thursday', 'Jueves'],
        'Sexta-feira': ['Friday', 'Viernes'], 'Sábado': ['Saturday', 'Sábado'],
        'Domingo': ['Sunday', 'Domingo']
    };
    var DIAS_SEMANA_EN = {
        'Monday': 'Lunes', 'Tuesday': 'Martes', 'Wednesday': 'Miércoles', 'Thursday': 'Jueves',
        'Friday': 'Viernes', 'Saturday': 'Sábado', 'Sunday': 'Domingo'
    };
    var UNIDADES_EN = { 'second': 'segundo', 'minute': 'minuto', 'hour': 'hora', 'day': 'día', 'week': 'semana', 'month': 'mes', 'year': 'año' };

    var PADROES = [
        // Datas e horas
        [/^(\d{2}\/\d{2}\/\d{4}) às (\d{2}:\d{2})$/, '$1 at $2', '$1 a las $2'],
        [/^(\d{2}\/\d{2}\/\d{4}) \u00e0s (\d{2}:\d{2})$/, '$1 at $2', '$1 a las $2'],
        [/^(.+) · (agora|ontem|hoje|há .+)$/, '{1} · {2}', '{1} · {2}'],
        [/^(Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado|Domingo), (.+) \((.+)\)$/, '{1}, $2 ({3})', '{1}, $2 ({3})'],
        [/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (.+) \((.+)\)$/, null, '{1}, $2 ({3})'],
        [/^(\d+) (segundos?|minutos?|horas?|dias?|semanas?|mês|meses|anos?)$/, '$1 {2}', '$1 {2}'],
        [/^há (\d+) (segundos?|minutos?|horas?|dias?|semanas?|mês|meses|anos?)$/, '$1 {2} ago', 'hace $1 {2}'],
        [/^há (um|uma) (segundo|minuto|hora|dia|semana|mês|ano)$/, '1 {2} ago', 'hace 1 {2}'],
        [/^(\d+) ((?:second|minute|hour|day|week|month|year)s?) ago$/, null, 'hace $1 {2}'],
        [/^an? ((?:second|minute|hour|day|week|month|year))s? ago$/, null, 'hace 1 {1}'],
        [/^Últimos (\d+) dias$/, 'Last $1 days', 'Últimos $1 días'],
        [/^(\d+) dias$/, '$1 days', '$1 días'],
        [/^(\d+) dia$/, '$1 day', '$1 día'],
        [/^(\d+) anos$/, '$1 years', '$1 años'],
        [/^(\d+) a (\d+) anos$/, '$1 to $2 years', '$1 a $2 años'],
        [/^\+(\d+) nos últimos (\d+) dias$/, '+$1 in the last $2 days', '+$1 en los últimos $2 días'],
        [/^Total acumulado de usuárias e profissionais nos últimos (\d+) dias$/, 'Cumulative total of users and professionals in the last $1 days', 'Total acumulado de usuarias y profesionales en los últimos $1 días'],
        [/^(\d+) min$/, '$1 min', '$1 min'],
        [/^(\d+) min de leitura$/, '$1 min read', '$1 min de lectura'],
        [/^(\d+) palavras?$/, '$1 words', '$1 palabras'],

        // Painel
        [/^Olá, (.+)!$/, 'Hello, $1!', '¡Hola, $1!'],
        [/^Mostrando (\d+)[–-](\d+) de (\d+)$/, 'Showing $1–$2 of $3', 'Mostrando $1–$2 de $3'],
        [/^(\d+) (segundos?|minutos?|horas?|dias?|semanas?|mês|meses|anos?) atrás$/, '$1 {2} ago', 'hace $1 {2}'],
        [/^(Conteúdos? aguardando revisão) · (.+)$/, '{1} · {2}', '{1} · {2}'],
        [/^(\d+ artigos?) e (\d+ vídeos?)$/, '{1} and {2}', '{1} y {2}'],
        [/^1 artigo$/, '1 article', '1 artículo'],
        [/^(\d+) artigos$/, '$1 articles', '$1 artículos'],
        [/^1 vídeo$/, '1 video', '1 vídeo'],
        [/^(\d+) vídeos$/, '$1 videos', '$1 vídeos'],
        [/^(.+) · (.+) · cadastrado em (.+)$/, '$1 · $2 · registered on $3', '$1 · $2 · registrado el $3'],
        [/^(.+) · cadastrado em (.+)$/, '$1 · registered on $2', '$1 · registrado el $2'],
        [/^Cadastro em (.+)$/, 'Registered on $1', 'Registro el $1'],
        [/^Aprovar (.+)\?$/, 'Approve $1?', '¿Aprobar a $1?'],
        [/^Remover (.+)$/, 'Remove $1', 'Quitar $1'],
        [/^Selecionar (.+)$/, 'Select $1', 'Seleccionar $1'],
        [/^(\d+) selecionados?$/, '$1 selected', '$1 seleccionados'],
        [/^(\d+) de (\d+) pendentes$/, '$1 of $2 pending', '$1 de $2 pendientes'],
        [/^(\d+) de (\d+) usuários$/, '$1 of $2 users', '$1 de $2 usuarios'],
        [/^(\d+) de (\d+) critérios verificados$/, '$1 of $2 criteria checked', '$1 de $2 criterios verificados'],
        [/^Faltam (\d+) itens do checklist para liberar a aprovação\.$/, '$1 checklist items left to enable approval.', 'Faltan $1 elementos de la lista para habilitar la aprobación.'],
        [/^Situação: (.+)\.$/, 'Status: {1}.', 'Situación: {1}.'],
        [/^Cadastros de profissionais - (.+)$/, 'Professional registrations - {1}', 'Registros de profesionales - {1}'],
        [/^(.+) - Vênus$/, '{1} - Vênus', '{1} - Vênus'],
        [/^Voltar para (.+)$/, 'Back to {1}', 'Volver a {1}'],

        // Avisos com nome, e-mail ou número no meio
        [/^Resposta enviada para (.+)\.$/, 'Reply sent to $1.', 'Respuesta enviada a $1.'],
        [/^Aberta em (.+) por (.+)$/, 'Opened on $1 by $2', 'Abierta el $1 por $2'],
        [/^Aberta em (.+)$/, 'Opened on $1', 'Abierta el $1'],
        [/^O motivo é enviado por e-mail para (.+)\.$/, 'The reason is sent by email to $1.', 'El motivo se envía por correo electrónico a $1.'],
        [/^O motivo e o link para reenviar são enviados por e-mail para (.+)\.$/, 'The reason and the link to resubmit are sent by email to $1.', 'El motivo y el enlace para reenviar se envían por correo electrónico a $1.'],
        [/^Salvo, mas (\d+) e-mail\(s\) não puderam ser enviados\.$/, 'Saved, but $1 email(s) could not be sent.', 'Guardado, pero no se pudieron enviar $1 correo(s).'],
        [/^Erro do servidor: (.+)$/, 'Server error: $1', 'Error del servidor: $1'],
        [/^(.+) perde o acesso até ser reativada\.$/, '$1 loses access until reactivated.', '$1 pierde el acceso hasta ser reactivada.'],
        [/^(.+) ficará sem acesso ao aplicativo até a conta ser reativada\.$/, '$1 will have no access to the app until the account is reactivated.', '$1 se quedará sin acceso a la aplicación hasta que se reactive la cuenta.'],
        [/^(.+) voltará a ter acesso ao aplicativo\.$/, '$1 will have access to the app again.', '$1 volverá a tener acceso a la aplicación.'],
        [/^Deseja remover "(.+)"\?$/, 'Do you want to remove "$1"?', '¿Quieres quitar "$1"?'],
        [/^Deseja aprovar e publicar "(.+)"\?$/, 'Do you want to approve and publish "$1"?', '¿Quieres aprobar y publicar "$1"?'],
        [/^Deseja recusar "(.+)"\?$/, 'Do you want to decline "$1"?', '¿Quieres rechazar "$1"?'],
        [/^Deseja reabrir a denúncia (.+)\?$/, 'Do you want to reopen report $1?', '¿Quieres reabrir la denuncia $1?'],
        [/^Deseja marcar a denúncia (.+) como resolvida\?$/, 'Do you want to mark report $1 as resolved?', '¿Quieres marcar la denuncia $1 como resuelta?'],
        [/^Erro na página "(.+)":?$/, 'Error on page "$1":', 'Error en la página "$1":'],
        [/^Fontes: (.+)$/, 'Sources: $1', 'Fuentes: $1'],
        [/^ID (.+) -$/, 'ID $1 -', 'ID $1 -'],
        [/^Conta de (.+)$/, 'Account of $1', 'Cuenta de $1'],
        [/^Denúncia (DE\d+) · (.+)$/, 'Report $1 · {2}', 'Denuncia $1 · {2}'],
        [/^Publicado em (.+)$/, 'Published on $1', 'Publicado el $1'],
        [/^Enviado em (.+)$/, 'Submitted on $1', 'Enviado el $1'],
        [/^Recusado em (.+)$/, 'Declined on $1', 'Rechazado el $1'],
        [/^Editado em (.+)$/, 'Edited on $1', 'Editado el $1'],
        [/^([\d.,]+) visualizações$/, '$1 views', '$1 visualizaciones'],
        [/^(.+) · por (.+)$/, '{1} · by $2', '{1} · por $2'],
        [/^O título deve ter no máximo (\d+) caracteres\.$/, 'The title must be at most $1 characters.', 'El título debe tener como máximo $1 caracteres.'],
        [/^O texto deve ter no máximo (\d+) caracteres\.$/, 'The text must be at most $1 characters.', 'El texto debe tener como máximo $1 caracteres.'],
        [/^As fontes devem ter no máximo (\d+) caracteres\.$/, 'The sources must be at most $1 characters.', 'Las fuentes deben tener como máximo $1 caracteres.'],
        [/^O nome deve ter no mínimo (\d+) letras\.$/, 'The name must be at least $1 characters.', 'El nombre debe tener al menos $1 letras.'],
        [/^O nome deve ter no máximo (\d+) caracteres\.$/, 'The name must be at most $1 characters.', 'El nombre debe tener como máximo $1 caracteres.'],
        [/^O e-mail deve ter no máximo (\d+) caracteres\.$/, 'The email must be at most $1 characters.', 'El correo electrónico debe tener como máximo $1 caracteres.'],
        [/^A nova senha deve ter no mínimo (\d+) caracteres\.$/, 'The new password must be at least $1 characters.', 'La nueva contraseña debe tener al menos $1 caracteres.'],
        [/^A nova senha deve ter no máximo (\d+) caracteres\.$/, 'The new password must be at most $1 characters.', 'La nueva contraseña debe tener como máximo $1 caracteres.'],
        [/^O (país|número|complemento) deve ter no máximo (\d+) caracteres\.$/, 'The $1 must be at most $2 characters.', 'El campo $1 debe tener como máximo $2 caracteres.'],
        [/^A (cidade|rua) deve ter no máximo (\d+) caracteres\.$/, 'The $1 must be at most $2 characters.', 'El campo $1 debe tener como máximo $2 caracteres.'],
        [/^A justificativa pode ter no máximo (\d+) caracteres\.$/, 'The reason can be at most $1 characters.', 'La justificación puede tener como máximo $1 caracteres.'],
        [/^(\d+) a (\d+) anos$/, '$1 to $2 years', '$1 a $2 años'],
        [/^(\d+) \+ anos$/, '$1+ years', '$1+ años']
    ];

    /* ---------------------------------------------------------
       Motor de tradução
       --------------------------------------------------------- */
    var MAPA = {};
    for (var i = 0; i < TEXTOS.length; i++) {
        if (MAPA[TEXTOS[i][0]] === undefined) {
            MAPA[TEXTOS[i][0]] = TEXTOS[i];
        }
    }

    // Traduz unidades como "horas" ou "Quarta-feira" que aparecem dentro dos padrões
    function traduzirParte(texto) {
        if (UNIDADES[texto]) {
            return UNIDADES[texto][indice - 1];
        }
        if (DIAS_SEMANA[texto]) {
            return DIAS_SEMANA[texto][indice - 1];
        }
        if (DIAS_SEMANA_EN[texto]) {
            return DIAS_SEMANA_EN[texto];
        }
        var m = texto.match(/^(second|minute|hour|day|week|month|year)s?$/);
        if (m && UNIDADES_EN[m[1]]) {
            var base = UNIDADES_EN[m[1]];
            return /s$/.test(texto) ? (base === 'mes' ? 'meses' : base + 's') : base;
        }
        return traduzirTexto(texto);
    }

    function montar(modelo, grupos) {
        return modelo.replace(/\$(\d)|\{(\d)\}/g, function (todo, cru, traduzido) {
            if (cru) {
                return grupos[Number(cru)] || '';
            }
            return traduzirParte(grupos[Number(traduzido)] || '');
        });
    }

    function traduzirTexto(texto) {
        var nucleo = texto;
        if (MAPA[nucleo]) {
            return MAPA[nucleo][indice];
        }
        for (var p = 0; p < PADROES.length; p++) {
            var achou = PADROES[p][0].exec(nucleo);
            if (achou) {
                var modelo = PADROES[p][indice];
                if (modelo) {
                    return montar(modelo, achou);
                }
            }
        }
        return texto;
    }

    // Traduz um texto qualquer, mantendo os espaços e quebras de linha das pontas
    function traduzir(texto) {
        if (atual === 'pt-BR' || typeof texto !== 'string' || !texto) {
            return texto;
        }
        var partes = /^(\s*)([\s\S]*?)(\s*)$/.exec(texto);
        var nucleo = partes[2].replace(/\s+/g, ' ');
        if (!nucleo) {
            return texto;
        }
        var novo = traduzirTexto(nucleo);
        if (novo === nucleo) {
            return texto;
        }
        return partes[1] + novo + partes[3];
    }

    // Para os outros arquivos .js: t('Texto em português') devolve o texto no idioma escolhido
    window.t = traduzir;

    /* ---------------------------------------------------------
       Troca os textos da página
       --------------------------------------------------------- */
    var ATRIBUTOS = ['placeholder', 'title', 'aria-label', 'alt'];
    var IGNORAR = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };

    function traduzirNo(no) {
        if (no.nodeType === 3) {
            var pai = no.parentNode;
            if (pai && IGNORAR[pai.nodeName]) {
                return;
            }
            var novo = traduzir(no.nodeValue);
            if (novo !== no.nodeValue) {
                no.nodeValue = novo;
            }
            return;
        }

        if (no.nodeType !== 1 || IGNORAR[no.nodeName] || no.hasAttribute('data-sem-traducao')) {
            return;
        }

        for (var a = 0; a < ATRIBUTOS.length; a++) {
            traduzirAtributo(no, ATRIBUTOS[a]);
        }

        // Botões de envio mostram o texto no "value"
        if (no.nodeName === 'INPUT' && (no.type === 'submit' || no.type === 'button')) {
            traduzirAtributo(no, 'value');
        }

        for (var f = no.firstChild; f; f = f.nextSibling) {
            traduzirNo(f);
        }
    }

    function traduzirAtributo(elemento, nome) {
        var valor = elemento.getAttribute(nome);
        if (valor) {
            var novo = traduzir(valor);
            if (novo !== valor) {
                elemento.setAttribute(nome, novo);
            }
        }
    }

    function traduzirPagina() {
        if (document.title) {
            var titulo = traduzir(document.title);
            if (titulo !== document.title) {
                document.title = titulo;
            }
        }
        if (document.body) {
            traduzirNo(document.body);
        }
    }

    // Seletor "Idioma" de Configurações > Aparência
    function ligarSeletor() {
        var seletor = document.getElementById('cfg-idioma');
        if (!seletor) {
            return;
        }

        seletor.value = atual;
        seletor.addEventListener('change', function () {
            try {
                localStorage.setItem(CHAVE, seletor.value);
                sessionStorage.setItem(CHAVE_AVISO, '1');
            } catch (erro) { /* sem localStorage: o idioma vale só até recarregar */ }

            // Recarrega na aba Aparência para o site inteiro aparecer no novo idioma
            location.hash = 'aparencia';
            location.reload();
        });

        // Depois de recarregar: avisa que a preferência foi salva (já no novo idioma)
        var avisar = false;
        try {
            avisar = sessionStorage.getItem(CHAVE_AVISO) === '1';
            sessionStorage.removeItem(CHAVE_AVISO);
        } catch (erro) { /* ignora */ }

        if (avisar && typeof mostrarToast === 'function') {
            mostrarToast(document.getElementById('cfg-toast'), traduzir('Preferência salva.'));
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        traduzirPagina();
        ligarSeletor();

        if (atual === 'pt-BR' || !window.MutationObserver) {
            return;
        }

        // Textos que o JavaScript coloca na tela depois (avisos, pop-ups, listas...)
        new MutationObserver(function (mudancas) {
            for (var m = 0; m < mudancas.length; m++) {
                var mudanca = mudancas[m];

                if (mudanca.type === 'childList') {
                    for (var n = 0; n < mudanca.addedNodes.length; n++) {
                        traduzirNo(mudanca.addedNodes[n]);
                    }
                } else if (mudanca.type === 'characterData') {
                    traduzirNo(mudanca.target);
                } else if (mudanca.type === 'attributes') {
                    traduzirAtributo(mudanca.target, mudanca.attributeName);
                }
            }
        }).observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ATRIBUTOS
        });
    });
})();
