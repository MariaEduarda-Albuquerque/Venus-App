CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `categorias` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `codtipocategoria` (
  `codTipoCategoria` int(10) UNSIGNED NOT NULL,
  `nomeTipoCategoria` varchar(60) NOT NULL,
  `descricaoTipoCategoria` varchar(255) DEFAULT NULL,
  `sensivel` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notifications` (
  `id` char(36) NOT NULL,
  `type` varchar(255) NOT NULL,
  `notifiable_type` varchar(255) NOT NULL,
  `notifiable_id` bigint(20) UNSIGNED NOT NULL,
  `data` text NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbadmin` (
  `codAdmin` int(10) UNSIGNED NOT NULL,
  `nomeAdmin` varchar(120) NOT NULL,
  `emailAdmin` varchar(150) NOT NULL,
  `telAdmin` varchar(14) DEFAULT NULL,
  `paisAdmin` varchar(60) DEFAULT NULL,
  `cidadeAdmin` varchar(100) DEFAULT NULL,
  `ufAdmin` char(2) DEFAULT NULL,
  `cepAdmin` varchar(10) DEFAULT NULL,
  `nrFiscalAdmin` varchar(20) DEFAULT NULL,
  `temaAdmin` enum('claro','escuro','sistema') NOT NULL DEFAULT 'sistema',
  `senhaAdmin` varchar(255) NOT NULL,
  `codPapel` tinyint(3) UNSIGNED NOT NULL,
  `duasEtapasAtiva` tinyint(4) NOT NULL DEFAULT 0,
  `statusConta` enum('ativa','suspensa') NOT NULL DEFAULT 'ativa',
  `dataCadastro` datetime NOT NULL DEFAULT current_timestamp(),
  `codpostalAdmin` varchar(8) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbatendimento` (
  `codAtendimento` int(10) UNSIGNED NOT NULL,
  `codProfissionalSaude` int(10) UNSIGNED NOT NULL,
  `codUsuaria` int(10) UNSIGNED NOT NULL,
  `tipoAtendimento` enum('agendada','duvida_rapida') NOT NULL,
  `tempoRespostaMinutos` int(10) UNSIGNED DEFAULT NULL,
  `avaliacao` tinyint(3) UNSIGNED DEFAULT NULL,
  `dataCadastro` datetime NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbavaliacaoconsulta` (
  `codConsulta` int(10) UNSIGNED NOT NULL,
  `nota` tinyint(3) UNSIGNED NOT NULL,
  `comentario` varchar(255) DEFAULT NULL,
  `dataAvaliacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbavaliacaoconteudo` (
  `codAvaliacaoConteudo` int(10) UNSIGNED NOT NULL,
  `codConteudo` int(10) UNSIGNED NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `nota` tinyint(3) UNSIGNED NOT NULL,
  `comentario` varchar(255) DEFAULT NULL,
  `dataAvaliacao` datetime NOT NULL DEFAULT current_timestamp(),
  `util` tinyint(1) DEFAULT NULL,
  `motivos` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbavaliacaounidade` (
  `codAvaliacao` int(10) UNSIGNED NOT NULL,
  `codUnidade` int(10) UNSIGNED NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `nota` tinyint(3) UNSIGNED NOT NULL,
  `lotacaoPercebida` enum('livre','moderado','cheio') NOT NULL,
  `comentario` varchar(255) DEFAULT NULL,
  `dataAvaliacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbbloqueioagenda` (
  `codBloqueio` int(10) UNSIGNED NOT NULL,
  `codProfissionalSaude` int(10) UNSIGNED NOT NULL,
  `dataBloqueio` date NOT NULL,
  `horaInicio` time DEFAULT NULL,
  `horaFim` time DEFAULT NULL,
  `motivoBloqueio` varchar(150) DEFAULT NULL,
  `dataCriacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbchamadomensagem` (
  `codMensagem` int(10) UNSIGNED NOT NULL,
  `codChamado` int(10) UNSIGNED NOT NULL,
  `tipoRemetente` enum('profissional','admin') NOT NULL,
  `codRemetente` int(10) UNSIGNED NOT NULL,
  `textoMensagem` text NOT NULL,
  `anexoMensagem` varchar(255) DEFAULT NULL,
  `dataMensagem` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbchamadosuporte` (
  `codChamado` int(10) UNSIGNED NOT NULL,
  `codProfissionalSaude` int(10) UNSIGNED NOT NULL,
  `assuntoChamado` varchar(150) NOT NULL,
  `descricaoChamado` text NOT NULL,
  `anexoChamado` varchar(255) DEFAULT NULL,
  `statusChamado` enum('aberto','em_atendimento','resolvido') NOT NULL DEFAULT 'aberto',
  `dataAbertura` datetime NOT NULL DEFAULT current_timestamp(),
  `canalChamado` enum('chat','email','formulario','telefone') NOT NULL DEFAULT 'chat',
  `motivoChamado` enum('duvida','acesso_a_senha','erro_tecnico','conta_e_dados','sugestoes') NOT NULL DEFAULT 'duvida',
  `avaliacaoChamado` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbciclomenstrual` (
  `codCiclo` int(10) UNSIGNED NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `dataInicio` date NOT NULL,
  `duracaoDias` tinyint(3) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbconselho` (
  `codConselho` int(11) NOT NULL,
  `codProfissionalSaude` int(10) UNSIGNED NOT NULL,
  `ufConselho` char(2) DEFAULT NULL,
  `numConselho` char(6) DEFAULT NULL,
  `registroConselho` blob DEFAULT NULL,
  `documentoComplementarConselho` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbconsulta` (
  `codConsulta` int(10) UNSIGNED NOT NULL,
  `nomeConsulta` varchar(120) NOT NULL,
  `tipoConsulta` enum('agendada','duvida_rapida') NOT NULL DEFAULT 'agendada',
  `idTipoAtendimento` int(11) DEFAULT NULL,
  `statusConsulta` varchar(20) NOT NULL DEFAULT 'aguardando',
  `dataHoraAgendada` datetime DEFAULT NULL,
  `historicoConsulta` text DEFAULT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `codProfissionalSaude` int(10) UNSIGNED NOT NULL,
  `dataCriacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbconteudo` (
  `codConteudo` int(10) UNSIGNED NOT NULL,
  `tituloConteudo` varchar(150) NOT NULL,
  `objetivoConteudo` varchar(250) DEFAULT NULL,
  `corpoConteudo` mediumtext DEFAULT NULL,
  `fontesConteudo` text DEFAULT NULL,
  `capaConteudo` varchar(255) DEFAULT NULL,
  `tempoLeituraMinutos` smallint(5) UNSIGNED DEFAULT NULL,
  `codTipoCategoria` int(10) UNSIGNED DEFAULT NULL,
  `codTipoConteudo` int(10) UNSIGNED NOT NULL,
  `codProfissionalSaude` int(10) UNSIGNED DEFAULT NULL,
  `codAdminCriador` int(10) UNSIGNED DEFAULT NULL,
  `statusConteudo` enum('rascunho','em_revisao','publicado','recusado') NOT NULL DEFAULT 'rascunho',
  `dataEnvio` datetime DEFAULT NULL,
  `dataCriacao` datetime NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `motivoRecusaConteudo` text DEFAULT NULL,
  `dataPublicacao` timestamp NULL DEFAULT NULL,
  `visualizacoesConteudo` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `curtidasConteudo` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `inscritasConteudo` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `arquivadoEm` timestamp NULL DEFAULT NULL,
  `dataPlanejadaConteudo` date DEFAULT NULL,
  `dataRevisaoConteudo` timestamp NULL DEFAULT NULL,
  `publicoAlvoConteudo` varchar(255) DEFAULT NULL,
  `periodoInicioConteudo` date DEFAULT NULL,
  `periodoFimConteudo` date DEFAULT NULL,
  `tagsConteudo` varchar(255) DEFAULT NULL,
  `mensagemPrincipalConteudo` varchar(80) DEFAULT NULL,
  `chamadaAcaoConteudo` varchar(60) DEFAULT NULL,
  `fundoConteudo` enum('vinho','rosa','lilas','pessego','azul','grafite') NOT NULL DEFAULT 'vinho',
  `arquivoConteudo` varchar(255) DEFAULT NULL,
  `videoUrlConteudo` varchar(2048) DEFAULT NULL,
  `nivelConteudo` varchar(20) NOT NULL DEFAULT 'basico',
  `duracaoMinutosConteudo` smallint(5) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbconteudoadmin` (
  `codConteudoAdmin` int(10) UNSIGNED NOT NULL,
  `codConteudo` int(10) UNSIGNED NOT NULL,
  `codAdmin` int(10) UNSIGNED NOT NULL,
  `decisao` enum('aprovado','recusado','ajuste_solicitado') NOT NULL,
  `motivoDecisao` varchar(255) DEFAULT NULL,
  `dataDecisao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbconteudolog` (
  `codLog` int(10) UNSIGNED NOT NULL,
  `codConteudo` int(10) UNSIGNED NOT NULL,
  `codAdmin` int(10) UNSIGNED DEFAULT NULL,
  `acao` varchar(20) NOT NULL,
  `dataLog` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbconteudosalvo` (
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `codConteudo` int(10) UNSIGNED NOT NULL,
  `dataSalvo` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbdatasaude` (
  `codDataSaude` bigint(20) UNSIGNED NOT NULL,
  `nomeDataSaude` varchar(120) NOT NULL,
  `mesDataSaude` tinyint(3) UNSIGNED NOT NULL,
  `diaDataSaude` tinyint(3) UNSIGNED DEFAULT NULL,
  `corDataSaude` varchar(7) NOT NULL DEFAULT '#9E182B',
  `pautaDataSaude` text NOT NULL,
  `codTipoCategoria` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbdenuncia` (
  `codDenuncia` int(10) UNSIGNED NOT NULL,
  `tipoAlvo` enum('forum_publicacao','forum_resposta','mensagem_chat','perfil_profissional') NOT NULL,
  `codAlvo` int(10) UNSIGNED NOT NULL,
  `codUsuarioDenunciante` int(10) UNSIGNED DEFAULT NULL,
  `motivoDenuncia` varchar(255) NOT NULL,
  `comentarioDenuncia` varchar(255) DEFAULT NULL,
  `gravidade` enum('baixa','media','alta') NOT NULL DEFAULT 'media',
  `statusDenuncia` enum('pendente','em_analise','resolvida','arquivada') NOT NULL DEFAULT 'pendente',
  `dataDenuncia` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbdenunciaacao` (
  `codDenunciaAcao` int(10) UNSIGNED NOT NULL,
  `codDenuncia` int(10) UNSIGNED NOT NULL,
  `codAdmin` int(10) UNSIGNED NOT NULL,
  `acaoTomada` enum('remover_conteudo','advertir','suspender_conta','arquivar_sem_acao','resolvida','reaberta') NOT NULL,
  `justificativa` varchar(1000) NOT NULL,
  `dataAcao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbdestaque` (
  `codDestaque` bigint(20) UNSIGNED NOT NULL,
  `admin_id` bigint(20) UNSIGNED DEFAULT NULL,
  `tituloDestaque` varchar(80) NOT NULL,
  `objetivoDestaque` text NOT NULL,
  `publicoalvoDestaque` enum('adolescentes_e_jovens','mulheres_adultas','gestantes','todas_as_usuarias') NOT NULL DEFAULT 'todas_as_usuarias',
  `faixaetariaDestaque` enum('14_25','26_40','41_60','todas_as_idades') NOT NULL DEFAULT 'todas_as_idades',
  `categoriaDestaque` enum('ists','saude_mental','saude_reprodutiva','prevencao_e_exames') NOT NULL DEFAULT 'ists',
  `duracaoDestaque` enum('7','15','30','90') NOT NULL DEFAULT '7',
  `tagsDestaque` text DEFAULT NULL,
  `mensagemprincipalDestaque` varchar(80) NOT NULL,
  `apresentacaoDestaque` text NOT NULL,
  `ctaDestaque` varchar(30) NOT NULL,
  `fontesreferenciaDestaque` text NOT NULL,
  `fotoprincipalDestaque` varchar(255) NOT NULL,
  `materiaiscomplementaresDestaque` text DEFAULT NULL,
  `statusDestaque` enum('ativa','terminada') NOT NULL DEFAULT 'ativa',
  `datainicioDestaque` date NOT NULL,
  `dataterminoDestaque` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbdiario` (
  `codDiario` int(10) UNSIGNED NOT NULL,
  `tituloDiario` varchar(120) NOT NULL,
  `descricaoDiario` text DEFAULT NULL,
  `arquivoDiario` varchar(255) DEFAULT NULL,
  `dataDiario` date NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `codTipoDiario` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbdisponibilidadeprofissional` (
  `codDisponibilidade` int(10) UNSIGNED NOT NULL,
  `codProfissionalSaude` int(10) UNSIGNED NOT NULL,
  `diaSemana` tinyint(3) UNSIGNED NOT NULL,
  `horaInicio` time NOT NULL,
  `horaFim` time NOT NULL,
  `tipoAtendimento` enum('chat','duvida_rapida','presencial') NOT NULL,
  `idTipoAtendimento` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbevento` (
  `codEvento` int(10) UNSIGNED NOT NULL,
  `tituloEvento` varchar(150) NOT NULL,
  `descricaoEvento` text DEFAULT NULL,
  `bannerEvento` varchar(255) DEFAULT NULL,
  `formatoEvento` enum('online','presencial') NOT NULL,
  `linkOuEndereco` varchar(255) DEFAULT NULL,
  `dataHoraEvento` datetime NOT NULL,
  `duracaoMinutos` smallint(5) UNSIGNED DEFAULT NULL,
  `vagasTotais` int(10) UNSIGNED DEFAULT NULL,
  `codProfissionalSaude` int(10) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbexame` (
  `codExame` int(10) UNSIGNED NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `nomeExame` varchar(150) NOT NULL,
  `arquivoExame` varchar(255) NOT NULL,
  `dataExame` date NOT NULL,
  `statusExame` enum('salvo','analisado') NOT NULL DEFAULT 'salvo',
  `observacaoExame` varchar(255) DEFAULT NULL,
  `dataUpload` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbfeedback` (
  `codFeedback` int(10) UNSIGNED NOT NULL,
  `autorTipo` enum('usuaria','profissional') NOT NULL,
  `codUsuario` int(10) UNSIGNED DEFAULT NULL,
  `codProfissionalSaude` int(10) UNSIGNED DEFAULT NULL,
  `nota` tinyint(3) UNSIGNED NOT NULL,
  `categoriaFeedback` enum('sugestao','problema_tecnico','elogio','outro') NOT NULL,
  `assuntoFeedback` varchar(150) DEFAULT NULL,
  `comentario` text DEFAULT NULL,
  `statusFeedback` enum('enviado','em_analise','respondido') NOT NULL DEFAULT 'enviado',
  `dataFeedback` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbforumpublicacao` (
  `codForumPublicacao` int(10) UNSIGNED NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `codTipoCategoria` int(10) UNSIGNED DEFAULT NULL,
  `tituloPublicacao` varchar(150) NOT NULL,
  `textoPublicacao` text NOT NULL,
  `anexoPublicacao` varchar(255) DEFAULT NULL,
  `publicadoAnonimo` tinyint(4) NOT NULL DEFAULT 0,
  `dataPublicacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbforumreacao` (
  `codForumPublicacao` int(10) UNSIGNED NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `tipoReacao` enum('apoio') NOT NULL DEFAULT 'apoio'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbforumresposta` (
  `codForumResposta` int(10) UNSIGNED NOT NULL,
  `codForumPublicacao` int(10) UNSIGNED NOT NULL,
  `autorTipo` enum('usuaria','profissional') NOT NULL,
  `codUsuario` int(10) UNSIGNED DEFAULT NULL,
  `codProfissionalSaude` int(10) UNSIGNED DEFAULT NULL,
  `textoResposta` text NOT NULL,
  `dataResposta` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbhumordiario` (
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `dataRegistro` date NOT NULL,
  `humor` enum('otimo','bom','neutro','ruim','pessimo') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbinscricaoevento` (
  `codEvento` int(10) UNSIGNED NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `dataInscricao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbinteresseusuario` (
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `codTipoCategoria` int(10) UNSIGNED NOT NULL,
  `dataSelecionado` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tblembreteremedio` (
  `codLembreteRemedio` int(10) UNSIGNED NOT NULL,
  `nomeLembreteRemedio` varchar(100) NOT NULL,
  `dosagemLembreteRemedio` varchar(60) NOT NULL,
  `horarioLembreteRemedio` time NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `ativo` tinyint(4) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbmensagem` (
  `codMensagem` bigint(20) UNSIGNED NOT NULL,
  `codConsulta` int(10) UNSIGNED NOT NULL,
  `remetenteTipo` enum('usuaria','profissional') NOT NULL,
  `textoMensagem` text DEFAULT NULL,
  `anexoMensagem` varchar(255) DEFAULT NULL,
  `lidaEm` datetime DEFAULT NULL,
  `dataEnvio` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbnotaclinica` (
  `codNota` bigint(20) UNSIGNED NOT NULL,
  `codConsulta` bigint(20) UNSIGNED DEFAULT NULL,
  `codUsuario` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `textoNota` text NOT NULL,
  `dataCriacao` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbnotificacao` (
  `codNotificacao` bigint(20) UNSIGNED NOT NULL,
  `destinatarioTipo` enum('usuaria','profissional','admin') NOT NULL,
  `codDestinatario` int(10) UNSIGNED NOT NULL,
  `tipoNotificacao` varchar(50) NOT NULL,
  `tituloNotificacao` varchar(150) NOT NULL,
  `corpoNotificacao` varchar(255) DEFAULT NULL,
  `lida` tinyint(4) NOT NULL DEFAULT 0,
  `dataEnvio` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbpapel` (
  `codPapel` tinyint(3) UNSIGNED NOT NULL,
  `nomePapel` varchar(30) NOT NULL,
  `descricaoPapel` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbprofissionalsaude` (
  `codProfissionalSaude` int(10) UNSIGNED NOT NULL,
  `nomeProfissionalSaude` varchar(120) NOT NULL,
  `emailProfissionalSaude` varchar(150) NOT NULL,
  `telProfissionalSaude` varchar(14) DEFAULT NULL,
  `senhaProfissionalSaude` varchar(255) NOT NULL,
  `duasEtapasAtiva` tinyint(4) NOT NULL DEFAULT 0,
  `provedorLoginProfissional` enum('local','google') NOT NULL DEFAULT 'local',
  `googleIdProfissional` varchar(255) DEFAULT NULL,
  `categoriaProfissional` enum('medico','enfermeiro','psicologo','assistente_social','outro') NOT NULL,
  `especialidadeProfissionalSaude` varchar(25) DEFAULT NULL,
  `apresentacaoProfissional` varchar(400) DEFAULT NULL,
  `paisProfissional` varchar(60) DEFAULT NULL,
  `cidadeProfissional` varchar(100) DEFAULT NULL,
  `ufProfissional` char(2) DEFAULT NULL,
  `cepProfissional` varchar(10) DEFAULT NULL,
  `ruaProfissional` varchar(150) DEFAULT NULL,
  `numeroProfissional` varchar(10) DEFAULT NULL,
  `complementoProfissional` varchar(100) DEFAULT NULL,
  `nrFiscalProfissional` varchar(20) DEFAULT NULL,
  `fotoPerfilProfissional` varchar(255) DEFAULT NULL,
  `comprovanteConselhoClasseProfissional` varchar(255) DEFAULT NULL,
  `documentoComplementarProfissional` varchar(255) DEFAULT NULL,
  `statusVerificacao` enum('em_analise','aprovado','pendencia','reprovado') NOT NULL DEFAULT 'em_analise',
  `statusConta` enum('ativa','suspensa','excluida') NOT NULL DEFAULT 'ativa',
  `dataCadastro` datetime NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbprogressotrilha` (
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `codTrilha` int(10) UNSIGNED NOT NULL,
  `codConteudo` int(10) UNSIGNED NOT NULL,
  `concluidoEm` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbpublicacao` (
  `codPublicacao` int(10) UNSIGNED NOT NULL,
  `tituloPublicacao` varchar(150) NOT NULL,
  `descricaoPublicacao` varchar(255) DEFAULT NULL,
  `codConteudo` int(10) UNSIGNED NOT NULL,
  `dataPublicacao` datetime NOT NULL DEFAULT current_timestamp(),
  `visualizacoes` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `tempoMedioLeituraSeg` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbservicounidade` (
  `codServico` int(10) UNSIGNED NOT NULL,
  `nomeServico` varchar(80) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbsintomaciclo` (
  `codCiclo` int(10) UNSIGNED NOT NULL,
  `dataRegistro` date NOT NULL,
  `sintoma` enum('colica','fluxo_leve','fluxo_moderado','fluxo_intenso','humor','enxaqueca','dor_de_cabeca','inchaco','irritabilidade','cansaco','nausea','secrecao','outro') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbtipoatendimento` (
  `idTipoAtendimento` int(11) NOT NULL,
  `descricaoTipoAtendimento` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbtipoconteudo` (
  `codTipoConteudo` int(10) UNSIGNED NOT NULL,
  `descricaoTipoConteudo` varchar(60) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbtipodiario` (
  `codTipoDiario` int(10) UNSIGNED NOT NULL,
  `descricaoTipoDiario` varchar(60) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbtrilhaaprendizado` (
  `codTrilha` int(10) UNSIGNED NOT NULL,
  `nomeTrilha` varchar(100) NOT NULL,
  `descricaoTrilha` varchar(255) DEFAULT NULL,
  `codTipoCategoria` int(10) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbtrilhaconteudo` (
  `codTrilha` int(10) UNSIGNED NOT NULL,
  `codConteudo` int(10) UNSIGNED NOT NULL,
  `ordem` smallint(5) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbunidadesaude` (
  `codUnidade` int(10) UNSIGNED NOT NULL,
  `nomeUnidade` varchar(150) NOT NULL,
  `tipoUnidade` enum('UBS','UPA','CAPS','CRAS','Farmacia_Popular') NOT NULL,
  `endereco` varchar(255) NOT NULL,
  `latitude` decimal(10,7) NOT NULL,
  `longitude` decimal(10,7) NOT NULL,
  `telefone` varchar(20) DEFAULT NULL,
  `horarioFuncionamento` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbusuario` (
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `nomeUsuario` varchar(120) NOT NULL,
  `apelidoUsuario` varchar(60) DEFAULT NULL,
  `biografiaUsuario` varchar(255) DEFAULT NULL,
  `pronomesUsuario` varchar(30) DEFAULT NULL,
  `linkUsuario` varchar(255) DEFAULT NULL,
  `emailUsuario` varchar(150) DEFAULT NULL,
  `telUsuario` varchar(14) DEFAULT NULL,
  `senhaUsuario` varchar(255) NOT NULL,
  `provedorLoginUsuario` enum('local','google') NOT NULL DEFAULT 'local',
  `googleIdUsuario` varchar(255) DEFAULT NULL,
  `dataNascimentoUsuario` date NOT NULL,
  `cidadeUsuario` varchar(100) DEFAULT NULL,
  `bairroUsuario` varchar(100) DEFAULT NULL,
  `ufUsuario` char(2) DEFAULT NULL,
  `fotoPerfilUsuario` varchar(255) DEFAULT NULL,
  `temaUsuario` enum('claro','escuro') NOT NULL DEFAULT 'claro',
  `idiomaUsuario` varchar(10) NOT NULL DEFAULT 'pt-BR',
  `anonimaPadraoUsuario` tinyint(4) NOT NULL DEFAULT 0,
  `statusUsuario` enum('ativa','suspensa','excluida') NOT NULL DEFAULT 'ativa',
  `dataCadastro` datetime NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `cpfUsuario` varchar(25) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbvacina` (
  `codVacina` int(10) UNSIGNED NOT NULL,
  `codUsuario` int(10) UNSIGNED NOT NULL,
  `nomeVacina` varchar(100) NOT NULL,
  `dataAplicacao` date DEFAULT NULL,
  `doseVacina` varchar(30) DEFAULT NULL,
  `comprovanteVacina` varchar(255) DEFAULT NULL,
  `dataRegistro` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tbverificacaoprofissional` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `admin_id` bigint(20) UNSIGNED DEFAULT NULL,
  `decisao` varchar(20) NOT NULL,
  `motivo` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `codtipocategoria`
  ADD PRIMARY KEY (`codTipoCategoria`);

ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_notifiable_type_notifiable_id_index` (`notifiable_type`,`notifiable_id`);

ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

ALTER TABLE `tbadmin`
  ADD PRIMARY KEY (`codAdmin`),
  ADD UNIQUE KEY `uq_admin_email` (`emailAdmin`),
  ADD KEY `codpapel` (`codPapel`);

ALTER TABLE `tbatendimento`
  ADD PRIMARY KEY (`codAtendimento`),
  ADD KEY `tbatendimento_codprofissionalsaude_foreign` (`codProfissionalSaude`);

ALTER TABLE `tbavaliacaoconsulta`
  ADD PRIMARY KEY (`codConsulta`);

ALTER TABLE `tbavaliacaoconteudo`
  ADD PRIMARY KEY (`codAvaliacaoConteudo`),
  ADD KEY `tbavaliacaoconteudo_codconteudo_foreign` (`codConteudo`),
  ADD KEY `tbavaliacaoconteudo_codusuario_foreign` (`codUsuario`);

ALTER TABLE `tbavaliacaounidade`
  ADD PRIMARY KEY (`codAvaliacao`),
  ADD KEY `codunidade` (`codUnidade`),
  ADD KEY `codusuario` (`codUsuario`);

ALTER TABLE `tbbloqueioagenda`
  ADD PRIMARY KEY (`codBloqueio`),
  ADD KEY `idx_bloqueio_profissional_data` (`codProfissionalSaude`,`dataBloqueio`);

ALTER TABLE `tbchamadomensagem`
  ADD PRIMARY KEY (`codMensagem`),
  ADD KEY `tbchamadomensagem_codchamado_foreign` (`codChamado`),
  ADD KEY `tbchamadomensagem_codremetente_index` (`codRemetente`);

ALTER TABLE `tbchamadosuporte`
  ADD PRIMARY KEY (`codChamado`),
  ADD KEY `codprofissionalsaude` (`codProfissionalSaude`);

ALTER TABLE `tbciclomenstrual`
  ADD PRIMARY KEY (`codCiclo`),
  ADD KEY `idx_ciclo_usuario` (`codUsuario`,`dataInicio`);

ALTER TABLE `tbconselho`
  ADD PRIMARY KEY (`codConselho`),
  ADD UNIQUE KEY `uq_conselho_profissional` (`codProfissionalSaude`),
  ADD UNIQUE KEY `uq_conselho_uf_numero` (`ufConselho`,`numConselho`);

ALTER TABLE `tbconsulta`
  ADD PRIMARY KEY (`codConsulta`),
  ADD KEY `idx_consulta_profissional_status` (`codProfissionalSaude`,`statusConsulta`),
  ADD KEY `idx_consulta_tipoatendimento` (`idTipoAtendimento`),
  ADD KEY `codusuario` (`codUsuario`);

ALTER TABLE `tbconteudo`
  ADD PRIMARY KEY (`codConteudo`),
  ADD KEY `codtipocategoria` (`codTipoCategoria`),
  ADD KEY `codtipoconteudo` (`codTipoConteudo`),
  ADD KEY `codprofissionalsaude` (`codProfissionalSaude`),
  ADD KEY `idx_conteudo_status` (`statusConteudo`),
  ADD KEY `tbconteudo_codadmincriador_foreign` (`codAdminCriador`),
  ADD KEY `tbconteudo_statusconteudo_index` (`statusConteudo`),
  ADD KEY `tbconteudo_dataenvio_index` (`dataEnvio`);

ALTER TABLE `tbconteudoadmin`
  ADD PRIMARY KEY (`codConteudoAdmin`),
  ADD KEY `codconteudo` (`codConteudo`),
  ADD KEY `codadmin` (`codAdmin`);

ALTER TABLE `tbconteudolog`
  ADD PRIMARY KEY (`codLog`),
  ADD KEY `tbconteudolog_codadmin_foreign` (`codAdmin`),
  ADD KEY `tbconteudolog_codconteudo_datalog_index` (`codConteudo`,`dataLog`);

ALTER TABLE `tbconteudosalvo`
  ADD PRIMARY KEY (`codUsuario`,`codConteudo`),
  ADD KEY `codconteudo` (`codConteudo`);

ALTER TABLE `tbdatasaude`
  ADD PRIMARY KEY (`codDataSaude`),
  ADD KEY `tbdatasaude_mesdatasaude_index` (`mesDataSaude`);

ALTER TABLE `tbdenuncia`
  ADD PRIMARY KEY (`codDenuncia`),
  ADD KEY `idx_denuncia_status_gravidade` (`statusDenuncia`,`gravidade`),
  ADD KEY `codusuariodenunciante` (`codUsuarioDenunciante`);

ALTER TABLE `tbdenunciaacao`
  ADD PRIMARY KEY (`codDenunciaAcao`),
  ADD KEY `coddenuncia` (`codDenuncia`),
  ADD KEY `codadmin` (`codAdmin`);

ALTER TABLE `tbdestaque`
  ADD PRIMARY KEY (`codDestaque`);

ALTER TABLE `tbdiario`
  ADD PRIMARY KEY (`codDiario`),
  ADD KEY `idx_diario_usuario_data` (`codUsuario`,`dataDiario`),
  ADD KEY `codtipodiario` (`codTipoDiario`);

ALTER TABLE `tbdisponibilidadeprofissional`
  ADD PRIMARY KEY (`codDisponibilidade`),
  ADD KEY `codprofissionalsaude` (`codProfissionalSaude`),
  ADD KEY `idx_disponibilidade_tipoatendimento` (`idTipoAtendimento`);

ALTER TABLE `tbevento`
  ADD PRIMARY KEY (`codEvento`),
  ADD KEY `codprofissionalsaude` (`codProfissionalSaude`);

ALTER TABLE `tbexame`
  ADD PRIMARY KEY (`codExame`),
  ADD KEY `idx_exame_usuario` (`codUsuario`,`dataExame`);

ALTER TABLE `tbfeedback`
  ADD PRIMARY KEY (`codFeedback`),
  ADD KEY `codusuario` (`codUsuario`),
  ADD KEY `codprofissionalsaude` (`codProfissionalSaude`);

ALTER TABLE `tbforumpublicacao`
  ADD PRIMARY KEY (`codForumPublicacao`),
  ADD KEY `codusuario` (`codUsuario`),
  ADD KEY `codtipocategoria` (`codTipoCategoria`);

ALTER TABLE `tbforumreacao`
  ADD PRIMARY KEY (`codForumPublicacao`,`codUsuario`),
  ADD KEY `codusuario` (`codUsuario`);

ALTER TABLE `tbforumresposta`
  ADD PRIMARY KEY (`codForumResposta`),
  ADD KEY `codforumpublicacao` (`codForumPublicacao`),
  ADD KEY `codusuario` (`codUsuario`),
  ADD KEY `codprofissionalsaude` (`codProfissionalSaude`);

ALTER TABLE `tbhumordiario`
  ADD PRIMARY KEY (`codUsuario`,`dataRegistro`);

ALTER TABLE `tbinscricaoevento`
  ADD PRIMARY KEY (`codEvento`,`codUsuario`),
  ADD KEY `codusuario` (`codUsuario`);

ALTER TABLE `tbinteresseusuario`
  ADD PRIMARY KEY (`codUsuario`,`codTipoCategoria`),
  ADD KEY `codtipocategoria` (`codTipoCategoria`);

ALTER TABLE `tblembreteremedio`
  ADD PRIMARY KEY (`codLembreteRemedio`),
  ADD KEY `codusuario` (`codUsuario`);

ALTER TABLE `tbmensagem`
  ADD PRIMARY KEY (`codMensagem`),
  ADD KEY `idx_mensagem_consulta` (`codConsulta`,`dataEnvio`);

ALTER TABLE `tbnotaclinica`
  ADD PRIMARY KEY (`codNota`),
  ADD KEY `idx_nota_profissional_usuaria` (`codProfissionalSaude`,`codUsuario`);

ALTER TABLE `tbnotificacao`
  ADD PRIMARY KEY (`codNotificacao`),
  ADD KEY `idx_notificacao_destinatario` (`destinatarioTipo`,`codDestinatario`,`lida`);

ALTER TABLE `tbpapel`
  ADD PRIMARY KEY (`codPapel`),
  ADD UNIQUE KEY `uq_papel_nome` (`nomePapel`);

ALTER TABLE `tbprofissionalsaude`
  ADD PRIMARY KEY (`codProfissionalSaude`),
  ADD UNIQUE KEY `uq_profissional_email` (`emailProfissionalSaude`);

ALTER TABLE `tbprogressotrilha`
  ADD PRIMARY KEY (`codUsuario`,`codTrilha`,`codConteudo`),
  ADD KEY `codtrilha` (`codTrilha`),
  ADD KEY `codconteudo` (`codConteudo`);

ALTER TABLE `tbpublicacao`
  ADD PRIMARY KEY (`codPublicacao`),
  ADD UNIQUE KEY `uq_publicacao_conteudo` (`codConteudo`);

ALTER TABLE `tbservicounidade`
  ADD PRIMARY KEY (`codServico`);

ALTER TABLE `tbsintomaciclo`
  ADD PRIMARY KEY (`codCiclo`,`dataRegistro`,`sintoma`);

ALTER TABLE `tbtipoatendimento`
  ADD PRIMARY KEY (`idTipoAtendimento`);

ALTER TABLE `tbtipoconteudo`
  ADD PRIMARY KEY (`codTipoConteudo`);

ALTER TABLE `tbtipodiario`
  ADD PRIMARY KEY (`codTipoDiario`);

ALTER TABLE `tbtrilhaaprendizado`
  ADD PRIMARY KEY (`codTrilha`),
  ADD KEY `codtipocategoria` (`codTipoCategoria`);

ALTER TABLE `tbtrilhaconteudo`
  ADD PRIMARY KEY (`codTrilha`,`codConteudo`),
  ADD KEY `codconteudo` (`codConteudo`);

ALTER TABLE `tbunidadesaude`
  ADD PRIMARY KEY (`codUnidade`),
  ADD KEY `idx_unidade_geo` (`latitude`,`longitude`);

ALTER TABLE `tbusuario`
  ADD PRIMARY KEY (`codUsuario`),
  ADD UNIQUE KEY `uq_usuario_email` (`emailUsuario`),
  ADD KEY `idx_usuario_cidade_uf` (`cidadeUsuario`,`ufUsuario`),
  ADD KEY `idx_usuario_bairro` (`bairroUsuario`);

ALTER TABLE `tbvacina`
  ADD PRIMARY KEY (`codVacina`),
  ADD KEY `idx_vacina_usuario` (`codUsuario`);

ALTER TABLE `tbverificacaoprofissional`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tbverificacaoprofissional_codprofissionalsaude_index` (`codProfissionalSaude`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

ALTER TABLE `categorias`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `codtipocategoria`
  MODIFY `codTipoCategoria` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `tbadmin`
  MODIFY `codAdmin` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `tbatendimento`
  MODIFY `codAtendimento` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbavaliacaoconteudo`
  MODIFY `codAvaliacaoConteudo` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbavaliacaounidade`
  MODIFY `codAvaliacao` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

ALTER TABLE `tbbloqueioagenda`
  MODIFY `codBloqueio` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbchamadomensagem`
  MODIFY `codMensagem` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `tbchamadosuporte`
  MODIFY `codChamado` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `tbciclomenstrual`
  MODIFY `codCiclo` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

ALTER TABLE `tbconselho`
  MODIFY `codConselho` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `tbconsulta`
  MODIFY `codConsulta` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

ALTER TABLE `tbconteudo`
  MODIFY `codConteudo` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

ALTER TABLE `tbconteudoadmin`
  MODIFY `codConteudoAdmin` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `tbconteudolog`
  MODIFY `codLog` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `tbdatasaude`
  MODIFY `codDataSaude` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbdenuncia`
  MODIFY `codDenuncia` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `tbdenunciaacao`
  MODIFY `codDenunciaAcao` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `tbdestaque`
  MODIFY `codDestaque` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `tbdiario`
  MODIFY `codDiario` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

ALTER TABLE `tbdisponibilidadeprofissional`
  MODIFY `codDisponibilidade` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `tbevento`
  MODIFY `codEvento` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbexame`
  MODIFY `codExame` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbfeedback`
  MODIFY `codFeedback` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbforumpublicacao`
  MODIFY `codForumPublicacao` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbforumresposta`
  MODIFY `codForumResposta` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tblembreteremedio`
  MODIFY `codLembreteRemedio` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbmensagem`
  MODIFY `codMensagem` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbnotaclinica`
  MODIFY `codNota` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbnotificacao`
  MODIFY `codNotificacao` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbpapel`
  MODIFY `codPapel` tinyint(3) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `tbprofissionalsaude`
  MODIFY `codProfissionalSaude` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

ALTER TABLE `tbpublicacao`
  MODIFY `codPublicacao` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbservicounidade`
  MODIFY `codServico` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

ALTER TABLE `tbtipoatendimento`
  MODIFY `idTipoAtendimento` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `tbtipoconteudo`
  MODIFY `codTipoConteudo` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `tbtipodiario`
  MODIFY `codTipoDiario` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `tbtrilhaaprendizado`
  MODIFY `codTrilha` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbunidadesaude`
  MODIFY `codUnidade` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

ALTER TABLE `tbusuario`
  MODIFY `codUsuario` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

ALTER TABLE `tbvacina`
  MODIFY `codVacina` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbverificacaoprofissional`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `tbadmin`
  ADD CONSTRAINT `tbadmin_ibfk_1` FOREIGN KEY (`codPapel`) REFERENCES `tbpapel` (`codPapel`);

ALTER TABLE `tbatendimento`
  ADD CONSTRAINT `tbatendimento_codprofissionalsaude_foreign` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`);

ALTER TABLE `tbavaliacaoconsulta`
  ADD CONSTRAINT `tbavaliacaoconsulta_ibfk_1` FOREIGN KEY (`codConsulta`) REFERENCES `tbconsulta` (`codConsulta`) ON DELETE CASCADE;

ALTER TABLE `tbavaliacaoconteudo`
  ADD CONSTRAINT `tbavaliacaoconteudo_codconteudo_foreign` FOREIGN KEY (`codConteudo`) REFERENCES `tbconteudo` (`codConteudo`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbavaliacaoconteudo_codusuario_foreign` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

ALTER TABLE `tbavaliacaounidade`
  ADD CONSTRAINT `tbavaliacaounidade_ibfk_1` FOREIGN KEY (`codUnidade`) REFERENCES `tbunidadesaude` (`codUnidade`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbavaliacaounidade_ibfk_2` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

ALTER TABLE `tbbloqueioagenda`
  ADD CONSTRAINT `tbbloqueioagenda_ibfk_1` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE;

ALTER TABLE `tbchamadomensagem`
  ADD CONSTRAINT `tbchamadomensagem_codchamado_foreign` FOREIGN KEY (`codChamado`) REFERENCES `tbchamadosuporte` (`codChamado`) ON DELETE CASCADE;

ALTER TABLE `tbchamadosuporte`
  ADD CONSTRAINT `tbchamadosuporte_ibfk_1` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE;

ALTER TABLE `tbciclomenstrual`
  ADD CONSTRAINT `tbciclomenstrual_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

ALTER TABLE `tbconselho`
  ADD CONSTRAINT `tbconselho_ibfk_1` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `tbconsulta`
  ADD CONSTRAINT `tbconsulta_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbconsulta_ibfk_2` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbconsulta_ibfk_3` FOREIGN KEY (`idTipoAtendimento`) REFERENCES `tbtipoatendimento` (`idTipoAtendimento`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `tbconteudo`
  ADD CONSTRAINT `tbconteudo_codadmincriador_foreign` FOREIGN KEY (`codAdminCriador`) REFERENCES `tbadmin` (`codAdmin`) ON DELETE SET NULL,
  ADD CONSTRAINT `tbconteudo_ibfk_1` FOREIGN KEY (`codTipoCategoria`) REFERENCES `codtipocategoria` (`codTipoCategoria`),
  ADD CONSTRAINT `tbconteudo_ibfk_2` FOREIGN KEY (`codTipoConteudo`) REFERENCES `tbtipoconteudo` (`codTipoConteudo`),
  ADD CONSTRAINT `tbconteudo_ibfk_3` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE SET NULL;

ALTER TABLE `tbconteudoadmin`
  ADD CONSTRAINT `tbconteudoadmin_ibfk_1` FOREIGN KEY (`codConteudo`) REFERENCES `tbconteudo` (`codConteudo`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbconteudoadmin_ibfk_2` FOREIGN KEY (`codAdmin`) REFERENCES `tbadmin` (`codAdmin`);

ALTER TABLE `tbconteudolog`
  ADD CONSTRAINT `tbconteudolog_codadmin_foreign` FOREIGN KEY (`codAdmin`) REFERENCES `tbadmin` (`codAdmin`) ON DELETE SET NULL;

ALTER TABLE `tbconteudosalvo`
  ADD CONSTRAINT `tbconteudosalvo_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbconteudosalvo_ibfk_2` FOREIGN KEY (`codConteudo`) REFERENCES `tbconteudo` (`codConteudo`) ON DELETE CASCADE;

ALTER TABLE `tbdenuncia`
  ADD CONSTRAINT `tbdenuncia_ibfk_1` FOREIGN KEY (`codUsuarioDenunciante`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE SET NULL;

ALTER TABLE `tbdenunciaacao`
  ADD CONSTRAINT `tbdenunciaacao_ibfk_1` FOREIGN KEY (`codDenuncia`) REFERENCES `tbdenuncia` (`codDenuncia`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbdenunciaacao_ibfk_2` FOREIGN KEY (`codAdmin`) REFERENCES `tbadmin` (`codAdmin`);

ALTER TABLE `tbdiario`
  ADD CONSTRAINT `tbdiario_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbdiario_ibfk_2` FOREIGN KEY (`codTipoDiario`) REFERENCES `tbtipodiario` (`codTipoDiario`);

ALTER TABLE `tbdisponibilidadeprofissional`
  ADD CONSTRAINT `tbdisponibilidadeprofissional_ibfk_1` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbdisponibilidadeprofissional_ibfk_2` FOREIGN KEY (`idTipoAtendimento`) REFERENCES `tbtipoatendimento` (`idTipoAtendimento`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `tbevento`
  ADD CONSTRAINT `tbevento_ibfk_1` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE SET NULL;

ALTER TABLE `tbexame`
  ADD CONSTRAINT `tbexame_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

ALTER TABLE `tbfeedback`
  ADD CONSTRAINT `tbfeedback_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbfeedback_ibfk_2` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE;

ALTER TABLE `tbforumpublicacao`
  ADD CONSTRAINT `tbforumpublicacao_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbforumpublicacao_ibfk_2` FOREIGN KEY (`codTipoCategoria`) REFERENCES `codtipocategoria` (`codTipoCategoria`) ON DELETE SET NULL;

ALTER TABLE `tbforumreacao`
  ADD CONSTRAINT `tbforumreacao_ibfk_1` FOREIGN KEY (`codForumPublicacao`) REFERENCES `tbforumpublicacao` (`codForumPublicacao`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbforumreacao_ibfk_2` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

ALTER TABLE `tbforumresposta`
  ADD CONSTRAINT `tbforumresposta_ibfk_1` FOREIGN KEY (`codForumPublicacao`) REFERENCES `tbforumpublicacao` (`codForumPublicacao`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbforumresposta_ibfk_2` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbforumresposta_ibfk_3` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE;

ALTER TABLE `tbhumordiario`
  ADD CONSTRAINT `tbhumordiario_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

ALTER TABLE `tbinscricaoevento`
  ADD CONSTRAINT `tbinscricaoevento_ibfk_1` FOREIGN KEY (`codEvento`) REFERENCES `tbevento` (`codEvento`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbinscricaoevento_ibfk_2` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

ALTER TABLE `tbinteresseusuario`
  ADD CONSTRAINT `tbinteresseusuario_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbinteresseusuario_ibfk_2` FOREIGN KEY (`codTipoCategoria`) REFERENCES `codtipocategoria` (`codTipoCategoria`) ON DELETE CASCADE;

ALTER TABLE `tblembreteremedio`
  ADD CONSTRAINT `tblembreteremedio_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

ALTER TABLE `tbmensagem`
  ADD CONSTRAINT `tbmensagem_ibfk_1` FOREIGN KEY (`codConsulta`) REFERENCES `tbconsulta` (`codConsulta`) ON DELETE CASCADE;

ALTER TABLE `tbprogressotrilha`
  ADD CONSTRAINT `tbprogressotrilha_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbprogressotrilha_ibfk_2` FOREIGN KEY (`codTrilha`) REFERENCES `tbtrilhaaprendizado` (`codTrilha`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbprogressotrilha_ibfk_3` FOREIGN KEY (`codConteudo`) REFERENCES `tbconteudo` (`codConteudo`) ON DELETE CASCADE;

ALTER TABLE `tbpublicacao`
  ADD CONSTRAINT `tbpublicacao_ibfk_1` FOREIGN KEY (`codConteudo`) REFERENCES `tbconteudo` (`codConteudo`) ON DELETE CASCADE;

ALTER TABLE `tbsintomaciclo`
  ADD CONSTRAINT `tbsintomaciclo_ibfk_1` FOREIGN KEY (`codCiclo`) REFERENCES `tbciclomenstrual` (`codCiclo`) ON DELETE CASCADE;

ALTER TABLE `tbtrilhaaprendizado`
  ADD CONSTRAINT `tbtrilhaaprendizado_ibfk_1` FOREIGN KEY (`codTipoCategoria`) REFERENCES `codtipocategoria` (`codTipoCategoria`) ON DELETE SET NULL;

ALTER TABLE `tbtrilhaconteudo`
  ADD CONSTRAINT `tbtrilhaconteudo_ibfk_1` FOREIGN KEY (`codTrilha`) REFERENCES `tbtrilhaaprendizado` (`codTrilha`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbtrilhaconteudo_ibfk_2` FOREIGN KEY (`codConteudo`) REFERENCES `tbconteudo` (`codConteudo`) ON DELETE CASCADE;

ALTER TABLE `tbvacina`
  ADD CONSTRAINT `tbvacina_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;