-- Alternativa ao "php artisan migrate": rode no phpMyAdmin (aba SQL, banco dbvenus)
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
  CONSTRAINT `tbmaterialdestaque_coddestaque_foreign` FOREIGN KEY (`codDestaque`) REFERENCES `tbdestaque` (`codDestaque`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
