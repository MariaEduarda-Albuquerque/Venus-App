-- Atualização do banco dbvenus (pode rodar mais de uma vez, não duplica nada).
-- phpMyAdmin > banco dbvenus > aba SQL > colar tudo > Executar.

-- 1) Quem publicou o conteúdo (usado em "Publicar" conteúdo pelo admin)
ALTER TABLE `tbconteudo`
  ADD COLUMN IF NOT EXISTS `codAdmin` bigint(20) UNSIGNED DEFAULT NULL AFTER `codProfissionalSaude`;

-- 2) Formatos de conteúdo (só insere os que ainda não existem)
INSERT INTO `tbtipoconteudo` (`descricaoTipoConteudo`)
SELECT v.nome FROM (
  SELECT 'Artigo' AS nome UNION ALL SELECT 'Vídeo curto' UNION ALL SELECT 'Vídeo animado'
  UNION ALL SELECT 'Infográfico' UNION ALL SELECT 'Cartilha' UNION ALL SELECT 'Card comparativo'
) v
WHERE NOT EXISTS (SELECT 1 FROM `tbtipoconteudo` t WHERE t.`descricaoTipoConteudo` = v.nome);

-- 3) Destaque sazonal
CREATE TABLE IF NOT EXISTS `tbdestaque` (
  `codDestaque` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `codAdmin` bigint(20) UNSIGNED DEFAULT NULL,
  `tituloDestaque` varchar(80) NOT NULL,
  `objetivoDestaque` varchar(250) NOT NULL,
  `publicoAlvoDestaque` varchar(60) NOT NULL,
  `faixaEtariaDestaque` varchar(40) NOT NULL,
  `codTipoCategoria` bigint(20) UNSIGNED NOT NULL,
  `duracaoDias` smallint(5) UNSIGNED NOT NULL,
  `dataInicioDestaque` date NOT NULL,
  `dataFimDestaque` date NOT NULL,
  `mensagemPrincipalDestaque` varchar(80) NOT NULL,
  `textoDestaque` varchar(250) NOT NULL,
  `chamadaAcaoDestaque` varchar(30) NOT NULL,
  `fontesDestaque` varchar(300) NOT NULL,
  `tagsDestaque` text DEFAULT NULL,
  `pecaPrincipalDestaque` varchar(255) NOT NULL,
  `statusDestaque` varchar(20) NOT NULL DEFAULT 'publicado',
  `dataPublicacao` timestamp NULL DEFAULT NULL,
  `dataCriacao` timestamp NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`codDestaque`),
  KEY `tbdestaque_codadmin_foreign` (`codAdmin`),
  KEY `tbdestaque_codtipocategoria_foreign` (`codTipoCategoria`),
  CONSTRAINT `tbdestaque_codadmin_foreign` FOREIGN KEY (`codAdmin`) REFERENCES `tbadmin` (`codAdmin`) ON DELETE SET NULL,
  CONSTRAINT `tbdestaque_codtipocategoria_foreign` FOREIGN KEY (`codTipoCategoria`) REFERENCES `tbtipocategoria` (`codTipoCategoria`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tbmaterialdestaque` (
  `codMaterialDestaque` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `codDestaque` bigint(20) UNSIGNED NOT NULL,
  `caminhoMaterialDestaque` varchar(255) NOT NULL,
  `nomeMaterialDestaque` varchar(255) NOT NULL,
  `tamanhoMaterialDestaque` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `dataCriacao` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`codMaterialDestaque`),
  KEY `tbmaterialdestaque_coddestaque_foreign` (`codDestaque`),
  CONSTRAINT `tbmaterialdestaque_coddestaque_foreign` FOREIGN KEY (`codDestaque`) REFERENCES `tbdestaque` (`codDestaque`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
