-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 18/11/2026 às 01:23
-- Versão do servidor: 10.4.32-MariaDB
-- Versão do PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `dbvenus`
--

-- --------------------------------------------------------

--
-- Estrutura para tabela `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('laravel-cache-5c785c036466adea360111aa28563bfd556b5fba', 'i:1;', 1794950766),
('laravel-cache-5c785c036466adea360111aa28563bfd556b5fba:timer', 'i:1794950766;', 1794950766);

-- --------------------------------------------------------

--
-- Estrutura para tabela `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `job_batches`
--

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

-- --------------------------------------------------------

--
-- Estrutura para tabela `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(4, '2026_09_14_193322_create_profissional_table', 1),
(5, '2026_09_17_223922_create_tb_recuperacao_senha_table', 1),
(6, '2026_10_14_215209_create_tb_tipo_categoria_table', 1),
(7, '2026_10_14_215226_create_tb_tipo_conteudo_table', 1),
(8, '2026_10_14_215237_create_tb_conteudo_table', 1),
(9, '2026_10_16_152442_create_tbusuario_table', 1),
(10, '2026_10_16_154100_create_tbmensagem_table', 1),
(11, '2026_10_16_203850_create_tbconsulta_table', 1),
(12, '2026_10_16_203923_create_tbdisponibilidade_table', 1),
(13, '2026_10_16_203949_create_tbbloqueioagenda_table', 1),
(14, '2026_10_16_220000_create_tbavaliacaoconsulta_table', 1),
(15, '2026_10_17_100000_add_status_confirmada_to_tbconsulta_table', 1),
(16, '2026_10_17_100100_create_tbnotaclinica_table', 1),
(17, '2026_10_17_100200_add_historico_columns_to_tbconteudo_table', 1),
(18, '2026_10_20_080000_add_rua_to_tbprofissionalsaude_table', 1),
(19, '2026_10_22_000000_add_numero_complemento_to_tbprofissionalsaude', 1),
(20, '2026_10_22_000001_add_data_tbconteudo', 1),
(21, '2026_10_22_100000_add_data_revisao_to_tbconteudo_table', 1),
(22, '2026_10_22_100100_create_tbdatasaude_table', 1),
(23, '2026_10_24_000000_add_campos_assistente_to_tbconteudo', 1),
(24, '2026_10_25_000000_popular_datas_saude', 1),
(26, '0001_01_01_000000_create_users_table', 2),
(27, '0001_01_01_000001_create_cache_table', 2),
(28, '0001_01_01_000002_create_jobs_table', 2),
(29, '2026_11_10_210002_create_tbadmin_table', 2),
(30, '2026_11_11_190003_create_tbdenuncia_table', 3),
(31, '2026_11_11_190004_create_tbchamadosuporte_table', 3),
(32, '2026_11_13_110001_create_tbcategoriaconteudo_table', 3),
(33, '2026_11_17_200001_add_conselhoclasse_to_tbprofissionalsaude_table', 4),
(34, '2026_11_17_210000_create_tbreenviodocumentos_table', 5);

-- --------------------------------------------------------

--
-- Estrutura para tabela `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('1i0SWKlvJ7RrSWYRZqG3CMCMaB0Cz1nraCkqjQp4', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoibzJaeXZma2Q2dzBQS1VMdHhtN1pkRjUyS1o5RTNQcENrQ0NqRFJ6aCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6NDE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvY2FkYXN0cm9zLzE2IjtzOjU6InJvdXRlIjtzOjE0OiJjYWRhc3Ryb3Muc2hvdyI7fXM6MjoiaWQiO2k6MTtzOjQ6Im5vbWUiO3M6MjA6IkZlcm5hbmRvIGRlIE9saXZlaXJhIjt9', 1794950630),
('37DSuQaXCrrQ2JXiPXeu4438KVNzC79ahCLbGngK', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiMXNualVCc2lyaE1zaWJIczFkV09RZ0JDMmc0RUpjazFHZ2xMOW9tbCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMSI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794948049),
('4lmDlWX1NzMgOOz99FjLL4dSCNZGTFMirwy38w6B', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiYjdSRmNsVmhUQmYxdm9BY1UwQXpheVJRZjllQklMMXBPSDhPaUd1SyI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mzg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvY2FkYXN0cm9zIjtzOjU6InJvdXRlIjtzOjE1OiJjYWRhc3Ryb3MuaW5kZXgiO31zOjI6ImlkIjtpOjE7czo0OiJub21lIjtzOjIwOiJGZXJuYW5kbyBkZSBPbGl2ZWlyYSI7fQ==', 1794945042),
('5CNzvvLs4YuLePSA3jGOdKSPkWtKxnVUgnzF9qjY', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoic01nc3M4MVA1TkxoeFg3Sm9SakZBd3RLeEFEVnBUMkQ0clUwendXNyI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MzA6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMS9mZWVkYmFjayI7czo1OiJyb3V0ZSI7czoxNDoiZmVlZGJhY2suaW5kZXgiO31zOjI6ImlkIjtpOjE2O3M6NDoibm9tZSI7czoxNDoiTGl2aWEgT2xpdmVpcmEiO30=', 1794950927),
('81KaIHR2ixpzDIYEBa6pbHNpfF2yBy6TJlSO07XB', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiVXdyZ2dMMWhZZG5QMnRPbEQ5a2FueDV5dkJ3NUZGcEtPc3pVRUdtTyI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMSI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1794950603),
('BY5LqlcK2xAnPIkmBSq3mx1Z3qa2NBF8s5Y5IsdT', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiQVFKWTVIR3E5RVpMMXptb204a1lQY1J5a2hvdnhPeENPNFJrRUJDaCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794946857),
('cFfFxqrg01rZJsTUF7Onw4qBksWEmTnWWLQqPP8r', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiN25wTGhreUhBSVloaG1vWTQ5bjJpTVNSc2VMQ3ZMY3g2VFpZQmRVMiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMSI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1794947682),
('cVYv700A1Cm7POc3VuLmuvvZ03aucLHqpKSOkmF1', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiVG5VSlNJMzd0SVh6anFCNTRjcFlYSk1wbGwzcVc4Q0VnTElmcXdLWiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1794941872),
('Cwrx2qmzSD6Najt93usawxIa99s5E3zcmBbV4V8L', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiUWdBb3JPcVlrTW93eng1N01hRDBFYmlhb0tTOWtEcHVYWlpnc0NOSiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMSI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1794946834),
('dvUyIjR3TUiqhyfp2h1Eq38pipzodJdYBqJYjYR7', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoianhRblVSTmdjS1FVUTdwdlUzZmRvTVZ4aVN0VFZZTkduQXJoM1hQcCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6NDE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvY2FkYXN0cm9zLzE1IjtzOjU6InJvdXRlIjtzOjE0OiJjYWRhc3Ryb3Muc2hvdyI7fXM6MjoiaWQiO2k6MTtzOjQ6Im5vbWUiO3M6MjA6IkZlcm5hbmRvIGRlIE9saXZlaXJhIjt9', 1794943955),
('EEaQXdRmTsVFrdOaljL44UWr7wuf1kz02Axn2WxZ', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiUUp3d09XamNqWWtIOHJ5OEJieE9rWWZmUm16d3NwcEx0UjJseXhaUCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794950612),
('hNFnQGJR7CQS9eDbFOdHmIkKQrQqsz47KlPQowOt', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiZUc5N2tCMXYyOFo2RmdrRExGN0R5ZFVRYmxKd0pwNno3ZVowbXV6TCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMSI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1794950667),
('IFcZjR10sdUKML6vglK4nFVHJtBqBU8ulWbC58ay', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoibFo5dmNVRlBpUFM5NnJ0T3VzeXdYbnRXN2lSRURDQktHMExIMklGUCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794945011),
('jYf1NM08bbvhczPmge40Nfji9B6KuQgansHvGeIf', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiem9DOU9rUUFuTExVa01pQTdqSnpodzZHN2RxU082Z1ZwR0s5SnZJbCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6NDE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvY2FkYXN0cm9zLzE2IjtzOjU6InJvdXRlIjtzOjE0OiJjYWRhc3Ryb3Muc2hvdyI7fXM6MjoiaWQiO2k6MTtzOjQ6Im5vbWUiO3M6MjA6IkZlcm5hbmRvIGRlIE9saXZlaXJhIjt9', 1794947490),
('KffZLDTXHBiT3S7N5rNsEbxpWblvdVxlm2MdxIQg', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiSFBqNTlpQlJ1ajRqbFJXNWVRbkduOTN2dmV1a1hlUDJuU3JSUDhQWiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMSI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1794942778),
('LgH8RBA1iaRBL6otHhkrqieY6Do88lNDASXIkSyX', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiU09ZT2hIRG0xUmxLYUxLOWNkc09PZEZrZmdkOHJNZnhGcjNEYTdpeCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794942784),
('NAwWPVkpozue4UO9YzcLyfxzA2tm5GLaFAjrZvD8', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiM1lGdU05eHI0ZFJaWDAyZllwcDhsT21nSFZsdGJJenV4VVp2MnpxMiI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mzg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvZGFzaGJvYXJkIjtzOjU6InJvdXRlIjtzOjE2OiJwYWluZWwuZGFzaGJvYXJkIjt9czoyOiJpZCI7aToxO3M6NDoibm9tZSI7czoyMDoiRmVybmFuZG8gZGUgT2xpdmVpcmEiO30=', 1794942705),
('PDYP2dDv6RR7Dpy8uN3JmDE3LnGgz5t6PHHSXRnH', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiYWVrYjNaVTVWSGNveTBMWDVWM1RZdVRZeDZicnVtOTVoanlBWlVxdyI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794947915),
('RsRAHP2LhZRrAP7epyDmWfJOjZxKBPFKTwL50mYy', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiVjMyWEtiTWlUTzV0N3VtU0lIbzlaUEpGMk4yRDE2ckhqblBWRnpVcyI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mzg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvY2FkYXN0cm9zIjtzOjU6InJvdXRlIjtzOjE1OiJjYWRhc3Ryb3MuaW5kZXgiO31zOjI6ImlkIjtpOjE7czo0OiJub21lIjtzOjIwOiJGZXJuYW5kbyBkZSBPbGl2ZWlyYSI7fQ==', 1794950536),
('t6CxkSfHVSuc9R0rMNS13vgki4E1Dnn2T0S1k2CE', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiSk5rNWtnamdMaUhvQkQzeFgxTXR3Y0hmMmt2OTFXbHo4Y1RLRU1oMCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMSI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794950769),
('tO47j8fJWA2WjXoOiKaOQ0SKvgGxsIL28aZJiUqW', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiVnZQSGdHQW9jRWdWMmRPVThyd3FOWXh4dW1NajNoREZNTFBNcld1eiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mzg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvZGVudW5jaWFzIjtzOjU6InJvdXRlIjtzOjE1OiJkZW51bmNpYXMuaW5kZXgiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX1zOjI6ImlkIjtpOjE7czo0OiJub21lIjtzOjIwOiJGZXJuYW5kbyBkZSBPbGl2ZWlyYSI7fQ==', 1794942620),
('tx95gzRe6tzGFcnK9nbH1u37A1GSJ9aSR7HiVsVO', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiU1VSN2J1SXJEMHZ0Vkc5VnhuN0NjN1hyY2hMT01hMFd4OHlhRU94RCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794948214),
('VXxaE65dNyT17qN8zDMCjtdU7AJXON7Q9TTHeXEU', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiemt5aGwzQUZjVk40dFZaalU5S1VJRWpMZlh0NHFkSTliS3BvT0FVayI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6NDY6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMS91c2VyLnBlcmZpbC1wcm9maXNzaW9uYWwiO3M6NToicm91dGUiO047fXM6MjoiaWQiO2k6MTY7czo0OiJub21lIjtzOjE0OiJMaXZpYSBPbGl2ZWlyYSI7fQ==', 1794948183),
('Wc14GbTf5xbzDuiibNQ5VTUh5qZHQiPPVbgPyliS', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoid3RhT0Y1aHdFQXRERVVVdE1JSzAxbjh4WkJwNzd2dDhHeUY2RmxQbyI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6NDE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvY2FkYXN0cm9zLzE2IjtzOjU6InJvdXRlIjtzOjE0OiJjYWRhc3Ryb3Muc2hvdyI7fXM6MjoiaWQiO2k6MTtzOjQ6Im5vbWUiO3M6MjA6IkZlcm5hbmRvIGRlIE9saXZlaXJhIjt9', 1794948030),
('wgMPLtQGJX0PGbGwDGRSCgL9VYGaf6l7DTuvYldv', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiOHloZmRYSDFFV2dnZ2sydUo2S1RhbDRKeWhEM0kxaDZrZ3ZpMDdQaSI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJuZXciO2E6MDp7fXM6Mzoib2xkIjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794942694),
('xp4hKEcjBBf0CpjF6kWeNFM6BWxyoQKBDazSzYd0', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiUHdOQWY3Y3dseEVnU3l1UzBvZ1pTSGN1bXJ6cnRKT1dDblowb2M1eCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6ODg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMS91c2VyLmNhZGFzdHJvL3ZlcmlmaWNhcj9jYW1wbz10ZWxlZm9uZSZ2YWxvcj0lMjgxMSUyOSUyMDk1NjQyLTU1NTMiO3M6NToicm91dGUiO3M6MTg6ImNhZGFzdHJvLnZlcmlmaWNhciI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1794944776),
('Y4qFDdLDGzqA52mA5a02DGHsbxsB3NBgi1pbQoJB', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiZXFlSHhoZW5vTjlmUmFFYWNJQ1pmSEJsYm1IY3h4VHZPWUthUDR5bCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fX0=', 1794950695),
('yThPdih3PLVhIjgHbrzBZuSxjTRhqVIxoabyHWua', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiVlRjRTE3QWhEb2JrdjFvY2thWnY2VHlyOHhaMVRaaXpiZHJNVTRYbSI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mzg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9wYWluZWwvY2FkYXN0cm9zIjtzOjU6InJvdXRlIjtzOjE1OiJjYWRhc3Ryb3MuaW5kZXgiO31zOjI6ImlkIjtpOjE7czo0OiJub21lIjtzOjIwOiJGZXJuYW5kbyBkZSBPbGl2ZWlyYSI7fQ==', 1794950731),
('zKGcJ9wBrPdgZTPMfjlnp1SwiH0DnCBBjYxiVS0v', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoibFpzV1NwREFMWWZFQW5aTVBsTWliSFA2bmxKNFlwa3JoektwU1hwOSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMSI7czo1OiJyb3V0ZSI7czoxMDoiYXV0aC5pbmRleCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1794942684);

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbadmin`
--

CREATE TABLE `tbadmin` (
  `codAdmin` bigint(20) UNSIGNED NOT NULL,
  `nomeAdmin` varchar(120) NOT NULL,
  `emailAdmin` varchar(150) NOT NULL,
  `telAdmin` varchar(14) DEFAULT NULL,
  `senhaAdmin` varchar(255) NOT NULL,
  `paisAdmin` varchar(60) DEFAULT NULL,
  `cidadeAdmin` varchar(100) DEFAULT NULL,
  `ufAdmin` varchar(2) DEFAULT NULL,
  `cepAdmin` varchar(10) DEFAULT NULL,
  `ruaAdmin` varchar(150) DEFAULT NULL,
  `numeroAdmin` varchar(10) DEFAULT NULL,
  `complementoAdmin` varchar(100) DEFAULT NULL,
  `nrFiscalAdmin` varchar(20) DEFAULT NULL,
  `statusConta` enum('Ativa','Suspensa') NOT NULL DEFAULT 'Ativa',
  `dataCadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `tbadmin`
--

INSERT INTO `tbadmin` (`codAdmin`, `nomeAdmin`, `emailAdmin`, `telAdmin`, `senhaAdmin`, `paisAdmin`, `cidadeAdmin`, `ufAdmin`, `cepAdmin`, `ruaAdmin`, `numeroAdmin`, `complementoAdmin`, `nrFiscalAdmin`, `statusConta`, `dataCadastro`, `dataAtualizacao`) VALUES
(1, 'Fernando de Oliveira', 'admin@gmail.com', '11 99999-9999', '$2y$12$39lHv8FSVXC.OH4o6ifgnuHYmIlMXHSBIA4UwfnvQuT7NePuNBA32', 'Brasil', 'São Paulo', 'SP', '01001-000', 'Praça da Sé', '01', 'Lado ímpar', '12.345.427/0001-00', 'Ativa', '2026-11-17 21:56:00', '2026-11-17 21:56:00');

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbavaliacaoconsulta`
--

CREATE TABLE `tbavaliacaoconsulta` (
  `codConsulta` bigint(20) UNSIGNED NOT NULL,
  `nota` tinyint(3) UNSIGNED NOT NULL,
  `comentario` varchar(255) DEFAULT NULL,
  `dataAvaliacao` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbbloqueioagenda`
--

CREATE TABLE `tbbloqueioagenda` (
  `codBloqueio` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `dataBloqueio` date NOT NULL,
  `horaInicio` time NOT NULL,
  `horaFim` time NOT NULL,
  `motivoBloqueio` varchar(30) NOT NULL,
  `dataCriacao` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbcategoriaconteudo`
--

CREATE TABLE `tbcategoriaconteudo` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nomeCategoriaConteudo` varchar(60) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbchamadosuporte`
--

CREATE TABLE `tbchamadosuporte` (
  `codChamado` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED DEFAULT NULL,
  `assuntoChamado` varchar(150) NOT NULL,
  `descricaoChamado` text NOT NULL,
  `anexoChamado` varchar(255) NOT NULL,
  `statusChamado` enum('Aberto','Em atendimento','Resolvido') NOT NULL DEFAULT 'Aberto',
  `dataAbertura` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `tbchamadosuporte`
--

INSERT INTO `tbchamadosuporte` (`codChamado`, `codProfissionalSaude`, `assuntoChamado`, `descricaoChamado`, `anexoChamado`, `statusChamado`, `dataAbertura`) VALUES
(1, 3, 'Não consigo redefinir minha senha', 'Olá, preciso de ajuda: não consigo redefinir minha senha.', '', 'Aberto', '2026-11-16 16:40:00'),
(2, 10, 'Erro ao cadastrar horário na agenda', 'Olá, preciso de ajuda: erro ao cadastrar horário na agenda.', '', 'Aberto', '2026-11-15 17:40:00'),
(3, 3, 'Dúvida sobre exclusão da conta', 'Olá, preciso de ajuda: dúvida sobre exclusão da conta.', '', 'Resolvido', '2026-11-10 18:40:00'),
(4, 10, 'Notificações não chegam no celular', 'Olá, preciso de ajuda: notificações não chegam no celular.', '', 'Aberto', '2026-11-12 19:40:00'),
(5, 3, 'Como alterar meu e-mail?', 'Olá, preciso de ajuda: como alterar meu e-mail?.', '', 'Resolvido', '2026-11-03 20:40:00'),
(6, 10, 'A página de publicações não carrega', 'Olá, preciso de ajuda: a página de publicações não carrega.', '', 'Resolvido', '2026-10-26 21:40:00');

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbconsulta`
--

CREATE TABLE `tbconsulta` (
  `codConsulta` bigint(20) UNSIGNED NOT NULL,
  `nomeConsulta` varchar(120) NOT NULL,
  `tipoConsulta` enum('agendada','duvida_rapida') NOT NULL DEFAULT 'agendada',
  `statusConsulta` varchar(20) NOT NULL DEFAULT 'aguardando',
  `dataHoraAgendada` datetime DEFAULT NULL,
  `historicoConsulta` text DEFAULT NULL,
  `codUsuario` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `dataCriacao` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbconteudo`
--

CREATE TABLE `tbconteudo` (
  `codConteudo` bigint(20) UNSIGNED NOT NULL,
  `tituloConteudo` varchar(150) NOT NULL,
  `objetivoConteudo` varchar(250) DEFAULT NULL,
  `corpoConteudo` mediumtext NOT NULL,
  `capaConteudo` varchar(255) DEFAULT NULL,
  `tempoLeituraMinutos` smallint(5) UNSIGNED DEFAULT NULL,
  `codTipoCategoria` bigint(20) UNSIGNED NOT NULL,
  `codTipoConteudo` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED DEFAULT NULL,
  `statusConteudo` enum('rascunho','em_revisao','publicado','recusado') NOT NULL DEFAULT 'rascunho',
  `dataCriacao` timestamp NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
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
  `fontesConteudo` varchar(300) DEFAULT NULL,
  `fundoConteudo` varchar(20) NOT NULL DEFAULT 'vinho'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbdatasaude`
--

CREATE TABLE `tbdatasaude` (
  `codDataSaude` bigint(20) UNSIGNED NOT NULL,
  `nomeDataSaude` varchar(120) NOT NULL,
  `mesDataSaude` tinyint(3) UNSIGNED NOT NULL,
  `diaDataSaude` tinyint(3) UNSIGNED DEFAULT NULL,
  `corDataSaude` varchar(7) NOT NULL DEFAULT '#9E182B',
  `pautaDataSaude` text NOT NULL,
  `codTipoCategoria` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `tbdatasaude`
--

INSERT INTO `tbdatasaude` (`codDataSaude`, `nomeDataSaude`, `mesDataSaude`, `diaDataSaude`, `corDataSaude`, `pautaDataSaude`, `codTipoCategoria`) VALUES
(1, 'Janeiro Branco', 1, NULL, '#8a7680', 'Cuidado com a saúde mental: sinais de alerta, rotina de autocuidado e quando buscar ajuda profissional.', 12),
(2, 'Atualização da caderneta de vacinação', 1, NULL, '#0e7fb8', 'Começo de ano é bom momento para revisar a caderneta: HPV, dTpa, hepatite B, tríplice viral e influenza.', 4),
(3, 'Semana de Prevenção da Gravidez na Adolescência', 2, 1, '#0f9d8a', 'Educação sexual, métodos contraceptivos e acesso ao planejamento familiar para adolescentes (1 a 7 de fevereiro).', 6),
(4, 'Dia Mundial contra o Câncer', 2, 4, '#d9731a', 'Prevenção e rastreamento: quais exames fazer e a partir de que idade.', 1),
(5, 'Dia Nacional da Mamografia', 2, 5, '#d6336c', 'Mamografia: quando começar, com que frequência repetir e como agendar pelo SUS.', 1),
(6, 'Dia Internacional de Tolerância Zero à Mutilação Genital Feminina', 2, 6, '#7c3aed', 'Direitos, saúde e acolhimento de mulheres e meninas expostas a essa violência.', 14),
(7, 'Março Lilás', 3, NULL, '#7c3aed', 'Câncer do colo do útero: Papanicolau, vacina contra o HPV e a frequência dos exames.', 2),
(8, 'Março Amarelo', 3, NULL, '#d9a406', 'Endometriose: dor pélvica, diagnóstico tardio e opções de tratamento.', 10),
(9, 'Dia Internacional de Conscientização do HPV', 3, 4, '#0e7fb8', 'Vacina contra o HPV: quem pode tomar pelo SUS, esquema de doses e mitos comuns.', 4),
(10, 'Dia Internacional da Mulher', 3, 8, '#7c3aed', 'Direitos e acesso à saúde da mulher em cada fase da vida.', 5),
(11, 'Dia Mundial da Endometriose', 3, 13, '#d9a406', 'Sintomas que merecem investigação: cólica incapacitante, dor na relação e dificuldade para engravidar.', 10),
(12, 'Dia Internacional de Prevenção do Câncer do Colo do Útero', 3, 26, '#7c3aed', 'Papanicolau: quem deve fazer, de quanto em quanto tempo e como se preparar para o exame.', 2),
(13, 'Campanha Nacional de Vacinação contra a Influenza', 4, NULL, '#0e7fb8', 'Gripe: grupos prioritários, incluindo gestantes e puérperas, e onde se vacinar.', 4),
(14, 'Dia Mundial da Saúde', 4, 7, '#0e7fb8', 'Um hábito simples de cuidado preventivo para incluir na rotina.', 13),
(15, 'Semana Mundial da Imunização', 4, 24, '#0e7fb8', 'Vacinas na vida da mulher: adolescência, gestação, pós-parto e idade adulta (24 a 30 de abril).', 4),
(16, 'Dia Internacional da Parteira', 5, 5, '#0f9d8a', 'Parto respeitoso, direitos da gestante e o papel de parteiras e enfermeiras obstétricas.', 7),
(17, 'Dia Mundial do Câncer de Ovário', 5, 8, '#d6336c', 'Sinais que passam despercebidos: inchaço persistente, dor pélvica e mudança no apetite.', 11),
(18, 'Dia Mundial de Doação de Leite Humano', 5, 19, '#d9a406', 'Como funciona a doação de leite e a importância dos bancos de leite humano.', 8),
(19, 'Dia Internacional de Ação pela Saúde da Mulher', 5, 28, '#d6336c', 'Consultas de rotina, pré-natal e saúde sexual: direitos e cuidados.', 5),
(20, 'Dia da Higiene Menstrual', 5, 28, '#c92a2a', 'Ciclo menstrual: o que é esperado e quando procurar ajuda.', 11),
(21, 'Dia Nacional de Redução da Mortalidade Materna', 5, 28, '#c92a2a', 'Pré-natal completo, sinais de alerta na gestação e no pós-parto.', 7),
(22, 'Dia Mundial sem Tabaco', 5, 31, '#8a7680', 'Cigarro e saúde da mulher: riscos na gestação, no uso de anticoncepcional e no câncer.', 13),
(23, 'Dia dos Namorados: sexo seguro', 6, 12, '#d6336c', 'Preservativo, testagem e conversa aberta sobre prevenção de ISTs e gravidez não planejada.', 3),
(24, 'Dia Mundial do Doador de Sangue', 6, 14, '#c92a2a', 'Quem pode doar, mitos e a importância da doação regular, incluindo anemia e doação após o parto.', 13),
(25, 'Dia Nacional da Vacinação', 6, 17, '#0e7fb8', 'Importância de manter a caderneta em dia: vacinas recomendadas para mulheres em cada fase.', 4),
(26, 'Dia Nacional do Teste de HIV', 6, 27, '#c92a2a', 'Testagem rápida gratuita, PrEP, PEP e acolhimento sem julgamento.', 3),
(27, 'Julho Amarelo', 7, NULL, '#d9a406', 'Hepatites virais: formas de transmissão, testagem e vacinação.', 3),
(28, 'Dia Internacional da Mulher Negra Latino-Americana e Caribenha', 7, 25, '#7c3aed', 'Equidade racial na saúde: mortalidade materna, miomas, anemia falciforme e acesso a atendimento.', 5),
(29, 'Dia Mundial das Hepatites', 7, 28, '#d9a406', 'Hepatites B e C na gestação: testagem no pré-natal, vacina da hepatite B e tratamento.', 3),
(30, 'Agosto Lilás', 8, NULL, '#7c3aed', 'Violência contra a mulher: tipos de violência, sinais e canais de apoio (Ligue 180).', 14),
(31, 'Agosto Dourado', 8, NULL, '#b7791f', 'Amamentação: benefícios, dificuldades comuns e como buscar apoio.', 8),
(32, 'Semana Mundial da Amamentação', 8, 1, '#b7791f', 'Pega correta, apoio ao aleitamento e retorno ao trabalho (1 a 7 de agosto).', 8),
(33, 'Aniversário da Lei Maria da Penha', 8, 7, '#7c3aed', 'Medidas protetivas, como denunciar e a rede de acolhimento disponível.', 14),
(34, 'Setembro Amarelo', 9, NULL, '#d9a406', 'Prevenção do suicídio: como acolher, sinais de alerta e onde encontrar ajuda (CVV 188).', 12),
(35, 'Setembro Vermelho', 9, NULL, '#c92a2a', 'Saúde do coração: fatores de risco na mulher, pressão alta, gestação e menopausa.', 13),
(36, 'Dia Mundial da Saúde Sexual', 9, 4, '#d6336c', 'Sexualidade saudável, consentimento, prazer e queixas que merecem avaliação.', 5),
(37, 'Dia Mundial de Prevenção do Suicídio', 9, 10, '#d9a406', 'Como conversar sobre o assunto, reconhecer sinais de risco e encaminhar para ajuda.', 12),
(38, 'Dia Mundial da Contracepção', 9, 26, '#0f9d8a', 'Métodos contraceptivos: como funcionam, quais existem e como escolher com acompanhamento.', 6),
(39, 'Outubro Rosa', 10, NULL, '#d6336c', 'Câncer de mama: autoconhecimento, mamografia e quando procurar atendimento.', 1),
(40, 'Campanha de Multivacinação', 10, NULL, '#0e7fb8', 'Atualização de vacinas de crianças e adolescentes, incluindo a vacina do HPV.', 4),
(41, 'Dia Mundial da Saúde Mental', 10, 10, '#0f9d8a', 'Ansiedade e estresse no dia a dia: estratégias práticas de cuidado.', 12),
(42, 'Dia Mundial da Lavagem das Mãos', 10, 15, '#0e7fb8', 'Higiene das mãos, saúde íntima e prevenção de infecções.', 11),
(43, 'Dia Mundial da Menopausa', 10, 18, '#d9731a', 'Sintomas, terapia hormonal, saúde dos ossos e qualidade de vida após os 45.', 9),
(44, 'Dia Mundial da Osteoporose', 10, 20, '#d9731a', 'Densitometria óssea, cálcio, vitamina D e atividade física após a menopausa.', 9),
(45, 'Novembro Azul', 11, NULL, '#2b6cb0', 'Saúde do homem: prevenção do câncer de próstata e check-up de rotina.', 5),
(46, 'Novembro Roxo', 11, NULL, '#7c3aed', 'Prematuridade: fatores de risco, pré-natal de qualidade e cuidados com o bebê prematuro.', 7),
(47, 'Dia Mundial do Diabetes', 11, 14, '#0e7fb8', 'Diabetes gestacional: rastreamento, alimentação e riscos para mãe e bebê.', 7),
(48, 'Dia Mundial da Prematuridade', 11, 17, '#7c3aed', 'Sinais de trabalho de parto prematuro e acolhimento das famílias.', 7),
(49, 'Dia da Consciência Negra', 11, 20, '#7c3aed', 'Racismo e saúde: acesso, mortalidade materna e cuidado equânime.', 5),
(50, 'Dia Internacional da Eliminação da Violência contra a Mulher', 11, 25, '#7c3aed', 'Como reconhecer relacionamentos abusivos e buscar proteção.', 14),
(51, 'Dezembro Vermelho', 12, NULL, '#c92a2a', 'HIV/Aids e outras ISTs: prevenção, testagem e tratamento.', 3),
(52, 'Dezembro Laranja', 12, NULL, '#d9731a', 'Câncer de pele: proteção solar, autoexame e sinais de alerta.', 13),
(53, 'Dia Mundial de Luta contra a Aids', 12, 1, '#c92a2a', 'Testagem rápida, PrEP e PEP: o que são e onde conseguir.', 3),
(54, 'Dia Nacional de Mobilização dos Homens pelo Fim da Violência contra as Mulheres', 12, 6, '#7c3aed', 'Papel dos homens na prevenção da violência e na construção de relações respeitosas.', 14);

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbdenuncia`
--

CREATE TABLE `tbdenuncia` (
  `codDenuncia` bigint(20) UNSIGNED NOT NULL,
  `tipoAlvo` enum('Fórum publicação','Fórum resposta','Perfil profissional') NOT NULL,
  `codAlvo` varchar(255) NOT NULL,
  `codUsuarioDenunciante` bigint(20) UNSIGNED NOT NULL,
  `motivoDenuncia` varchar(255) NOT NULL,
  `comentarioDenuncia` varchar(255) DEFAULT NULL,
  `gravidade` enum('Baixa','Média','Alta') NOT NULL DEFAULT 'Média',
  `statusDenuncia` enum('Pendente','Em análise','Resolvida','Arquivada') NOT NULL DEFAULT 'Pendente',
  `dataDenuncia` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `tbdenuncia`
--

INSERT INTO `tbdenuncia` (`codDenuncia`, `tipoAlvo`, `codAlvo`, `codUsuarioDenunciante`, `motivoDenuncia`, `comentarioDenuncia`, `gravidade`, `statusDenuncia`, `dataDenuncia`) VALUES
(1, 'Fórum publicação', '1', 1, 'Mensagem ofensiva em conversa', 'Descrição enviada pela usuária sobre: mensagem ofensiva em conversa.', 'Baixa', 'Pendente', '2026-11-16 13:15:00'),
(2, 'Fórum resposta', '2', 6, 'Perfil falso de profissional', 'Descrição enviada pela usuária sobre: perfil falso de profissional.', 'Média', 'Pendente', '2026-11-14 14:15:00'),
(3, 'Perfil profissional', '3', 11, 'Conteúdo inadequado em comentário', 'Descrição enviada pela usuária sobre: conteúdo inadequado em comentário.', 'Alta', 'Pendente', '2026-11-13 15:15:00'),
(4, 'Fórum publicação', '4', 16, 'Spam com propaganda de produtos', 'Descrição enviada pela usuária sobre: spam com propaganda de produtos.', 'Baixa', 'Resolvida', '2026-11-08 16:15:00'),
(5, 'Fórum resposta', '5', 21, 'Linguagem agressiva no chat', 'Descrição enviada pela usuária sobre: linguagem agressiva no chat.', 'Média', 'Resolvida', '2026-10-31 17:15:00'),
(6, 'Perfil profissional', '6', 26, 'Informação de saúde enganosa', 'Descrição enviada pela usuária sobre: informação de saúde enganosa.', 'Alta', 'Pendente', '2026-11-11 18:15:00'),
(7, 'Fórum publicação', '7', 31, 'Assédio durante atendimento', 'Descrição enviada pela usuária sobre: assédio durante atendimento.', 'Baixa', 'Resolvida', '2026-10-22 19:15:00'),
(8, 'Fórum resposta', '8', 36, 'Foto de perfil imprópria', 'Descrição enviada pela usuária sobre: foto de perfil imprópria.', 'Média', 'Resolvida', '2026-10-07 20:15:00');

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbdisponibilidade`
--

CREATE TABLE `tbdisponibilidade` (
  `codDisponibilidade` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `diaSemana` tinyint(3) UNSIGNED NOT NULL,
  `horaInicio` time NOT NULL,
  `horaFim` time NOT NULL,
  `tipoAtendimento` enum('chat','duvida_rapida','presencial') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbmensagem`
--

CREATE TABLE `tbmensagem` (
  `codMensagem` bigint(20) UNSIGNED NOT NULL,
  `codUsuario` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `remetenteMensagem` enum('usuario','profissional') NOT NULL,
  `textoMensagem` text NOT NULL,
  `lidaMensagem` tinyint(1) NOT NULL DEFAULT 0,
  `dataEnvio` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbnotaclinica`
--

CREATE TABLE `tbnotaclinica` (
  `codNota` bigint(20) UNSIGNED NOT NULL,
  `codConsulta` bigint(20) UNSIGNED DEFAULT NULL,
  `codUsuario` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `textoNota` text NOT NULL,
  `dataCriacao` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbprofissionalsaude`
--

CREATE TABLE `tbprofissionalsaude` (
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `nomeProfissionalSaude` varchar(120) NOT NULL,
  `emailProfissionalSaude` varchar(150) NOT NULL,
  `telProfissionalSaude` varchar(14) DEFAULT NULL,
  `senhaProfissionalSaude` varchar(255) NOT NULL,
  `duasEtapasAtiva` tinyint(1) NOT NULL DEFAULT 0,
  `provedorLoginProfissional` enum('Local','Google') NOT NULL DEFAULT 'Local',
  `googleIdProfissional` varchar(255) DEFAULT NULL,
  `categoriaProfissional` enum('Médico','Enfermeiro','Psicologo','Assistente Social','Outro') NOT NULL,
  `especialidadeProfissionalSaude` varchar(25) DEFAULT NULL,
  `conselhoClasseProfissionalSaude` varchar(50) DEFAULT NULL,
  `apresentacaoProfissional` varchar(400) DEFAULT NULL,
  `paisProfissional` varchar(60) DEFAULT NULL,
  `cidadeProfissional` varchar(100) DEFAULT NULL,
  `ufProfissional` varchar(2) DEFAULT NULL,
  `cepProfissional` varchar(10) DEFAULT NULL,
  `ruaProfissional` varchar(150) DEFAULT NULL,
  `numeroProfissional` varchar(10) DEFAULT NULL,
  `complementoProfissional` varchar(100) DEFAULT NULL,
  `nrFiscalProfissional` varchar(20) DEFAULT NULL,
  `fotoPerfilProfissional` varchar(255) DEFAULT NULL,
  `statusVerificacao` enum('Em análise','Aprovado','Pendência') NOT NULL DEFAULT 'Em análise',
  `motivoVerificacao` varchar(500) DEFAULT NULL,
  `statusConta` enum('Ativa','Suspensa','Excluída') NOT NULL DEFAULT 'Ativa',
  `comprovanteConselhoClasseProfissional` varchar(255) DEFAULT NULL,
  `documentoComplementarProfissional` varchar(255) DEFAULT NULL,
  `dataCadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `tbprofissionalsaude`
--

INSERT INTO `tbprofissionalsaude` (`codProfissionalSaude`, `nomeProfissionalSaude`, `emailProfissionalSaude`, `telProfissionalSaude`, `senhaProfissionalSaude`, `duasEtapasAtiva`, `provedorLoginProfissional`, `googleIdProfissional`, `categoriaProfissional`, `especialidadeProfissionalSaude`, `conselhoClasseProfissionalSaude`, `apresentacaoProfissional`, `paisProfissional`, `cidadeProfissional`, `ufProfissional`, `cepProfissional`, `ruaProfissional`, `numeroProfissional`, `complementoProfissional`, `nrFiscalProfissional`, `fotoPerfilProfissional`, `statusVerificacao`, `motivoVerificacao`, `statusConta`, `comprovanteConselhoClasseProfissional`, `documentoComplementarProfissional`, `dataCadastro`, `dataAtualizacao`) VALUES
(1, 'Dra. Helena Prado', 'drahelenaprado@exemplo.com', '11 91000-2000', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Médico', 'Médico', NULL, 'Profissional de saúde da mulher (Médico), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '100.200.300-10', 'perfil-1.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-08-04 11:00:00', '2026-08-04 11:00:00'),
(2, 'Dra. Renata Figueiredo', 'drarenatafigueiredo@exemplo.com', '11 91037-2053', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Assistente Social', 'Assistente Social', NULL, 'Profissional de saúde da mulher (Assistente Social), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '107.211.313-11', 'perfil-2.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-08-11 12:13:00', '2026-08-11 12:13:00'),
(3, 'Marina Albuquerque', 'marinaalbuquerque@exemplo.com', '11 91074-2106', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Psicologo', 'Psicologo', NULL, 'Profissional de saúde da mulher (Psicologo), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '114.222.326-12', 'perfil-3.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-08-25 13:26:00', '2026-08-25 13:26:00'),
(4, 'Dra. Sílvia Tavares', 'drasilviatavares@exemplo.com', '11 91111-2159', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Médico', 'Médico', NULL, 'Profissional de saúde da mulher (Médico), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '121.233.339-13', 'perfil-4.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-09-07 14:39:00', '2026-09-07 14:39:00'),
(5, 'Paula Guimarães', 'paulaguimaraes@exemplo.com', '11 91148-2212', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Outro', 'Outro', NULL, 'Profissional de saúde da mulher (Outro), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '128.244.352-14', 'perfil-5.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-09-15 15:52:00', '2026-09-15 15:52:00'),
(6, 'Cláudia Menezes', 'claudiamenezes@exemplo.com', '11 91185-2265', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Enfermeiro', 'Enfermeiro', NULL, 'Profissional de saúde da mulher (Enfermeiro), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '135.255.365-15', 'perfil-1.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-09-26 16:05:00', '2026-09-26 16:05:00'),
(7, 'Dra. Tereza Bastos', 'draterezabastos@exemplo.com', '11 91222-2318', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Médico', 'Médico', NULL, 'Profissional de saúde da mulher (Médico), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '142.266.378-16', 'perfil-2.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-10-08 17:18:00', '2026-10-08 17:18:00'),
(8, 'Vanessa Siqueira', 'vanessasiqueira@exemplo.com', '11 91259-2371', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Enfermeiro', 'Enfermeiro', NULL, 'Profissional de saúde da mulher (Enfermeiro), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '149.277.391-17', 'perfil-3.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-10-19 18:31:00', '2026-10-19 18:31:00'),
(9, 'Dra. Aline Cordeiro', 'draalinecordeiro@exemplo.com', '11 91296-2424', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Médico', 'Médico', NULL, 'Profissional de saúde da mulher (Médico), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '156.288.404-18', 'perfil-4.png', 'Em análise', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-11-06 19:44:00', '2026-11-06 19:44:00'),
(10, 'Roberta Faria', 'robertafaria@exemplo.com', '11 91333-2477', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Psicologo', 'Psicologo', NULL, 'Profissional de saúde da mulher (Psicologo), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '163.299.417-19', 'perfil-5.png', 'Em análise', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-11-09 20:57:00', '2026-11-09 20:57:00'),
(11, 'Dra. Lúcia Honorato', 'draluciahonorato@exemplo.com', '11 91370-2530', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Assistente Social', 'Assistente Social', NULL, 'Profissional de saúde da mulher (Assistente Social), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '170.310.430-20', 'perfil-1.png', 'Pendência', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-11-12 11:10:00', '2026-11-12 11:10:00'),
(12, 'Simone Andrade', 'simoneandrade@exemplo.com', '11 91407-2583', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Outro', 'Outro', NULL, 'Profissional de saúde da mulher (Outro), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '177.321.443-21', 'perfil-2.png', 'Aprovado', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-11-15 12:23:00', '2026-11-15 12:23:00'),
(13, 'Priscila Veloso', 'priscilaveloso@exemplo.com', '11 91444-2636', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Enfermeiro', 'Enfermeiro', NULL, 'Profissional de saúde da mulher (Enfermeiro), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '184.332.456-22', 'perfil-3.png', 'Em análise', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-11-02 13:36:00', '2026-11-02 13:36:00'),
(14, 'Cíntia Rangel', 'cintiarangel@exemplo.com', '11 91481-2689', '$2y$12$i/zuk2k.D9/RuN6suxdJUunq0JEqAtP3GmhUBqrIn2mKo59.e4Zv6', 0, 'Local', NULL, 'Psicologo', 'Psicologo', NULL, 'Profissional de saúde da mulher (Psicologo), com foco em atendimento acolhedor e informação de qualidade.', 'Brasil', 'São Paulo', 'SP', NULL, NULL, NULL, NULL, '191.343.469-23', 'perfil-4.png', 'Pendência', NULL, 'Ativa', 'carteira-conselho.png', 'documento-foto.png', '2026-10-15 14:49:00', '2026-10-15 14:49:00'),
(16, 'Livia Oliveira', 'liviaoliveiraa2008@gmail.com', '11999999999', '$2y$12$BbwAmMd953hf38.QHYTHDu39477uAermivLhKvVP0XraPzICoEoRW', 0, 'Local', NULL, 'Enfermeiro', 'Saúde da Mulher', 'COREN - 748438', NULL, 'Brasil', 'São Paulo', 'SP', '08441-190', 'Rua Ribeirão das Furnas', '210', 'Casa 08', '92.131.464/0001-55', 'fotos-profissionais/I3NAnBNJbaFXtdqcIcARUYKQ5UgtZo5WL4tMLEhR.jpg', 'Aprovado', NULL, 'Ativa', 'documentos-profissionais/R0VY0mluE5LcOMtvAgOEkJVw0Uf4ZpsnvMKO0hwb.jpg', 'documentos-profissionais/dDaIG6BJQxgPkeqJo4rCeZgWyDbI0EyBRdqDVAo1.jpg', '2026-11-17 23:18:46', '2026-11-18 00:25:24');

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbrecuperacaosenha`
--

CREATE TABLE `tbrecuperacaosenha` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `emailProfissionalSaude` varchar(150) NOT NULL,
  `chave` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbreenviodocumentos`
--

CREATE TABLE `tbreenviodocumentos` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL,
  `chave` varchar(64) NOT NULL,
  `documentos` varchar(100) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbtipocategoria`
--

CREATE TABLE `tbtipocategoria` (
  `codTipoCategoria` bigint(20) UNSIGNED NOT NULL,
  `nomeTipoCategoria` varchar(60) NOT NULL,
  `descricaoTipoCategoria` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `tbtipocategoria`
--

INSERT INTO `tbtipocategoria` (`codTipoCategoria`, `nomeTipoCategoria`, `descricaoTipoCategoria`) VALUES
(1, 'Câncer de mama', NULL),
(2, 'Câncer do colo do útero', NULL),
(3, 'ISTs e prevenção', NULL),
(4, 'Vacinação e HPV', NULL),
(5, 'Saúde sexual e reprodutiva', NULL),
(6, 'Planejamento familiar e contracepção', NULL),
(7, 'Gravidez e pré-natal', NULL),
(8, 'Pós-parto e amamentação', NULL),
(9, 'Menopausa', NULL),
(10, 'Endometriose e SOP', NULL),
(11, 'Saúde íntima e ginecológica', NULL),
(12, 'Saúde mental', NULL),
(13, 'Nutrição e bem-estar', NULL),
(14, 'Violência contra a mulher', NULL);

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbtipoconteudo`
--

CREATE TABLE `tbtipoconteudo` (
  `codTipoConteudo` bigint(20) UNSIGNED NOT NULL,
  `descricaoTipoConteudo` varchar(60) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `tbusuario`
--

CREATE TABLE `tbusuario` (
  `codUsuario` bigint(20) UNSIGNED NOT NULL,
  `nomeUsuario` varchar(120) NOT NULL,
  `apelidoUsuario` varchar(60) DEFAULT NULL,
  `emailUsuario` varchar(150) DEFAULT NULL,
  `senhaUsuario` varchar(255) NOT NULL,
  `dataNascimentoUsuario` date NOT NULL,
  `cidadeUsuario` varchar(100) DEFAULT NULL,
  `ufUsuario` char(2) DEFAULT NULL,
  `fotoPerfilUsuario` varchar(255) DEFAULT NULL,
  `temaUsuario` enum('claro','escuro') NOT NULL DEFAULT 'claro',
  `idiomaUsuario` varchar(10) NOT NULL DEFAULT 'pt-BR',
  `anonimaPadraoUsuario` tinyint(1) NOT NULL DEFAULT 0,
  `statusUsuario` enum('ativa','suspensa','excluida') NOT NULL DEFAULT 'ativa',
  `dataCadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `dataAtualizacao` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `tbusuario`
--

INSERT INTO `tbusuario` (`codUsuario`, `nomeUsuario`, `apelidoUsuario`, `emailUsuario`, `senhaUsuario`, `dataNascimentoUsuario`, `cidadeUsuario`, `ufUsuario`, `fotoPerfilUsuario`, `temaUsuario`, `idiomaUsuario`, `anonimaPadraoUsuario`, `statusUsuario`, `dataCadastro`, `dataAtualizacao`) VALUES
(1, 'Ana Beatriz Lima', NULL, 'anabeatrizlima@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2010-11-17', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-08-09 12:00:00', '2026-08-09 12:00:00'),
(2, 'Camila Rocha', NULL, 'camilarocha@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2007-11-06', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-08-18 13:07:00', '2026-08-18 13:07:00'),
(3, 'Juliana Martins', NULL, 'julianamartins@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2004-10-26', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-08-24 14:14:00', '2026-08-24 14:14:00'),
(4, 'Fernanda Souza', NULL, 'fernandasouza@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2001-10-15', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-08-29 15:21:00', '2026-08-29 15:21:00'),
(5, 'Larissa Alves', NULL, 'larissaalves@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1998-10-04', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-09-03 16:28:00', '2026-09-03 16:28:00'),
(6, 'Mariana Costa', NULL, 'marianacosta@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1995-09-23', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-09-07 17:35:00', '2026-09-07 17:35:00'),
(7, 'Beatriz Ferreira', NULL, 'beatrizferreira@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1992-09-12', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-09-11 18:42:00', '2026-09-11 18:42:00'),
(8, 'Gabriela Santos', NULL, 'gabrielasantos@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1989-09-01', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'excluida', '2026-09-15 19:49:00', '2026-09-15 19:49:00'),
(9, 'Isabela Ribeiro', NULL, 'isabelaribeiro@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2010-08-21', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-09-18 20:56:00', '2026-09-18 20:56:00'),
(10, 'Letícia Carvalho', NULL, 'leticiacarvalho@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2007-08-10', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-09-22 12:03:00', '2026-09-22 12:03:00'),
(11, 'Amanda Gomes', NULL, 'amandagomes@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2004-07-30', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-09-25 13:10:00', '2026-09-25 13:10:00'),
(12, 'Bruna Pereira', NULL, 'brunapereira@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2001-07-19', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'suspensa', '2026-09-28 14:17:00', '2026-09-28 14:17:00'),
(13, 'Carolina Araújo', NULL, 'carolinaaraujo@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1998-07-08', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-01 15:24:00', '2026-10-01 15:24:00'),
(14, 'Daniela Barbosa', NULL, 'danielabarbosa@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1995-06-27', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-03 16:31:00', '2026-10-03 16:31:00'),
(15, 'Eduarda Nunes', NULL, 'eduardanunes@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1992-06-16', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-06 17:38:00', '2026-10-06 17:38:00'),
(16, 'Fabiana Teixeira', NULL, 'fabianateixeira@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1989-06-05', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-08 18:45:00', '2026-10-08 18:45:00'),
(17, 'Helena Moreira', NULL, 'helenamoreira@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2010-05-25', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-11 19:52:00', '2026-10-11 19:52:00'),
(18, 'Joana Cardoso', NULL, 'joanacardoso@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2007-05-14', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-13 20:59:00', '2026-10-13 20:59:00'),
(19, 'Kelly Dias', NULL, 'kellydias@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2004-05-03', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-16 12:06:00', '2026-10-16 12:06:00'),
(20, 'Luana Mendes', NULL, 'luanamendes@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2001-04-22', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'excluida', '2026-10-18 13:13:00', '2026-10-18 13:13:00'),
(21, 'Marcela Freitas', NULL, 'marcelafreitas@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1998-04-11', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-20 14:20:00', '2026-10-20 14:20:00'),
(22, 'Natália Pinto', NULL, 'nataliapinto@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1995-03-31', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-22 15:27:00', '2026-10-22 15:27:00'),
(23, 'Olívia Campos', NULL, 'oliviacampos@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1992-03-20', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-24 16:34:00', '2026-10-24 16:34:00'),
(24, 'Patrícia Duarte', NULL, 'patriciaduarte@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1989-03-09', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-26 17:41:00', '2026-10-26 17:41:00'),
(25, 'Rafaela Monteiro', NULL, 'rafaelamonteiro@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2010-02-26', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-29 18:48:00', '2026-10-29 18:48:00'),
(26, 'Sabrina Vieira', NULL, 'sabrinavieira@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2007-02-15', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-10-30 19:55:00', '2026-10-30 19:55:00'),
(27, 'Tainá Correia', NULL, 'tainacorreia@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2004-02-05', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-11-01 20:02:00', '2026-11-01 20:02:00'),
(28, 'Valentina Rezende', NULL, 'valentinarezende@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2001-01-24', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-11-03 12:09:00', '2026-11-03 12:09:00'),
(29, 'Yasmin Batista', NULL, 'yasminbatista@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1998-01-13', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'suspensa', '2026-11-05 13:16:00', '2026-11-05 13:16:00'),
(30, 'Bianca Lopes', NULL, 'biancalopes@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1995-01-02', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-11-07 14:23:00', '2026-11-07 14:23:00'),
(31, 'Clara Azevedo', NULL, 'claraazevedo@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1991-12-23', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-11-09 15:30:00', '2026-11-09 15:30:00'),
(32, 'Débora Farias', NULL, 'deborafarias@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '1988-12-11', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'excluida', '2026-11-11 16:37:00', '2026-11-11 16:37:00'),
(33, 'Elisa Nogueira', NULL, 'elisanogueira@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2009-11-30', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-11-12 17:44:00', '2026-11-12 17:44:00'),
(34, 'Flávia Castro', NULL, 'flaviacastro@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2006-11-19', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-11-14 18:51:00', '2026-11-14 18:51:00'),
(35, 'Giovana Melo', NULL, 'giovanamelo@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2003-11-09', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-11-16 19:58:00', '2026-11-16 19:58:00'),
(36, 'Heloísa Ramos', NULL, 'heloisaramos@exemplo.com', '$2y$12$/dvpiUziIv/G.HzfQI6LxueuhLJ7Mbx5MDCkmLE5U8AvbswEd3fxq', '2000-10-28', NULL, NULL, NULL, 'claro', 'pt-BR', 0, 'ativa', '2026-11-17 20:05:00', '2026-11-17 20:05:00');

-- --------------------------------------------------------

--
-- Estrutura para tabela `users`
--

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

--
-- Índices para tabelas despejadas
--

--
-- Índices de tabela `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Índices de tabela `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Índices de tabela `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Índices de tabela `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Índices de tabela `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Índices de tabela `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Índices de tabela `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Índices de tabela `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Índices de tabela `tbadmin`
--
ALTER TABLE `tbadmin`
  ADD PRIMARY KEY (`codAdmin`),
  ADD UNIQUE KEY `tbadmin_emailadmin_unique` (`emailAdmin`);

--
-- Índices de tabela `tbavaliacaoconsulta`
--
ALTER TABLE `tbavaliacaoconsulta`
  ADD PRIMARY KEY (`codConsulta`);

--
-- Índices de tabela `tbbloqueioagenda`
--
ALTER TABLE `tbbloqueioagenda`
  ADD PRIMARY KEY (`codBloqueio`),
  ADD KEY `tbbloqueioagenda_codprofissionalsaude_databloqueio_index` (`codProfissionalSaude`,`dataBloqueio`);

--
-- Índices de tabela `tbcategoriaconteudo`
--
ALTER TABLE `tbcategoriaconteudo`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tbcategoriaconteudo_nomecategoriaconteudo_unique` (`nomeCategoriaConteudo`);

--
-- Índices de tabela `tbchamadosuporte`
--
ALTER TABLE `tbchamadosuporte`
  ADD PRIMARY KEY (`codChamado`),
  ADD KEY `tbchamadosuporte_codprofissionalsaude_foreign` (`codProfissionalSaude`);

--
-- Índices de tabela `tbconsulta`
--
ALTER TABLE `tbconsulta`
  ADD PRIMARY KEY (`codConsulta`),
  ADD KEY `idx_consulta_profissional_status` (`codProfissionalSaude`,`statusConsulta`),
  ADD KEY `idx_consulta_profissional_data` (`codProfissionalSaude`,`dataHoraAgendada`),
  ADD KEY `tbconsulta_codusuario_foreign` (`codUsuario`);

--
-- Índices de tabela `tbconteudo`
--
ALTER TABLE `tbconteudo`
  ADD PRIMARY KEY (`codConteudo`),
  ADD KEY `tbconteudo_codtipocategoria_foreign` (`codTipoCategoria`),
  ADD KEY `tbconteudo_codtipoconteudo_foreign` (`codTipoConteudo`),
  ADD KEY `tbconteudo_codprofissionalsaude_foreign` (`codProfissionalSaude`),
  ADD KEY `idx_conteudo_status` (`statusConteudo`);

--
-- Índices de tabela `tbdatasaude`
--
ALTER TABLE `tbdatasaude`
  ADD PRIMARY KEY (`codDataSaude`),
  ADD KEY `tbdatasaude_mesdatasaude_index` (`mesDataSaude`),
  ADD KEY `tbdatasaude_codtipocategoria_foreign` (`codTipoCategoria`);

--
-- Índices de tabela `tbdenuncia`
--
ALTER TABLE `tbdenuncia`
  ADD PRIMARY KEY (`codDenuncia`),
  ADD KEY `tbdenuncia_codusuariodenunciante_foreign` (`codUsuarioDenunciante`);

--
-- Índices de tabela `tbdisponibilidade`
--
ALTER TABLE `tbdisponibilidade`
  ADD PRIMARY KEY (`codDisponibilidade`),
  ADD KEY `tbdisponibilidade_codprofissionalsaude_diasemana_index` (`codProfissionalSaude`,`diaSemana`);

--
-- Índices de tabela `tbmensagem`
--
ALTER TABLE `tbmensagem`
  ADD PRIMARY KEY (`codMensagem`),
  ADD KEY `tbmensagem_codprofissionalsaude_codusuario_index` (`codProfissionalSaude`,`codUsuario`),
  ADD KEY `tbmensagem_codusuario_foreign` (`codUsuario`);

--
-- Índices de tabela `tbnotaclinica`
--
ALTER TABLE `tbnotaclinica`
  ADD PRIMARY KEY (`codNota`),
  ADD KEY `idx_nota_profissional_usuaria` (`codProfissionalSaude`,`codUsuario`),
  ADD KEY `tbnotaclinica_codconsulta_foreign` (`codConsulta`),
  ADD KEY `tbnotaclinica_codusuario_foreign` (`codUsuario`);

--
-- Índices de tabela `tbprofissionalsaude`
--
ALTER TABLE `tbprofissionalsaude`
  ADD PRIMARY KEY (`codProfissionalSaude`);

--
-- Índices de tabela `tbrecuperacaosenha`
--
ALTER TABLE `tbrecuperacaosenha`
  ADD PRIMARY KEY (`id`);

--
-- Índices de tabela `tbreenviodocumentos`
--
ALTER TABLE `tbreenviodocumentos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tbreenviodocumentos_chave_unique` (`chave`),
  ADD KEY `tbreenviodocumentos_codprofissionalsaude_index` (`codProfissionalSaude`);

--
-- Índices de tabela `tbtipocategoria`
--
ALTER TABLE `tbtipocategoria`
  ADD PRIMARY KEY (`codTipoCategoria`);

--
-- Índices de tabela `tbtipoconteudo`
--
ALTER TABLE `tbtipoconteudo`
  ADD PRIMARY KEY (`codTipoConteudo`);

--
-- Índices de tabela `tbusuario`
--
ALTER TABLE `tbusuario`
  ADD PRIMARY KEY (`codUsuario`),
  ADD UNIQUE KEY `tbusuario_emailusuario_unique` (`emailUsuario`),
  ADD KEY `idx_usuario_cidade_uf` (`cidadeUsuario`,`ufUsuario`);

--
-- Índices de tabela `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT para tabelas despejadas
--

--
-- AUTO_INCREMENT de tabela `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT de tabela `tbadmin`
--
ALTER TABLE `tbadmin`
  MODIFY `codAdmin` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de tabela `tbbloqueioagenda`
--
ALTER TABLE `tbbloqueioagenda`
  MODIFY `codBloqueio` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbcategoriaconteudo`
--
ALTER TABLE `tbcategoriaconteudo`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbchamadosuporte`
--
ALTER TABLE `tbchamadosuporte`
  MODIFY `codChamado` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de tabela `tbconsulta`
--
ALTER TABLE `tbconsulta`
  MODIFY `codConsulta` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbconteudo`
--
ALTER TABLE `tbconteudo`
  MODIFY `codConteudo` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbdatasaude`
--
ALTER TABLE `tbdatasaude`
  MODIFY `codDataSaude` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT de tabela `tbdenuncia`
--
ALTER TABLE `tbdenuncia`
  MODIFY `codDenuncia` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de tabela `tbdisponibilidade`
--
ALTER TABLE `tbdisponibilidade`
  MODIFY `codDisponibilidade` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbmensagem`
--
ALTER TABLE `tbmensagem`
  MODIFY `codMensagem` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbnotaclinica`
--
ALTER TABLE `tbnotaclinica`
  MODIFY `codNota` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbprofissionalsaude`
--
ALTER TABLE `tbprofissionalsaude`
  MODIFY `codProfissionalSaude` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de tabela `tbrecuperacaosenha`
--
ALTER TABLE `tbrecuperacaosenha`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbreenviodocumentos`
--
ALTER TABLE `tbreenviodocumentos`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de tabela `tbtipocategoria`
--
ALTER TABLE `tbtipocategoria`
  MODIFY `codTipoCategoria` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT de tabela `tbtipoconteudo`
--
ALTER TABLE `tbtipoconteudo`
  MODIFY `codTipoConteudo` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `tbusuario`
--
ALTER TABLE `tbusuario`
  MODIFY `codUsuario` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT de tabela `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `tbavaliacaoconsulta`
--
ALTER TABLE `tbavaliacaoconsulta`
  ADD CONSTRAINT `tbavaliacaoconsulta_codconsulta_foreign` FOREIGN KEY (`codConsulta`) REFERENCES `tbconsulta` (`codConsulta`) ON DELETE CASCADE;

--
-- Restrições para tabelas `tbbloqueioagenda`
--
ALTER TABLE `tbbloqueioagenda`
  ADD CONSTRAINT `tbbloqueioagenda_codprofissionalsaude_foreign` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE;

--
-- Restrições para tabelas `tbchamadosuporte`
--
ALTER TABLE `tbchamadosuporte`
  ADD CONSTRAINT `tbchamadosuporte_codprofissionalsaude_foreign` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE SET NULL;

--
-- Restrições para tabelas `tbconsulta`
--
ALTER TABLE `tbconsulta`
  ADD CONSTRAINT `tbconsulta_codprofissionalsaude_foreign` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbconsulta_codusuario_foreign` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `tbconteudo`
--
ALTER TABLE `tbconteudo`
  ADD CONSTRAINT `tbconteudo_codprofissionalsaude_foreign` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE SET NULL,
  ADD CONSTRAINT `tbconteudo_codtipocategoria_foreign` FOREIGN KEY (`codTipoCategoria`) REFERENCES `tbtipocategoria` (`codTipoCategoria`),
  ADD CONSTRAINT `tbconteudo_codtipoconteudo_foreign` FOREIGN KEY (`codTipoConteudo`) REFERENCES `tbtipoconteudo` (`codTipoConteudo`);

--
-- Restrições para tabelas `tbdatasaude`
--
ALTER TABLE `tbdatasaude`
  ADD CONSTRAINT `tbdatasaude_codtipocategoria_foreign` FOREIGN KEY (`codTipoCategoria`) REFERENCES `tbtipocategoria` (`codTipoCategoria`);

--
-- Restrições para tabelas `tbdenuncia`
--
ALTER TABLE `tbdenuncia`
  ADD CONSTRAINT `tbdenuncia_codusuariodenunciante_foreign` FOREIGN KEY (`codUsuarioDenunciante`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `tbdisponibilidade`
--
ALTER TABLE `tbdisponibilidade`
  ADD CONSTRAINT `tbdisponibilidade_codprofissionalsaude_foreign` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE;

--
-- Restrições para tabelas `tbmensagem`
--
ALTER TABLE `tbmensagem`
  ADD CONSTRAINT `tbmensagem_codprofissionalsaude_foreign` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbmensagem_codusuario_foreign` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `tbnotaclinica`
--
ALTER TABLE `tbnotaclinica`
  ADD CONSTRAINT `tbnotaclinica_codconsulta_foreign` FOREIGN KEY (`codConsulta`) REFERENCES `tbconsulta` (`codConsulta`) ON DELETE SET NULL,
  ADD CONSTRAINT `tbnotaclinica_codprofissionalsaude_foreign` FOREIGN KEY (`codProfissionalSaude`) REFERENCES `tbprofissionalsaude` (`codProfissionalSaude`) ON DELETE CASCADE,
  ADD CONSTRAINT `tbnotaclinica_codusuario_foreign` FOREIGN KEY (`codUsuario`) REFERENCES `tbusuario` (`codUsuario`) ON DELETE CASCADE;

--
-- Atualização: publicação direta do admin e Destaque sazonal
--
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

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
