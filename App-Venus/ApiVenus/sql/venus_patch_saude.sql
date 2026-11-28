-- ============================================================================
-- Vênus — patch do banco `dbvenus` (MariaDB 10.4 / phpMyAdmin)
-- Diário de saúde + filtros de interesse + preferências de notificação.
--
-- Use ESTE arquivo OU a migration Laravel (database/migrations/2026_10_25_...),
-- não os dois. Pode ser executado mais de uma vez: tudo é condicional.
-- Faça um backup (Exportar) do banco antes de rodar.
-- ============================================================================

SET NAMES utf8mb4;

-- Exames: o arquivo do laudo passa a ser opcional
ALTER TABLE `tbexame` MODIFY `arquivoExame` VARCHAR(255) NULL DEFAULT NULL;

-- Medicamentos: dosagem e horário opcionais + coluna de frequência
ALTER TABLE `tblembreteremedio`
  MODIFY `dosagemLembreteRemedio` VARCHAR(60) NULL DEFAULT NULL,
  MODIFY `horarioLembreteRemedio` TIME NULL DEFAULT NULL;
ALTER TABLE `tblembreteremedio`
  ADD COLUMN IF NOT EXISTS `frequenciaLembreteRemedio` VARCHAR(40) NULL DEFAULT NULL AFTER `dosagemLembreteRemedio`;

-- Histórico de consultas da usuária (feitas dentro ou fora do app)
CREATE TABLE IF NOT EXISTS `tbconsultausuario` (
  `codConsultaUsuario` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `codUsuario` INT(10) UNSIGNED NOT NULL,
  `especialidadeConsulta` VARCHAR(80) NOT NULL,
  `profissionalConsulta` VARCHAR(120) DEFAULT NULL,
  `localConsulta` VARCHAR(150) DEFAULT NULL,
  `motivoConsulta` VARCHAR(200) DEFAULT NULL,
  `dataConsulta` DATE NOT NULL,
  `horaConsulta` TIME DEFAULT NULL,
  `dataCriacao` DATETIME NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`codConsultaUsuario`),
  KEY `idx_consultausuario_usuario_data` (`codUsuario`,`dataConsulta`),
  CONSTRAINT `tbconsultausuario_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Preferências de notificação (1 linha por usuária)
CREATE TABLE IF NOT EXISTS `tbpreferencianotificacao` (
  `codUsuario` INT(10) UNSIGNED NOT NULL,
  `notifEspecialistas` TINYINT(1) NOT NULL DEFAULT 1,
  `notifConsulta` TINYINT(1) NOT NULL DEFAULT 1,
  `notifDiarioAtendimento` TINYINT(1) NOT NULL DEFAULT 1,
  `notifRespostas` TINYINT(1) NOT NULL DEFAULT 0,
  `notifAtividade` TINYINT(1) NOT NULL DEFAULT 0,
  `notifDiarioSaude` TINYINT(1) NOT NULL DEFAULT 1,
  `notifCampanhas` TINYINT(1) NOT NULL DEFAULT 0,
  `dataAtualizacao` TIMESTAMP NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`codUsuario`),
  CONSTRAINT `tbpreferencianotificacao_ibfk_1` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuária: ocultar conteúdo sensível
ALTER TABLE `tbusuario`
  ADD COLUMN IF NOT EXISTS `ocultarSensivelUsuario` TINYINT(1) NOT NULL DEFAULT 0;

-- Categorias de interesse (a tabela `codtipocategoria` existe, mas está vazia)
ALTER TABLE `codtipocategoria`
  ADD COLUMN IF NOT EXISTS `sensivel` TINYINT(1) NOT NULL DEFAULT 0;

INSERT INTO `codtipocategoria` (`nomeTipoCategoria`, `descricaoTipoCategoria`, `sensivel`)
SELECT v.nome, v.descricao, v.sensivel
FROM (
  SELECT 'Gravidez' AS nome, 'Pré-natal, gestação e pós-parto' AS descricao, 0 AS sensivel UNION ALL
  SELECT 'ISTs e prevenção', 'Infecções sexualmente transmissíveis', 0 UNION ALL
  SELECT 'Menopausa', 'Climatério e menopausa', 0 UNION ALL
  SELECT 'Contracepção', 'Métodos contraceptivos e planejamento', 0 UNION ALL
  SELECT 'Saúde mental', 'Bem-estar emocional e apoio psicológico', 0 UNION ALL
  SELECT 'Higiene', 'Higiene íntima e cuidados do dia a dia', 0 UNION ALL
  SELECT 'Ciclo menstrual', 'Ciclo, menstruação e sintomas', 0 UNION ALL
  SELECT 'Violência e acolhimento', 'Rede de apoio e acolhimento', 1
) AS v
WHERE NOT EXISTS (SELECT 1 FROM `codtipocategoria` k WHERE k.`nomeTipoCategoria` = v.nome);

-- ----------------------------------------------------------------------------
-- OPCIONAL — artigos de exemplo para o feed "Artigos para você" da Home.
-- Rode só se quiser ver conteúdo no app enquanto o painel do profissional/admin
-- ainda não publica artigos. Troque os textos pelos conteúdos revisados.
-- ----------------------------------------------------------------------------
-- INSERT INTO `tbtipoconteudo` (`descricaoTipoConteudo`)
-- SELECT 'Artigo' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `tbtipoconteudo` WHERE `descricaoTipoConteudo` = 'Artigo');
--
-- INSERT INTO `tbconteudo` (`tituloConteudo`, `corpoConteudo`, `tempoLeituraMinutos`, `codTipoCategoria`, `codTipoConteudo`, `statusConteudo`)
-- SELECT 'Pré-natal pelo SUS: o que você precisa saber', 'Conteúdo de exemplo — substitua pelo texto revisado.', 5,
--        (SELECT `codTipoCategoria` FROM `codtipocategoria` WHERE `nomeTipoCategoria` = 'Gravidez'),
--        (SELECT `codTipoConteudo` FROM `tbtipoconteudo` WHERE `descricaoTipoConteudo` = 'Artigo'), 'publicado';
-- INSERT INTO `tbconteudo` (`tituloConteudo`, `corpoConteudo`, `tempoLeituraMinutos`, `codTipoCategoria`, `codTipoConteudo`, `statusConteudo`)
-- SELECT 'HPV: sintomas, prevenção e vacina gratuita', 'Conteúdo de exemplo — substitua pelo texto revisado.', 4,
--        (SELECT `codTipoCategoria` FROM `codtipocategoria` WHERE `nomeTipoCategoria` = 'ISTs e prevenção'),
--        (SELECT `codTipoConteudo` FROM `tbtipoconteudo` WHERE `descricaoTipoConteudo` = 'Artigo'), 'publicado';
-- INSERT INTO `tbconteudo` (`tituloConteudo`, `corpoConteudo`, `tempoLeituraMinutos`, `codTipoCategoria`, `codTipoConteudo`, `statusConteudo`)
-- SELECT 'Seus direitos reprodutivos no SUS', 'Conteúdo de exemplo — substitua pelo texto revisado.', 7,
--        (SELECT `codTipoCategoria` FROM `codtipocategoria` WHERE `nomeTipoCategoria` = 'Contracepção'),
--        (SELECT `codTipoConteudo` FROM `tbtipoconteudo` WHERE `descricaoTipoConteudo` = 'Artigo'), 'publicado';
