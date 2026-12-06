-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: db
-- Tiempo de generación: 04-12-2026 a las 19:37:01
-- Versión del servidor: 8.0.46
-- Versión de PHP: 8.3.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `guarderia_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `abonos`
--

CREATE TABLE `abonos` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `periodo` char(7) NOT NULL,
  `monto` decimal(10,2) NOT NULL,
  `nota` varchar(150) DEFAULT NULL,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `abonos`
--

INSERT INTO `abonos` (`id`, `menor_id`, `periodo`, `monto`, `nota`, `registrado_por`, `fecha_hora`) VALUES
(2, 9, '2026-11', 1500.00, 'Liquidó el mes', 'Admin General', '2026-12-04 03:14:51'),
(3, 8, '2026-11', 1000.00, NULL, 'Admin General', '2026-12-04 03:15:19'),
(4, 8, '2026-11', 500.00, 'Liquidó el mes', 'Admin General', '2026-12-04 03:15:33'),
(5, 9, '2026-12', 1500.00, 'Liquidó el mes', 'Admin General', '2026-12-04 03:22:02'),
(6, 8, '2026-12', 1500.00, 'Liquidó el mes', 'Admin General', '2026-12-04 03:22:06');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `actividad`
--

CREATE TABLE `actividad` (
  `id` int NOT NULL,
  `modulo` varchar(20) NOT NULL,
  `tipo` varchar(30) NOT NULL DEFAULT 'info',
  `menor_id` int DEFAULT NULL,
  `texto` varchar(255) NOT NULL,
  `usuario_id` int DEFAULT NULL,
  `usuario_nombre` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `actividad`
--

INSERT INTO `actividad` (`id`, `modulo`, `tipo`, `menor_id`, `texto`, `usuario_id`, `usuario_nombre`, `fecha_hora`) VALUES
(1, 'comedores', 'lactario', 8, 'Borró un registro de lactario de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-03 01:48:28'),
(2, 'comedores', 'lactario', 8, 'Borró un registro de lactario de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-03 01:48:30'),
(3, 'comedores', 'lactario', 8, 'Registró que Omar Garcia Muñoz terminó un biberón (30 ml)', 1, 'Admin General', '2026-12-03 01:48:34'),
(4, 'recepcion', 'ingreso', 8, 'Registró la entrada de Omar Garcia Muñoz (amigo del padre: Emilano Reyes) · con marca visible', 1, 'Admin General', '2026-12-04 01:22:59'),
(5, 'salud', 'incidencia', 9, 'Registró una incidencia de Luis Garcia (Caída/Golpe)', 21, 'Dr. Juan Perez', '2026-12-04 01:26:19'),
(6, 'salud', 'enfermeria', 9, 'Atendió a Luis Garcia en enfermería: Tos · 36.0 °C · con medicamento', 21, 'Dr. Juan Perez', '2026-12-04 01:28:55'),
(7, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 2, 'Recepcionista', '2026-12-04 01:29:55'),
(8, 'recepcion', 'ingreso', 8, 'Registró la entrada de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 01:30:39'),
(9, 'comedores', 'menu', NULL, 'Copió el menú de la semana anterior', 20, 'Emilio Santoyo', '2026-12-04 01:33:15'),
(10, 'salud', 'info', 9, 'Actualizó el perfil médico de Luis Garcia', 1, 'Admin General', '2026-12-04 01:35:03'),
(11, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 02:18:56'),
(12, 'recepcion', 'ingreso', 8, 'Registró la entrada de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 02:19:07'),
(13, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 02:20:45'),
(14, 'recepcion', 'ingreso', 8, 'Registró la entrada de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 02:20:56'),
(15, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:06'),
(16, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:08'),
(17, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:08'),
(18, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:08'),
(19, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:08'),
(20, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:08'),
(21, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:09'),
(22, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:09'),
(23, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:09'),
(24, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:09'),
(25, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:09'),
(26, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:09'),
(27, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:10'),
(28, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:10'),
(29, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:10'),
(30, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:10'),
(31, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:10'),
(32, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:11'),
(33, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:11'),
(34, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:11'),
(35, 'comedores', 'kit', 8, 'Deshizo un uso de kit de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:15'),
(36, 'comedores', 'kit', 8, 'Usó pañales con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:35'),
(37, 'comedores', 'kit', 8, 'Usó toallitas húmedas con Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:22:39'),
(38, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 02:22:56'),
(39, 'comedores', 'zona', 8, 'Regresó a Omar Garcia Muñoz a la zona automática por edad', 1, 'Admin General', '2026-12-04 02:34:59'),
(40, 'comedores', 'zona', 8, 'Cambió la zona de comedor de Omar Garcia Muñoz a Comedor General', 1, 'Admin General', '2026-12-04 02:35:04'),
(41, 'comedores', 'zona', 8, 'Cambió la zona de comedor de Omar Garcia Muñoz a Lactarios', 1, 'Admin General', '2026-12-04 02:35:05'),
(42, 'comedores', 'zona', 8, 'Regresó a Omar Garcia Muñoz a la zona automática por edad', 1, 'Admin General', '2026-12-04 02:35:11'),
(43, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (padre: Luis Jose Garcia Martinez)', 1, 'Admin General', '2026-12-04 02:36:05'),
(44, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 02:36:57'),
(45, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 02:37:01'),
(46, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 02:37:10'),
(47, 'comedores', 'kit', 9, 'Deshizo un uso de kit de Luis Garcia', 1, 'Admin General', '2026-12-04 02:37:12'),
(48, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 02:37:23'),
(49, 'comedores', 'kit', 9, 'Deshizo un uso de kit de Luis Garcia', 1, 'Admin General', '2026-12-04 02:37:56'),
(50, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 02:37:57'),
(51, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 02:39:00'),
(52, 'pagos', 'pago', 9, 'Marcó como pagado diciembre 2026 de Luis Garcia', 1, 'Admin General', '2026-12-04 02:56:25'),
(53, 'pagos', 'pago', 8, 'Marcó como pagado diciembre 2026 de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:56:27'),
(54, 'pagos', 'pago', 9, 'Marcó como pagado noviembre 2026 de Luis Garcia', 1, 'Admin General', '2026-12-04 02:56:41'),
(55, 'pagos', 'pago', 8, 'Marcó como pagado noviembre 2026 de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:56:43'),
(56, 'pagos', 'pago', 9, 'Regresó a pendiente el pago de noviembre 2026 de Luis Garcia', 1, 'Admin General', '2026-12-04 02:58:33'),
(57, 'pagos', 'pago', 8, 'Regresó a pendiente el pago de noviembre 2026 de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 02:58:34'),
(58, 'pagos', 'cuota', NULL, 'Cambió la cuota mensual general a $1,500.00 (día límite: 10)', 1, 'Admin General', '2026-12-04 03:14:18'),
(59, 'pagos', 'abono', 9, 'Registró un abono de $1,500.00 a noviembre 2026 de Luis Garcia', 1, 'Admin General', '2026-12-04 03:14:41'),
(60, 'pagos', 'abono', 9, 'Eliminó un abono de Luis Garcia', 1, 'Admin General', '2026-12-04 03:14:46'),
(61, 'pagos', 'abono', 9, 'Registró un abono de $1,500.00 a noviembre 2026 de Luis Garcia', 1, 'Admin General', '2026-12-04 03:14:51'),
(62, 'pagos', 'prorroga', 8, 'Dio prórroga a Omar Garcia Muñoz para pagar noviembre 2026 hasta el 17/11', 1, 'Admin General', '2026-12-04 03:15:12'),
(63, 'pagos', 'abono', 8, 'Registró un abono de $1,000.00 a noviembre 2026 de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 03:15:19'),
(64, 'pagos', 'abono', 8, 'Registró un abono de $500.00 a noviembre 2026 de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 03:15:33'),
(65, 'pagos', 'cuota', NULL, 'Cambió la cuota mensual general a $1,500.00 (día límite: 10)', 1, 'Admin General', '2026-12-04 03:16:20'),
(66, 'pagos', 'cuota', 9, 'Quitó la cuota especial de Luis Garcia', 1, 'Admin General', '2026-12-04 03:16:23'),
(67, 'pagos', 'cuota', 8, 'Quitó la cuota especial de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 03:16:25'),
(68, 'pagos', 'pago', 9, 'Regresó a pendiente el pago de diciembre 2026 de Luis Garcia', 1, 'Admin General', '2026-12-04 03:21:15'),
(69, 'pagos', 'pago', 8, 'Regresó a pendiente el pago de diciembre 2026 de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 03:21:16'),
(70, 'pagos', 'abono', 9, 'Registró un abono de $1,500.00 a diciembre 2026 de Luis Garcia', 1, 'Admin General', '2026-12-04 03:22:02'),
(71, 'pagos', 'abono', 8, 'Registró un abono de $1,500.00 a diciembre 2026 de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 03:22:06'),
(72, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (padre: Luis Jose Garcia Martinez)', 1, 'Admin General', '2026-12-04 03:32:49'),
(73, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (padre: Luis Jose Garcia Martinez)', 1, 'Admin General', '2026-12-04 03:36:10'),
(74, 'recepcion', 'ingreso', 8, 'Registró la entrada de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 03:36:37'),
(75, 'comedores', 'agua', 9, 'Registró que Luis Garcia tomó agua', 1, 'Admin General', '2026-12-04 03:36:47'),
(76, 'comedores', 'agua', 9, 'Registró que Luis Garcia tomó agua', 1, 'Admin General', '2026-12-04 03:36:49'),
(77, 'comedores', 'agua', 9, 'Registró que Luis Garcia tomó agua', 1, 'Admin General', '2026-12-04 03:36:52'),
(78, 'comedores', 'agua', 9, 'Registró que Luis Garcia se terminó su agua', 1, 'Admin General', '2026-12-04 03:36:53'),
(79, 'comedores', 'agua', 8, 'Registró que Omar Garcia Muñoz tomó agua', 1, 'Admin General', '2026-12-04 03:36:55'),
(80, 'comedores', 'agua', 8, 'Borró un registro de agua de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 03:36:57'),
(81, 'comedores', 'kit', 9, 'Deshizo un uso de kit de Luis Garcia', 1, 'Admin General', '2026-12-04 03:37:10'),
(82, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 03:37:12'),
(83, 'comedores', 'kit', 9, 'Deshizo un uso de kit de Luis Garcia', 1, 'Admin General', '2026-12-04 03:37:13'),
(84, 'comedores', 'kit', 9, 'Usó crema para rozaduras con Luis Garcia', 1, 'Admin General', '2026-12-04 03:37:29'),
(85, 'comedores', 'kit', 9, 'Deshizo un uso de kit de Luis Garcia', 1, 'Admin General', '2026-12-04 03:37:33'),
(86, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (amigo del padre: Emilano Reyes)', 1, 'Admin General', '2026-12-04 03:38:51'),
(87, 'comedores', 'comida', 9, 'Registró que Luis Garcia comió todo en desayuno', 1, 'Admin General', '2026-12-04 03:39:33'),
(88, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (madre: Ma. Isabel Garcilita Vallejo)', 1, 'Admin General', '2026-12-04 03:43:27'),
(89, 'comedores', 'menu', NULL, 'Actualizó el menú de desayuno del 3/12: hot cakes', 1, 'Admin General', '2026-12-04 03:54:58'),
(90, 'salud', 'perfil', 9, 'Actualizó el perfil médico de Luis Garcia', 1, 'Admin General', '2026-12-04 03:56:02'),
(91, 'comedores', 'comida', 9, 'Registró que Luis Garcia comió a medias en desayuno', 1, 'Admin General', '2026-12-04 03:56:32'),
(92, 'comedores', 'comida', 9, 'Registró que Luis Garcia comió todo en desayuno', 1, 'Admin General', '2026-12-04 03:56:32'),
(93, 'comedores', 'comida', 9, 'Registró que Luis Garcia comió a medias en desayuno', 1, 'Admin General', '2026-12-04 03:56:34'),
(94, 'comedores', 'comida', 9, 'Registró que Luis Garcia comió todo en desayuno', 1, 'Admin General', '2026-12-04 03:56:35'),
(95, 'comedores', 'comida', 9, 'Registró que Luis Garcia pidió más en desayuno: Hot cakes (½ porción)', 1, 'Admin General', '2026-12-04 03:59:06'),
(96, 'comedores', 'lactario', 8, 'Registró que Omar Garcia Muñoz terminó un biberón (100 ml)', 1, 'Admin General', '2026-12-04 04:17:31'),
(97, 'comedores', 'lactario', 8, 'Registró que Omar Garcia Muñoz terminó un biberón (100 ml)', 1, 'Admin General', '2026-12-04 04:17:32'),
(98, 'comedores', 'lactario', 8, 'Registró que Omar Garcia Muñoz terminó un biberón (100 ml)', 1, 'Admin General', '2026-12-04 04:17:32'),
(99, 'comedores', 'lactario', 8, 'Registró que Omar Garcia Muñoz terminó un biberón (100 ml)', 1, 'Admin General', '2026-12-04 04:17:32'),
(100, 'comedores', 'lactario', 8, 'Registró que Omar Garcia Muñoz terminó un biberón (100 ml)', 1, 'Admin General', '2026-12-04 04:17:32'),
(101, 'comedores', 'lactario', 8, 'Registró que Omar Garcia Muñoz terminó un biberón (100 ml)', 1, 'Admin General', '2026-12-04 04:17:32'),
(102, 'comedores', 'lactario', 8, 'Registró que Omar Garcia Muñoz terminó un biberón (100 ml)', 1, 'Admin General', '2026-12-04 04:17:35'),
(103, 'comedores', 'lactario', 8, 'Borró un registro de lactario de Omar Garcia Muñoz', 1, 'Admin General', '2026-12-04 04:17:41'),
(104, 'admision', 'perfil', 9, 'Registró el sexo de Luis Garcia (Niño)', 1, 'Admin General', '2026-12-04 04:19:31'),
(105, 'salud', 'perfil', 9, 'Activó \"cuidar porciones\" para Luis Garcia', 1, 'Admin General', '2026-12-04 04:19:34'),
(106, 'salud', 'perfil', 9, 'Quitó \"cuidar porciones\" a Luis Garcia', 1, 'Admin General', '2026-12-04 04:19:41'),
(107, 'comedores', 'crecimiento', 9, 'Registró peso/talla de Luis Garcia · 20 kg · 95.3 cm', 1, 'Admin General', '2026-12-04 04:20:08'),
(108, 'comedores', 'menu', NULL, 'Actualizó el menú de colación matutina del 3/12: caldo de pollo', 1, 'Admin General', '2026-12-04 04:20:46'),
(109, 'comedores', 'comida', 9, 'Registró que Luis Garcia comió todo en colación matutina', 1, 'Admin General', '2026-12-04 04:21:03'),
(110, 'comedores', 'crecimiento', 9, 'Registró peso/talla de Luis Garcia · 16 kg · 95.3 cm', 1, 'Admin General', '2026-12-04 04:21:43'),
(111, 'comedores', 'crecimiento', 9, 'Registró peso/talla de Luis Garcia · 18 kg · 95.4 cm', 1, 'Admin General', '2026-12-04 04:22:40'),
(112, 'comedores', 'comida', 9, 'Registró que Luis Garcia pidió más en colación matutina: Manzana (Poquito) · cuidar porciones', 1, 'Admin General', '2026-12-04 04:23:19'),
(113, 'comedores', 'comida', 9, 'Registró que Luis Garcia comió todo en comida', 1, 'Admin General', '2026-12-04 04:23:29'),
(114, 'comedores', 'comida', 9, 'Borró el registro de comida de Luis Garcia', 1, 'Admin General', '2026-12-04 04:23:35'),
(115, 'salud', 'enfermeria', 9, 'Envió a Luis Garcia a enfermería: Pide más comida con frecuencia', 1, 'Admin General', '2026-12-04 04:23:44'),
(116, 'salud', 'enfermeria', 9, 'Atendió a Luis Garcia en enfermería: Otro', 21, 'Dr. Juan Perez', '2026-12-04 04:27:11'),
(117, 'salud', 'enfermeria', 9, 'Atendió a Luis Garcia en enfermería: Otro · 36.0 °C', 21, 'Dr. Juan Perez', '2026-12-04 04:28:25'),
(118, 'comedores', 'crecimiento', 9, 'Registró peso/talla de Luis Garcia · 18.2 kg · 95 cm', 1, 'Admin General', '2026-12-04 04:49:00'),
(119, 'salud', 'perfil', 9, 'Activó \"cuidar porciones\" para Luis Garcia', 1, 'Admin General', '2026-12-04 04:49:02'),
(120, 'salud', 'perfil', 9, 'Activó \"cuidar porciones\" para Luis Garcia', 1, 'Admin General', '2026-12-04 04:49:10'),
(121, 'salud', 'enfermeria', 9, 'Envió a Luis Garcia a enfermería: Pide más comida con frecuencia', 1, 'Admin General', '2026-12-04 04:49:18'),
(122, 'salud', 'enfermeria', 9, 'Atendió a Luis Garcia en enfermería: Otro · 36.0 °C', 21, 'Dr. Juan Perez', '2026-12-04 04:50:44'),
(123, 'comedores', 'plan', 9, 'Indicó a Comedor para Luis Garcia: No repetir el platillo (solo agua, verdura o fruta); Si pide más, solo verdura o fruta; Ofrecer agua antes de repetir', 21, 'Dr. Juan Perez', '2026-12-04 04:50:44'),
(124, 'recepcion', 'aviso', 9, 'Avisó a los papás de Luis Garcia: revisión de peso y alimentación (llamada)', 21, 'Dr. Juan Perez', '2026-12-04 04:50:44'),
(125, 'salud', 'enfermeria', 9, 'Envió a Luis Garcia a enfermería: Pide más comida con frecuencia', 1, 'Admin General', '2026-12-04 04:51:34'),
(126, 'salud', 'enfermeria', 9, 'Atendió a Luis Garcia en enfermería: Otro · 36.0 °C', 21, 'Dr. Juan Perez', '2026-12-04 04:52:20'),
(127, 'comedores', 'plan', 9, 'Indicó a Comedor para Luis Garcia: No repetir el platillo (solo agua, verdura o fruta); Si pide más, solo verdura o fruta; Ofrecer agua antes de repetir', 21, 'Dr. Juan Perez', '2026-12-04 04:52:20'),
(128, 'recepcion', 'aviso', 9, 'Dejó un aviso de Enfermería para entregar a los papás de Luis Garcia en la salida', 21, 'Dr. Juan Perez', '2026-12-04 04:52:20'),
(129, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 04:52:43'),
(130, 'recepcion', 'aviso', 9, 'Entregó el aviso a los papás de Luis Garcia (impreso)', 1, 'Admin General', '2026-12-04 04:52:58'),
(131, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 04:53:16'),
(132, 'salud', 'enfermeria', 9, 'Envió a Luis Garcia a enfermería: Pide más comida con frecuencia', 1, 'Admin General', '2026-12-04 04:53:28'),
(133, 'salud', 'enfermeria', 9, 'Atendió a Luis Garcia en enfermería: Otro · 36.0 °C', 21, 'Dr. Juan Perez', '2026-12-04 04:53:50'),
(134, 'comedores', 'plan', 9, 'Indicó a Comedor para Luis Garcia: No repetir el platillo (solo agua, verdura o fruta); Si pide más, solo verdura o fruta; Ofrecer agua antes de repetir', 21, 'Dr. Juan Perez', '2026-12-04 04:53:50'),
(135, 'recepcion', 'aviso', 9, 'Dejó un aviso de Enfermería para entregar a los papás de Luis Garcia en la salida', 21, 'Dr. Juan Perez', '2026-12-04 04:53:50'),
(136, 'recepcion', 'aviso', 9, 'Entregó el aviso a los papás de Luis Garcia (en persona)', 1, 'Admin General', '2026-12-04 04:55:00'),
(137, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 05:03:34'),
(138, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 05:03:44'),
(139, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 05:04:22'),
(140, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 05:04:44'),
(141, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 05:04:55'),
(142, 'salud', 'enfermeria', 9, 'Envió a Luis Garcia a enfermería: Pide más comida con frecuencia', 1, 'Admin General', '2026-12-04 05:09:40'),
(143, 'salud', 'enfermeria', 9, 'Atendió a Luis Garcia en enfermería: Otro · 36.0 °C', 21, 'Dr. Juan Perez', '2026-12-04 05:10:02'),
(144, 'comedores', 'plan', 9, 'Indicó a Comedor para Luis Garcia: No repetir el platillo (solo agua, verdura o fruta); Si pide más, solo verdura o fruta; Ofrecer agua antes de repetir', 21, 'Dr. Juan Perez', '2026-12-04 05:10:02'),
(145, 'recepcion', 'aviso', 9, 'Dejó un aviso de Enfermería para entregar a los papás de Luis Garcia en la salida', 21, 'Dr. Juan Perez', '2026-12-04 05:10:02'),
(146, 'recepcion', 'aviso', 9, 'Entregó el aviso a los papás de Luis Garcia (impreso)', 1, 'Admin General', '2026-12-04 05:10:17'),
(147, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 05:10:31'),
(148, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 05:11:46'),
(149, 'recepcion', 'salida', 8, 'Registró la salida de Omar Garcia Muñoz (madre: Valeria Martinez)', 1, 'Admin General', '2026-12-04 05:16:09'),
(150, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 05:19:17'),
(151, 'comedores', 'kit', 9, 'Usó toallitas húmedas con Luis Garcia', 1, 'Admin General', '2026-12-04 05:19:18'),
(152, 'comedores', 'kit', 9, 'Usó cambio de ropa completo con Luis Garcia', 1, 'Admin General', '2026-12-04 05:19:19'),
(153, 'comedores', 'kit', 9, 'Usó crema para rozaduras con Luis Garcia', 1, 'Admin General', '2026-12-04 05:19:20'),
(154, 'comedores', 'kit', 9, 'Usó crema para rozaduras con Luis Garcia', 1, 'Admin General', '2026-12-04 05:19:24'),
(155, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (padre: Luis Jose Garcia Martinez)', 1, 'Admin General', '2026-12-04 05:19:50'),
(156, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (padre: Luis Jose Garcia Martinez)', 1, 'Admin General', '2026-12-04 05:20:01'),
(157, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (padre: Luis Jose Garcia Martinez)', 1, 'Admin General', '2026-12-04 05:23:06'),
(158, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 05:23:18'),
(159, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 05:23:18'),
(160, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 05:23:19'),
(161, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 05:23:20'),
(162, 'comedores', 'kit', 9, 'Usó toallitas húmedas con Luis Garcia', 1, 'Admin General', '2026-12-04 05:23:23'),
(163, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (padre: Luis Jose Garcia Martinez)', 1, 'Admin General', '2026-12-04 05:23:44'),
(164, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (padre: Luis Jose Garcia Martinez)', 1, 'Admin General', '2026-12-04 05:24:39'),
(165, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 14:25:48'),
(166, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 14:25:53'),
(167, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 14:25:54'),
(168, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 14:25:56'),
(169, 'comedores', 'kit', 9, 'Usó toallitas húmedas con Luis Garcia', 1, 'Admin General', '2026-12-04 14:25:57'),
(170, 'comedores', 'kit', 9, 'Usó toallitas húmedas con Luis Garcia', 1, 'Admin General', '2026-12-04 14:25:58'),
(171, 'salud', 'enfermeria', 9, 'Envió a Luis Garcia a enfermería: Pide más comida con frecuencia', 1, 'Admin General', '2026-12-04 14:26:21'),
(172, 'salud', 'enfermeria', 9, 'Atendió a Luis Garcia en enfermería: Otro · 36.0 °C', 21, 'Dr. Juan Perez', '2026-12-04 14:27:21'),
(173, 'comedores', 'plan', 9, 'Indicó a Comedor para Luis Garcia: No repetir el platillo (solo agua, verdura o fruta); Si pide más, solo verdura o fruta; Ofrecer agua antes de repetir', 21, 'Dr. Juan Perez', '2026-12-04 14:27:21'),
(174, 'recepcion', 'aviso', 9, 'Dejó un aviso de Enfermería para entregar a los papás de Luis Garcia en la salida', 21, 'Dr. Juan Perez', '2026-12-04 14:27:21'),
(175, 'recepcion', 'aviso', 9, 'Entregó el aviso a los papás de Luis Garcia (en persona)', 1, 'Admin General', '2026-12-04 14:28:03'),
(176, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (tía: Carmen Garcilita) · la guardería puso toallitas húmedas 1 (deben reponerlo)', 1, 'Admin General', '2026-12-04 14:28:13'),
(177, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (tía: Carmen Garcilita) · repusieron toallitas húmedas 1', 1, 'Admin General', '2026-12-04 14:30:14'),
(178, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (tía: Carmen Garcilita)', 1, 'Admin General', '2026-12-04 14:30:26'),
(179, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (madre: Ma. Isabel Garcilita Vallejo)', 1, 'Admin General', '2026-12-04 14:34:20'),
(180, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 14:34:35'),
(181, 'comedores', 'kit', 9, 'Usó pañales con Luis Garcia', 1, 'Admin General', '2026-12-04 14:34:37'),
(182, 'comedores', 'kit', 9, 'Usó cambio de ropa completo con Luis Garcia', 1, 'Admin General', '2026-12-04 14:34:38'),
(183, 'comedores', 'kit', 9, 'Usó crema para rozaduras con Luis Garcia', 1, 'Admin General', '2026-12-04 14:34:39'),
(184, 'comedores', 'kit', 9, 'Usó babero con Luis Garcia', 1, 'Admin General', '2026-12-04 14:34:42'),
(185, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (madre: Ma. Isabel Garcilita Vallejo)', 1, 'Admin General', '2026-12-04 14:34:55'),
(186, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (madre: Ma. Isabel Garcilita Vallejo)', 1, 'Admin General', '2026-12-04 14:36:05'),
(187, 'recepcion', 'salida', 9, 'Registró la salida de Luis Garcia (madre: Ma. Isabel Garcilita Vallejo)', 1, 'Admin General', '2026-12-04 14:37:53'),
(188, 'recepcion', 'ingreso', 9, 'Registró la entrada de Luis Garcia (madre: Ma. Isabel Garcilita Vallejo)', 1, 'Admin General', '2026-12-04 14:38:03'),
(189, 'comedores', 'agua', 9, 'Registró que Luis Garcia tomó agua', 1, 'Admin General', '2026-12-04 14:38:15'),
(190, 'comedores', 'agua', 9, 'Registró que Luis Garcia tomó agua', 1, 'Admin General', '2026-12-04 14:38:17'),
(191, 'comedores', 'kit', 9, 'Usó toallitas húmedas con Luis Garcia', 1, 'Admin General', '2026-12-04 14:38:23'),
(192, 'comedores', 'kit', 9, 'Usó toallitas húmedas con Luis Garcia', 1, 'Admin General', '2026-12-04 14:38:25');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `administraciones_medicamento`
--

CREATE TABLE `administraciones_medicamento` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `receta_id` int DEFAULT NULL,
  `visita_id` int DEFAULT NULL,
  `origen` enum('Receta','Enfermería') NOT NULL,
  `medicamento` varchar(150) NOT NULL,
  `dosis` varchar(120) NOT NULL,
  `via` varchar(30) DEFAULT 'Oral',
  `horario_programado` char(5) DEFAULT NULL,
  `resultado` varchar(40) DEFAULT 'Completa',
  `motivo` varchar(255) DEFAULT NULL,
  `administrado_por` varchar(100) NOT NULL,
  `autorizado_tutor` tinyint(1) DEFAULT '0',
  `autorizo_nombre` varchar(100) DEFAULT NULL,
  `observaciones` text,
  `fecha_local` date NOT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `administraciones_medicamento`
--

INSERT INTO `administraciones_medicamento` (`id`, `menor_id`, `receta_id`, `visita_id`, `origen`, `medicamento`, `dosis`, `via`, `horario_programado`, `resultado`, `motivo`, `administrado_por`, `autorizado_tutor`, `autorizo_nombre`, `observaciones`, `fecha_local`, `fecha_hora`) VALUES
(1, 9, NULL, 1, 'Enfermería', 'Suero bebible', '125 ml', 'Oral', NULL, 'Completa', 'Dolor de cabeza', 'Admin General', 1, 'Ana Perez', NULL, '2026-11-23', '2026-11-23 14:43:35'),
(2, 9, NULL, 2, 'Enfermería', 'Suero', '125 ml', 'Oral', NULL, 'Completa', 'Fiebre', 'Admin General', 1, 'Luis Jose', NULL, '2026-11-23', '2026-11-23 16:32:37'),
(3, 9, NULL, 3, 'Enfermería', 'Suero', '125 ml', 'Oral', NULL, 'Completa', 'Visita a enfermería', 'Admin General', 1, 'Luis Jose', NULL, '2026-11-23', '2026-11-24 01:22:40'),
(4, 9, NULL, 5, 'Enfermería', 'pastilla de paracetamol', '200 g', 'Oral', NULL, 'Completa', 'Tos', 'Dr. Juan Perez', 1, 'Lui cuidador', NULL, '2026-12-03', '2026-12-04 01:28:55');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `alergias_menor`
--

CREATE TABLE `alergias_menor` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `alergeno` varchar(100) NOT NULL,
  `tipo` varchar(30) NOT NULL DEFAULT 'Alimento',
  `reaccion` varchar(255) DEFAULT NULL,
  `severidad` enum('Leve','Moderada','Grave') NOT NULL DEFAULT 'Moderada',
  `orden` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `alergias_menor`
--

INSERT INTO `alergias_menor` (`id`, `menor_id`, `alergeno`, `tipo`, `reaccion`, `severidad`, `orden`) VALUES
(44, 9, 'a la miel', 'Otro', 'estornudos, picazon en la garganta', 'Leve', 0),
(45, 9, 'al cacahuate', 'Otro', 'ronchas', 'Leve', 1),
(46, 9, 'y polen de las flores', 'Otro', 'estornudos', 'Moderada', 2),
(47, 9, 'fresas', 'Otro', NULL, 'Moderada', 3),
(48, 9, 'calabaza', 'Otro', NULL, 'Moderada', 4),
(49, 8, 'Ninguna conocida', 'Otro', NULL, 'Moderada', 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `autorizados`
--

CREATE TABLE `autorizados` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `parentesco` varchar(50) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `foto_url` varchar(255) NOT NULL,
  `curp_url` varchar(255) NOT NULL,
  `acta_url` varchar(255) NOT NULL,
  `ine_url` varchar(255) NOT NULL,
  `codigo_id` varchar(50) NOT NULL,
  `es_tutor` tinyint(1) NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `autorizados`
--

INSERT INTO `autorizados` (`id`, `menor_id`, `nombre`, `parentesco`, `telefono`, `foto_url`, `curp_url`, `acta_url`, `ine_url`, `codigo_id`, `es_tutor`) VALUES
(21, 8, 'Luis Jose Garcia', 'Padre', '4661386569', '/uploads/1795105889575-976420586.png', '/uploads/1795105889576-460609131.pdf', '/uploads/1795105889576-609693415.pdf', '/uploads/1795105889596-105702036.jpeg', 'AUT-UQK4J-9674', 1),
(22, 8, 'Valeria Martinez', 'Madre', '2661234567', '/uploads/1795105889599-971285283.png', '/uploads/1795105889601-290734132.pdf', '/uploads/1795105889604-942044528.pdf', '/uploads/1795105889625-411809542.jpeg', 'AUT-X5F5T-9674', 0),
(23, 8, 'Emilano Reyes', 'Amigo del padre', '4451317172', '/uploads/1795105889638-201087435.webp', '/uploads/1795105889639-727010474.pdf', '/uploads/1795105889642-405299179.pdf', '/uploads/1795105889658-969845432.jpeg', 'AUT-K7VFI-9674', 0),
(24, 9, 'Luis Jose Garcia Martinez', 'Padre', '4661083538', '/uploads/1795113964464-937758596.png', '/uploads/1795113964467-389946579.pdf', '/uploads/1795113964469-322294206.pdf', '/uploads/1795113964475-359204819.jpeg', 'AUT-N56NU-4561', 1),
(25, 9, 'Ma. Isabel Garcilita Vallejo', 'Madre', '4662764138', '/uploads/1795113964477-522737330.png', '/uploads/1795113964478-801629910.pdf', '/uploads/1795113964483-838903501.pdf', '/uploads/1795113964500-544913836.jpeg', 'AUT-HPSAK-4561', 0),
(26, 9, 'Carmen Garcilita', 'Tía', '4664445566', '/uploads/1795113964500-279841197.png', '/uploads/1795113964501-474446143.pdf', '/uploads/1795113964504-869639978.pdf', '/uploads/1795113964536-677987342.jpeg', 'AUT-37VCJ-4561', 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `avisos_padres`
--

CREATE TABLE `avisos_padres` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `origen` varchar(40) NOT NULL DEFAULT 'Enfermería',
  `asunto` varchar(120) NOT NULL,
  `mensaje` text NOT NULL,
  `creado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP,
  `notificado` tinyint(1) NOT NULL DEFAULT '0',
  `medio` varchar(40) DEFAULT NULL,
  `notificado_por` varchar(100) DEFAULT NULL,
  `fecha_notificacion` datetime DEFAULT NULL,
  `visita_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `avisos_padres`
--

INSERT INTO `avisos_padres` (`id`, `menor_id`, `origen`, `asunto`, `mensaje`, `creado_por`, `fecha_hora`, `notificado`, `medio`, `notificado_por`, `fecha_notificacion`, `visita_id`) VALUES
(1, 9, 'Enfermería', 'Revisión de peso y alimentación', 'Hola, les saludamos de Guardería La Oruga. Hoy Enfermería revisó a Luis por su alimentación y su peso (última medición: 18.2 kg y 95 cm). Su peso está por encima de lo esperado para su edad según las tablas de la OMS. Para apoyarle, en la guardería vamos a: no repetir el platillo (solo agua, verdura o fruta); si pide más, solo verdura o fruta; ofrecer agua antes de repetir. Lo volveremos a revisar alrededor del 2 ene 2027. Les recomendamos comentarlo con su pediatra y compartirnos cualquier indicación que les dé. Con gusto platicamos si tienen dudas.', 'Dr. Juan Perez', '2026-12-04 04:50:44', 1, 'Llamada', 'Dr. Juan Perez', '2026-12-04 04:50:44', 8),
(2, 9, 'Enfermería', 'Revisión de peso y alimentación', 'Hola, les saludamos de Guardería La Oruga. Hoy Enfermería revisó a Luis por su alimentación y su peso (última medición: 18.2 kg y 95 cm). Su peso está por encima de lo esperado para su edad según las tablas de la OMS. Para apoyarle, en la guardería vamos a: no repetir el platillo (solo agua, verdura o fruta); si pide más, solo verdura o fruta; ofrecer agua antes de repetir. Lo volveremos a revisar alrededor del 2 ene 2027. Les recomendamos comentarlo con su pediatra y compartirnos cualquier indicación que les dé. Con gusto platicamos si tienen dudas.', 'Dr. Juan Perez', '2026-12-04 04:52:20', 1, 'Impreso', 'Admin General', '2026-12-04 04:52:58', 9),
(3, 9, 'Enfermería', 'Revisión de peso y alimentación', 'Hola, les saludamos de Guardería La Oruga. Hoy Enfermería revisó a Luis por su alimentación y su peso (última medición: 18.2 kg y 95 cm). Su peso está por encima de lo esperado para su edad según las tablas de la OMS. Para apoyarle, en la guardería vamos a: no repetir el platillo (solo agua, verdura o fruta); si pide más, solo verdura o fruta; ofrecer agua antes de repetir. Lo volveremos a revisar alrededor del 2 ene 2027. Les recomendamos comentarlo con su pediatra y compartirnos cualquier indicación que les dé. Con gusto platicamos si tienen dudas.', 'Dr. Juan Perez', '2026-12-04 04:53:50', 1, 'En persona', 'Admin General', '2026-12-04 04:55:00', 10),
(4, 9, 'Enfermería', 'Revisión de peso y alimentación', 'Hola, les saludamos de Guardería La Oruga. Hoy Enfermería revisó a Luis por su alimentación y su peso (última medición: 18.2 kg y 95 cm). Su peso está por encima de lo esperado para su edad según las tablas de la OMS. Para apoyarle, en la guardería vamos a: no repetir el platillo (solo agua, verdura o fruta); si pide más, solo verdura o fruta; ofrecer agua antes de repetir. Lo volveremos a revisar alrededor del 2 ene 2027. Les recomendamos comentarlo con su pediatra y compartirnos cualquier indicación que les dé. Con gusto platicamos si tienen dudas.', 'Dr. Juan Perez', '2026-12-04 05:10:02', 1, 'Impreso', 'Admin General', '2026-12-04 05:10:17', 11),
(5, 9, 'Enfermería', 'Revisión de peso y alimentación', 'Hola, les saludamos de Guardería La Oruga. Hoy Enfermería revisó a Luis por su alimentación y su peso (última medición: 18.2 kg y 95 cm). Su peso está por encima de lo esperado para su edad según las tablas de la OMS. Para apoyarle, en la guardería vamos a: no repetir el platillo (solo agua, verdura o fruta); si pide más, solo verdura o fruta; ofrecer agua antes de repetir. Lo volveremos a revisar alrededor del 3 ene 2027. Les recomendamos comentarlo con su pediatra y compartirnos cualquier indicación que les dé. Con gusto platicamos si tienen dudas.', 'Dr. Juan Perez', '2026-12-04 14:27:21', 1, 'En persona', 'Admin General', '2026-12-04 14:28:03', 12);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `avisos_preescolar`
--

CREATE TABLE `avisos_preescolar` (
  `menor_id` int NOT NULL,
  `notificado_por` varchar(100) DEFAULT NULL,
  `fecha_notificacion` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `comedores_asignacion`
--

CREATE TABLE `comedores_asignacion` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `autonomia` enum('Requiere Asistencia (Lactantes)','Come Solo (Comedor General)') NOT NULL,
  `zona_asignada` varchar(100) NOT NULL,
  `observaciones_nutricion` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `condiciones_medicas`
--

CREATE TABLE `condiciones_medicas` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `severidad` enum('Leve','Moderada','Grave') NOT NULL DEFAULT 'Leve',
  `indicaciones` text,
  `plan_crisis` text,
  `orden` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `condiciones_medicas`
--

INSERT INTO `condiciones_medicas` (`id`, `menor_id`, `nombre`, `severidad`, `indicaciones`, `plan_crisis`, `orden`) VALUES
(9, 9, 'Epilepsia', 'Grave', NULL, '1. No sujetarlo ni meter nada en su boca.\n2. Retirar objetos cercanos y proteger su cabeza.\n3. Tomar el tiempo de la crisis.\n4. Al terminar, colocarlo de lado.\n5. Si dura más de 5 minutos o se repite: llamar al 911 y al tutor.', 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion`
--

CREATE TABLE `configuracion` (
  `clave` varchar(50) NOT NULL,
  `valor` varchar(255) DEFAULT NULL,
  `actualizado_por` varchar(100) DEFAULT NULL,
  `actualizado_en` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `configuracion`
--

INSERT INTO `configuracion` (`clave`, `valor`, `actualizado_por`, `actualizado_en`) VALUES
('cuota_mensual', '1500', 'Admin General', '2026-12-04 03:14:18'),
('dia_limite_pago', '10', 'Admin General', '2026-12-04 03:14:18');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `consumo_alimentos`
--

CREATE TABLE `consumo_alimentos` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `fecha_local` date NOT NULL,
  `tiempo` varchar(30) NOT NULL,
  `consumo` enum('Todo','A medias','Nada') NOT NULL,
  `cantidad_ml` int DEFAULT NULL,
  `motivo` varchar(120) DEFAULT NULL,
  `observaciones` text,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `consumo_alimentos`
--

INSERT INTO `consumo_alimentos` (`id`, `menor_id`, `fecha_local`, `tiempo`, `consumo`, `cantidad_ml`, `motivo`, `observaciones`, `registrado_por`, `fecha_hora`) VALUES
(3, 8, '2026-11-23', 'Colación vespertina', 'Todo', 60, NULL, NULL, 'Admin General', '2026-11-24 05:34:31'),
(5, 8, '2026-11-23', 'Desayuno', 'A medias', 60, NULL, NULL, 'Admin General', '2026-11-24 02:56:57'),
(7, 9, '2026-11-23', 'Comida', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-11-24 05:34:44'),
(8, 8, '2026-11-23', 'Comida', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-11-24 05:34:46'),
(9, 9, '2026-11-23', 'Colación matutina', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-11-24 05:34:49'),
(10, 8, '2026-11-23', 'Colación matutina', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-11-24 05:34:50'),
(12, 9, '2026-11-26', 'Desayuno', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-11-26 16:16:01'),
(13, 9, '2026-11-26', 'Colación matutina', 'Nada', NULL, 'Sin apetito', 'decaido se noto', 'Admin General', '2026-11-26 16:28:32'),
(14, 9, '2026-11-26', 'Comida', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-11-26 16:28:10'),
(15, 9, '2026-11-26', 'Colación vespertina', 'A medias', NULL, NULL, NULL, 'Admin General', '2026-11-26 16:28:14'),
(18, 9, '2026-12-02', 'Desayuno', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-12-03 01:23:08'),
(19, 9, '2026-12-02', 'Colación matutina', 'A medias', NULL, NULL, NULL, 'Admin General', '2026-12-03 01:23:11'),
(20, 9, '2026-12-02', 'Colación vespertina', 'Nada', NULL, 'Sin apetito', NULL, 'Admin General', '2026-12-03 01:23:23'),
(21, 9, '2026-12-03', 'Desayuno', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-12-04 03:56:35'),
(26, 9, '2026-12-03', 'Colación matutina', 'Todo', NULL, NULL, NULL, 'Admin General', '2026-12-04 04:21:03');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cuotas_menor`
--

CREATE TABLE `cuotas_menor` (
  `menor_id` int NOT NULL,
  `monto` decimal(10,2) NOT NULL,
  `nota` varchar(150) DEFAULT NULL,
  `actualizado_por` varchar(100) DEFAULT NULL,
  `actualizado_en` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `derivaciones_enfermeria`
--

CREATE TABLE `derivaciones_enfermeria` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `origen` varchar(30) NOT NULL DEFAULT 'Comedor',
  `motivo` varchar(255) NOT NULL,
  `detalle` text,
  `fecha_local` date NOT NULL,
  `estado` enum('Pendiente','Atendida','Descartada') NOT NULL DEFAULT 'Pendiente',
  `visita_id` int DEFAULT NULL,
  `creado_por` varchar(100) DEFAULT NULL,
  `atendido_por` varchar(100) DEFAULT NULL,
  `nota_cierre` varchar(255) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP,
  `fecha_atencion` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `derivaciones_enfermeria`
--

INSERT INTO `derivaciones_enfermeria` (`id`, `menor_id`, `origen`, `motivo`, `detalle`, `fecha_local`, `estado`, `visita_id`, `creado_por`, `atendido_por`, `nota_cierre`, `fecha_hora`, `fecha_atencion`) VALUES
(1, 9, 'Comedor', 'No comió (Colación matutina): Sin apetito', 'decaido se noto', '2026-11-26', 'Atendida', 4, 'Admin General', 'Dr. Juan Perez', NULL, '2026-11-26 16:28:32', '2026-12-03 00:58:35'),
(2, 9, 'Comedor', 'No comió (Colación vespertina): Sin apetito', NULL, '2026-12-02', 'Descartada', NULL, 'Admin General', 'Admin General', 'Revisado: sin problema de salud', '2026-12-03 01:23:23', '2026-12-03 01:36:30'),
(3, 9, 'Comedor', 'Pide más comida con frecuencia', 'Pidió más 2 veces en los últimos 7 días. Tiene porciones cuidadas (IMC: sobrepeso). Revisar peso y alimentación.', '2026-12-03', 'Atendida', 6, 'Admin General', 'Dr. Juan Perez', NULL, '2026-12-04 04:23:44', '2026-12-04 04:27:11'),
(4, 9, 'Comedor', 'Pide más comida con frecuencia', 'Pidió más 2 veces en los últimos 7 días. Tiene porciones cuidadas (indicación registrada, IMC: obesidad). Revisar peso y alimentación.', '2026-12-03', 'Atendida', 8, 'Admin General', 'Dr. Juan Perez', NULL, '2026-12-04 04:49:18', '2026-12-04 04:50:44'),
(5, 9, 'Comedor', 'Pide más comida con frecuencia', 'Pidió más 2 veces en los últimos 7 días. Tiene porciones cuidadas (indicación registrada, IMC: obesidad). Revisar peso y alimentación.', '2026-12-03', 'Atendida', 9, 'Admin General', 'Dr. Juan Perez', NULL, '2026-12-04 04:51:34', '2026-12-04 04:52:20'),
(6, 9, 'Comedor', 'Pide más comida con frecuencia', 'Pidió más 2 veces en los últimos 7 días. Tiene porciones cuidadas (indicación registrada, IMC: obesidad). Revisar peso y alimentación.', '2026-12-03', 'Atendida', 10, 'Admin General', 'Dr. Juan Perez', NULL, '2026-12-04 04:53:28', '2026-12-04 04:53:50'),
(7, 9, 'Comedor', 'Pide más comida con frecuencia', 'Pidió más 2 veces en los últimos 7 días. Tiene porciones cuidadas (indicación registrada, IMC: obesidad). Revisar peso y alimentación.', '2026-12-03', 'Atendida', 11, 'Admin General', 'Dr. Juan Perez', NULL, '2026-12-04 05:09:40', '2026-12-04 05:10:02'),
(8, 9, 'Comedor', 'Pide más comida con frecuencia', 'Pidió más 2 veces en los últimos 7 días. Tiene porciones cuidadas (indicación registrada, IMC: obesidad). Revisar peso y alimentación.', '2026-12-04', 'Atendida', 12, 'Admin General', 'Dr. Juan Perez', NULL, '2026-12-04 14:26:21', '2026-12-04 14:27:21');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `entregas_recepcion`
--

CREATE TABLE `entregas_recepcion` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `fecha_local` date NOT NULL,
  `articulo` varchar(80) NOT NULL,
  `cantidad` int NOT NULL DEFAULT '0',
  `ml` int DEFAULT NULL,
  `tipo` varchar(40) DEFAULT NULL,
  `bitacora_id` int DEFAULT NULL,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `entregas_recepcion`
--

INSERT INTO `entregas_recepcion` (`id`, `menor_id`, `fecha_local`, `articulo`, `cantidad`, `ml`, `tipo`, `bitacora_id`, `registrado_por`, `fecha_hora`) VALUES
(1, 9, '2026-12-02', 'Pañales', 4, NULL, NULL, 46, 'Admin General', '2026-12-03 01:20:07'),
(2, 9, '2026-12-02', 'Toallitas húmedas', 1, NULL, NULL, 46, 'Admin General', '2026-12-03 01:20:07'),
(3, 9, '2026-12-02', 'Cambio de ropa completo', 3, NULL, NULL, 46, 'Admin General', '2026-12-03 01:20:07'),
(4, 8, '2026-12-02', 'Pañales', 5, NULL, NULL, 48, 'Admin General', '2026-12-03 01:28:45'),
(5, 8, '2026-12-02', 'Toallitas húmedas', 1, NULL, NULL, 48, 'Admin General', '2026-12-03 01:28:45'),
(6, 8, '2026-12-02', 'Cambio de ropa completo', 2, NULL, NULL, 48, 'Admin General', '2026-12-03 01:28:45'),
(7, 8, '2026-12-02', 'Crema para rozaduras', 1, NULL, NULL, 48, 'Admin General', '2026-12-03 01:28:45'),
(8, 8, '2026-12-02', 'Biberón / fórmula', 4, NULL, NULL, 48, 'Admin General', '2026-12-03 01:28:45'),
(9, 8, '2026-12-02', 'Babero', 2, NULL, NULL, 48, 'Admin General', '2026-12-03 01:28:45'),
(10, 8, '2026-12-02', 'Biberones preparados', 4, 30, 'Leche materna', 48, 'Admin General', '2026-12-03 01:28:45'),
(11, 8, '2026-12-03', 'Pañales', 5, NULL, NULL, 50, 'Admin General', '2026-12-04 01:22:59'),
(12, 8, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 50, 'Admin General', '2026-12-04 01:22:59'),
(13, 8, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 50, 'Admin General', '2026-12-04 01:22:59'),
(14, 8, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 50, 'Admin General', '2026-12-04 01:22:59'),
(15, 8, '2026-12-03', 'Biberón / fórmula', 3, NULL, NULL, 50, 'Admin General', '2026-12-04 01:22:59'),
(16, 8, '2026-12-03', 'Babero', 2, NULL, NULL, 50, 'Admin General', '2026-12-04 01:22:59'),
(17, 8, '2026-12-03', 'Biberones preparados', 3, 120, 'Fórmula', 50, 'Admin General', '2026-12-04 01:22:59'),
(18, 8, '2026-12-03', 'Pañales', 5, NULL, NULL, 52, 'Admin General', '2026-12-04 01:30:39'),
(19, 8, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 52, 'Admin General', '2026-12-04 01:30:39'),
(20, 8, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 52, 'Admin General', '2026-12-04 01:30:39'),
(21, 8, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 52, 'Admin General', '2026-12-04 01:30:39'),
(22, 8, '2026-12-03', 'Biberón / fórmula', 3, NULL, NULL, 52, 'Admin General', '2026-12-04 01:30:39'),
(23, 8, '2026-12-03', 'Babero', 2, NULL, NULL, 52, 'Admin General', '2026-12-04 01:30:39'),
(24, 8, '2026-12-03', 'Pañales', 5, NULL, NULL, 54, 'Admin General', '2026-12-04 02:19:07'),
(25, 8, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 54, 'Admin General', '2026-12-04 02:19:07'),
(26, 8, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 54, 'Admin General', '2026-12-04 02:19:07'),
(27, 8, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 54, 'Admin General', '2026-12-04 02:19:07'),
(28, 8, '2026-12-03', 'Biberón / fórmula', 3, NULL, NULL, 54, 'Admin General', '2026-12-04 02:19:07'),
(29, 8, '2026-12-03', 'Babero', 2, NULL, NULL, 54, 'Admin General', '2026-12-04 02:19:07'),
(30, 8, '2026-12-03', 'Pañales', 5, NULL, NULL, 56, 'Admin General', '2026-12-04 02:20:56'),
(31, 8, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 56, 'Admin General', '2026-12-04 02:20:56'),
(32, 8, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 56, 'Admin General', '2026-12-04 02:20:56'),
(33, 8, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 56, 'Admin General', '2026-12-04 02:20:56'),
(34, 8, '2026-12-03', 'Biberón / fórmula', 3, NULL, NULL, 56, 'Admin General', '2026-12-04 02:20:56'),
(35, 8, '2026-12-03', 'Babero', 2, NULL, NULL, 56, 'Admin General', '2026-12-04 02:20:56'),
(36, 9, '2026-12-03', 'Pañales', 1, NULL, NULL, 58, 'Admin General', '2026-12-04 02:36:05'),
(37, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 58, 'Admin General', '2026-12-04 02:36:05'),
(38, 9, '2026-12-03', 'Cambio de ropa completo', 3, NULL, NULL, 58, 'Admin General', '2026-12-04 02:36:05'),
(39, 9, '2026-12-03', 'Bolsa para ropa sucia', 2, NULL, NULL, 58, 'Admin General', '2026-12-04 02:36:05'),
(40, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 63, 'Admin General', '2026-12-04 03:36:10'),
(41, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 63, 'Admin General', '2026-12-04 03:36:10'),
(42, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 63, 'Admin General', '2026-12-04 03:36:10'),
(43, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 63, 'Admin General', '2026-12-04 03:36:10'),
(44, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 63, 'Admin General', '2026-12-04 03:36:10'),
(45, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 63, 'Admin General', '2026-12-04 03:36:10'),
(46, 9, '2026-12-03', 'Agua para beber', 1, 1000, NULL, 63, 'Admin General', '2026-12-04 03:36:10'),
(47, 8, '2026-12-03', 'Pañales', 5, NULL, NULL, 64, 'Admin General', '2026-12-04 03:36:37'),
(48, 8, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 64, 'Admin General', '2026-12-04 03:36:37'),
(49, 8, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 64, 'Admin General', '2026-12-04 03:36:37'),
(50, 8, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 64, 'Admin General', '2026-12-04 03:36:37'),
(51, 8, '2026-12-03', 'Biberón / fórmula', 3, NULL, NULL, 64, 'Admin General', '2026-12-04 03:36:37'),
(52, 8, '2026-12-03', 'Babero', 2, NULL, NULL, 64, 'Admin General', '2026-12-04 03:36:37'),
(53, 8, '2026-12-03', 'Biberones preparados', 3, 100, 'Fórmula', 64, 'Admin General', '2026-12-04 03:36:37'),
(54, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 67, 'Admin General', '2026-12-04 04:52:43'),
(55, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 67, 'Admin General', '2026-12-04 04:52:43'),
(56, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 67, 'Admin General', '2026-12-04 04:52:43'),
(57, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 67, 'Admin General', '2026-12-04 04:52:43'),
(58, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 67, 'Admin General', '2026-12-04 04:52:43'),
(59, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 67, 'Admin General', '2026-12-04 04:52:43'),
(60, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 70, 'Admin General', '2026-12-04 05:03:44'),
(61, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 70, 'Admin General', '2026-12-04 05:03:44'),
(62, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 70, 'Admin General', '2026-12-04 05:03:44'),
(63, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 70, 'Admin General', '2026-12-04 05:03:44'),
(64, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 70, 'Admin General', '2026-12-04 05:03:44'),
(65, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 70, 'Admin General', '2026-12-04 05:03:44'),
(66, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 71, 'Admin General', '2026-12-04 05:04:22'),
(67, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 71, 'Admin General', '2026-12-04 05:04:22'),
(68, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 71, 'Admin General', '2026-12-04 05:04:22'),
(69, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 71, 'Admin General', '2026-12-04 05:04:22'),
(70, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 71, 'Admin General', '2026-12-04 05:04:22'),
(71, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 71, 'Admin General', '2026-12-04 05:04:22'),
(72, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 73, 'Admin General', '2026-12-04 05:04:55'),
(73, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 73, 'Admin General', '2026-12-04 05:04:55'),
(74, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 73, 'Admin General', '2026-12-04 05:04:55'),
(75, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 73, 'Admin General', '2026-12-04 05:04:55'),
(76, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 73, 'Admin General', '2026-12-04 05:04:55'),
(77, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 73, 'Admin General', '2026-12-04 05:04:55'),
(78, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 75, 'Admin General', '2026-12-04 05:11:46'),
(79, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 75, 'Admin General', '2026-12-04 05:11:46'),
(80, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 75, 'Admin General', '2026-12-04 05:11:46'),
(81, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 75, 'Admin General', '2026-12-04 05:11:46'),
(82, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 75, 'Admin General', '2026-12-04 05:11:46'),
(83, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 75, 'Admin General', '2026-12-04 05:11:46'),
(84, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 78, 'Admin General', '2026-12-04 05:20:01'),
(85, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 78, 'Admin General', '2026-12-04 05:20:01'),
(86, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 78, 'Admin General', '2026-12-04 05:20:01'),
(87, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 78, 'Admin General', '2026-12-04 05:20:01'),
(88, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 78, 'Admin General', '2026-12-04 05:20:01'),
(89, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 78, 'Admin General', '2026-12-04 05:20:01'),
(90, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 79, 'Admin General', '2026-12-04 05:23:06'),
(91, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 79, 'Admin General', '2026-12-04 05:23:06'),
(92, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 79, 'Admin General', '2026-12-04 05:23:06'),
(93, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 79, 'Admin General', '2026-12-04 05:23:06'),
(94, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 79, 'Admin General', '2026-12-04 05:23:06'),
(95, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 79, 'Admin General', '2026-12-04 05:23:06'),
(96, 9, '2026-12-03', 'Pañales', 3, NULL, NULL, 81, 'Admin General', '2026-12-04 05:24:39'),
(97, 9, '2026-12-03', 'Toallitas húmedas', 1, NULL, NULL, 81, 'Admin General', '2026-12-04 05:24:39'),
(98, 9, '2026-12-03', 'Cambio de ropa completo', 2, NULL, NULL, 81, 'Admin General', '2026-12-04 05:24:39'),
(99, 9, '2026-12-03', 'Crema para rozaduras', 1, NULL, NULL, 81, 'Admin General', '2026-12-04 05:24:39'),
(100, 9, '2026-12-03', 'Babero', 2, NULL, NULL, 81, 'Admin General', '2026-12-04 05:24:39'),
(101, 9, '2026-12-03', 'Bolsa para ropa sucia', 1, NULL, NULL, 81, 'Admin General', '2026-12-04 05:24:39'),
(102, 9, '2026-12-04', 'Pañales', 3, NULL, NULL, 82, 'Admin General', '2026-12-04 14:25:47'),
(103, 9, '2026-12-04', 'Toallitas húmedas', 1, NULL, NULL, 82, 'Admin General', '2026-12-04 14:25:47'),
(104, 9, '2026-12-04', 'Cambio de ropa completo', 2, NULL, NULL, 82, 'Admin General', '2026-12-04 14:25:47'),
(105, 9, '2026-12-04', 'Crema para rozaduras', 1, NULL, NULL, 82, 'Admin General', '2026-12-04 14:25:47'),
(106, 9, '2026-12-04', 'Babero', 2, NULL, NULL, 82, 'Admin General', '2026-12-04 14:25:47'),
(107, 9, '2026-12-04', 'Bolsa para ropa sucia', 1, NULL, NULL, 82, 'Admin General', '2026-12-04 14:25:47'),
(108, 9, '2026-12-04', 'Pañales', 3, NULL, NULL, 84, 'Admin General', '2026-12-04 14:30:14'),
(109, 9, '2026-12-04', 'Toallitas húmedas', 1, NULL, NULL, 84, 'Admin General', '2026-12-04 14:30:14'),
(110, 9, '2026-12-04', 'Cambio de ropa completo', 2, NULL, NULL, 84, 'Admin General', '2026-12-04 14:30:14'),
(111, 9, '2026-12-04', 'Crema para rozaduras', 1, NULL, NULL, 84, 'Admin General', '2026-12-04 14:30:14'),
(112, 9, '2026-12-04', 'Babero', 2, NULL, NULL, 84, 'Admin General', '2026-12-04 14:30:14'),
(113, 9, '2026-12-04', 'Bolsa para ropa sucia', 1, NULL, NULL, 84, 'Admin General', '2026-12-04 14:30:14'),
(114, 9, '2026-12-04', 'Agua para beber', 1, 750, NULL, 84, 'Admin General', '2026-12-04 14:30:14'),
(115, 9, '2026-12-04', 'Pañales', 3, NULL, NULL, 86, 'Admin General', '2026-12-04 14:34:20'),
(116, 9, '2026-12-04', 'Toallitas húmedas', 1, NULL, NULL, 86, 'Admin General', '2026-12-04 14:34:20'),
(117, 9, '2026-12-04', 'Cambio de ropa completo', 2, NULL, NULL, 86, 'Admin General', '2026-12-04 14:34:20'),
(118, 9, '2026-12-04', 'Crema para rozaduras', 1, NULL, NULL, 86, 'Admin General', '2026-12-04 14:34:20'),
(119, 9, '2026-12-04', 'Babero', 2, NULL, NULL, 86, 'Admin General', '2026-12-04 14:34:20'),
(120, 9, '2026-12-04', 'Bolsa para ropa sucia', 1, NULL, NULL, 86, 'Admin General', '2026-12-04 14:34:20'),
(121, 9, '2026-12-04', 'Pañales', 3, NULL, NULL, 88, 'Admin General', '2026-12-04 14:36:05'),
(122, 9, '2026-12-04', 'Toallitas húmedas', 1, NULL, NULL, 88, 'Admin General', '2026-12-04 14:36:05'),
(123, 9, '2026-12-04', 'Cambio de ropa completo', 2, NULL, NULL, 88, 'Admin General', '2026-12-04 14:36:05'),
(124, 9, '2026-12-04', 'Crema para rozaduras', 1, NULL, NULL, 88, 'Admin General', '2026-12-04 14:36:05'),
(125, 9, '2026-12-04', 'Babero', 2, NULL, NULL, 88, 'Admin General', '2026-12-04 14:36:05'),
(126, 9, '2026-12-04', 'Bolsa para ropa sucia', 1, NULL, NULL, 88, 'Admin General', '2026-12-04 14:36:05'),
(127, 9, '2026-12-04', 'Agua para beber', 1, 1000, NULL, 88, 'Admin General', '2026-12-04 14:36:05'),
(128, 9, '2026-12-04', 'Pañales', 3, NULL, NULL, 90, 'Admin General', '2026-12-04 14:38:03'),
(129, 9, '2026-12-04', 'Toallitas húmedas', 1, NULL, NULL, 90, 'Admin General', '2026-12-04 14:38:03'),
(130, 9, '2026-12-04', 'Cambio de ropa completo', 2, NULL, NULL, 90, 'Admin General', '2026-12-04 14:38:03'),
(131, 9, '2026-12-04', 'Crema para rozaduras', 1, NULL, NULL, 90, 'Admin General', '2026-12-04 14:38:03'),
(132, 9, '2026-12-04', 'Babero', 2, NULL, NULL, 90, 'Admin General', '2026-12-04 14:38:03'),
(133, 9, '2026-12-04', 'Bolsa para ropa sucia', 1, NULL, NULL, 90, 'Admin General', '2026-12-04 14:38:03');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `hidratacion`
--

CREATE TABLE `hidratacion` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `fecha_local` date NOT NULL,
  `ml` int DEFAULT NULL,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP,
  `tipo` varchar(12) NOT NULL DEFAULT 'ml'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `hidratacion`
--

INSERT INTO `hidratacion` (`id`, `menor_id`, `fecha_local`, `ml`, `registrado_por`, `fecha_hora`, `tipo`) VALUES
(7, 9, '2026-11-26', 50, 'Admin General', '2026-11-26 15:32:11', 'ml'),
(9, 9, '2026-11-26', 100, 'Admin General', '2026-11-26 15:32:16', 'ml'),
(10, 8, '2026-11-26', 50, 'Admin General', '2026-11-26 15:32:18', 'ml'),
(11, 9, '2026-12-03', NULL, 'Admin General', '2026-12-04 03:36:47', 'toma'),
(12, 9, '2026-12-03', NULL, 'Admin General', '2026-12-04 03:36:49', 'toma'),
(13, 9, '2026-12-03', NULL, 'Admin General', '2026-12-04 03:36:52', 'toma'),
(14, 9, '2026-12-03', NULL, 'Admin General', '2026-12-04 03:36:53', 'terminada'),
(16, 9, '2026-12-04', NULL, 'Admin General', '2026-12-04 14:38:15', 'toma'),
(17, 9, '2026-12-04', NULL, 'Admin General', '2026-12-04 14:38:17', 'toma');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `incidentes_diarios`
--

CREATE TABLE `incidentes_diarios` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `categoria` enum('Caída/Golpe','Malestar Físico','Fiebre','Conductual','Otro') NOT NULL,
  `descripcion` text NOT NULL,
  `fecha_hora` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `atendido_por` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `incidentes_diarios`
--

INSERT INTO `incidentes_diarios` (`id`, `menor_id`, `categoria`, `descripcion`, `fecha_hora`, `atendido_por`) VALUES
(6, 8, 'Conductual', 'A pesar de su corta edad tuvo la valentia de ir con un desconocido y retarlo a los golpes', '2026-11-19 16:36:05', 'Ana Perez'),
(7, 8, 'Otro', 'el menor presentó una aparente alergia, estornudos y un poco de salpullido, se le dio una pastilla de loratadina de 250 gr | 💊 Medicamento requerido: Loratadina pastilla (Dosis: de 250 gr a las 12:23 del día)', '2026-11-19 18:24:20', 'Ana Perez'),
(8, 8, 'Caída/Golpe', 'el menor se cayó de su carreola, fue llevado a enfermería y el doctor ndicó que se le diiera una pastilla de paracetamol para el dolor de 250 gr | 💊 Medicamento requerido: Paracetamol (Dosis: tableta de 250 gr a las 12:30 del dia)', '2026-11-19 18:27:06', 'Ana Perez'),
(9, 8, 'Caída/Golpe', 'El menor se encontraba sentado en el salón y se cayó haia un lado, fue llevado a enfermería y no se le recetó medicamento', '2026-11-19 18:28:53', 'Ana Perez'),
(10, 8, 'Otro', 'El menor no comio nada en todo el dia', '2026-11-19 18:38:16', 'Ana Perez'),
(11, 9, 'Caída/Golpe', 'se rasp la rodilla ientras jugaba', '2026-11-23 16:29:46', 'Luis'),
(12, 9, 'Caída/Golpe', 'se tropezo y se raspa la rodilla, se le limpio la herida y se le coloco un curita', '2026-12-04 01:26:19', 'Dr. Juan Perez');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ingresos_bitacora`
--

CREATE TABLE `ingresos_bitacora` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `autorizado_id` int NOT NULL,
  `codigo_id` varchar(50) NOT NULL,
  `tipo_movimiento` enum('Ingreso','Salida') NOT NULL,
  `tiene_marca` tinyint(1) DEFAULT '0',
  `observacion_fisica` text,
  `fecha_hora` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `ingresos_bitacora`
--

INSERT INTO `ingresos_bitacora` (`id`, `menor_id`, `autorizado_id`, `codigo_id`, `tipo_movimiento`, `tiene_marca`, `observacion_fisica`, `fecha_hora`) VALUES
(19, 8, 23, 'AUT-K7VFI-9674', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-19 18:38:59'),
(20, 8, 23, 'AUT-K7VFI-9674', 'Salida', 1, 'un pequeño corte en la palma de la mano derecha mientras gateaba en el salon de juegos', '2026-11-19 18:39:35'),
(21, 8, 22, 'AUT-X5F5T-9674', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-19 18:40:05'),
(22, 8, 22, 'AUT-X5F5T-9674', 'Salida', 0, 'Ninguna novedad física', '2026-11-19 18:40:13'),
(23, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 1, 'raspon en rodilla derecha', '2026-11-19 19:07:54'),
(24, 9, 24, 'AUT-N56NU-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-19 19:08:29'),
(25, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-23 01:37:56'),
(26, 9, 24, 'AUT-N56NU-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-23 01:38:05'),
(27, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 1, 'raspon codo', '2026-11-23 01:38:27'),
(28, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-23 01:43:57'),
(29, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-23 15:13:54'),
(30, 9, 25, 'AUT-HPSAK-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-23 15:44:56'),
(31, 8, 21, 'AUT-UQK4J-9674', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-23 15:56:29'),
(32, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-24 02:55:52'),
(33, 9, 24, 'AUT-N56NU-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-24 02:57:15'),
(34, 8, 21, 'AUT-UQK4J-9674', 'Salida', 0, 'Ninguna novedad física', '2026-11-24 02:57:43'),
(35, 8, 21, 'AUT-UQK4J-9674', 'Salida', 0, 'Ninguna novedad física', '2026-11-24 02:58:48'),
(36, 9, 25, 'AUT-HPSAK-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-24 03:08:50'),
(37, 9, 25, 'AUT-HPSAK-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-24 03:09:19'),
(38, 9, 25, 'AUT-HPSAK-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-24 03:10:56'),
(39, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-24 05:04:57'),
(40, 9, 24, 'AUT-N56NU-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-24 05:05:02'),
(41, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-24 05:36:20'),
(42, 9, 24, 'AUT-N56NU-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-24 05:36:28'),
(43, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-11-26 16:27:51'),
(44, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-26 16:27:55'),
(45, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-11-26 16:29:03'),
(46, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-03 01:20:07'),
(47, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-03 01:25:26'),
(48, 8, 23, 'AUT-K7VFI-9674', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-03 01:28:45'),
(49, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-03 01:36:57'),
(50, 8, 23, 'AUT-K7VFI-9674', 'Ingreso', 1, 'moreton en brazo derecho', '2026-12-04 01:22:59'),
(51, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 01:29:55'),
(52, 8, 23, 'AUT-K7VFI-9674', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 01:30:39'),
(53, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 02:18:56'),
(54, 8, 23, 'AUT-K7VFI-9674', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 02:19:07'),
(55, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 02:20:45'),
(56, 8, 23, 'AUT-K7VFI-9674', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 02:20:56'),
(57, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 02:22:56'),
(58, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 02:36:05'),
(59, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 02:36:57'),
(60, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 02:37:01'),
(61, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 02:38:59'),
(62, 9, 24, 'AUT-N56NU-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 03:32:49'),
(63, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 03:36:10'),
(64, 8, 23, 'AUT-K7VFI-9674', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 03:36:37'),
(65, 8, 23, 'AUT-K7VFI-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 03:38:51'),
(66, 9, 25, 'AUT-HPSAK-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 03:43:27'),
(67, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 04:52:43'),
(68, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 04:53:16'),
(69, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 05:03:34'),
(70, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 05:03:44'),
(71, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 05:04:22'),
(72, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 05:04:44'),
(73, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 05:04:55'),
(74, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 05:10:31'),
(75, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 05:11:46'),
(76, 8, 22, 'AUT-X5F5T-9674', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 05:16:09'),
(77, 9, 24, 'AUT-N56NU-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 05:19:50'),
(78, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 05:20:01'),
(79, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 05:23:06'),
(80, 9, 24, 'AUT-N56NU-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 05:23:44'),
(81, 9, 24, 'AUT-N56NU-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 05:24:39'),
(82, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 14:25:47'),
(83, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 14:28:13'),
(84, 9, 26, 'AUT-37VCJ-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 14:30:14'),
(85, 9, 26, 'AUT-37VCJ-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 14:30:26'),
(86, 9, 25, 'AUT-HPSAK-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 14:34:20'),
(87, 9, 25, 'AUT-HPSAK-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 14:34:55'),
(88, 9, 25, 'AUT-HPSAK-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 14:36:05'),
(89, 9, 25, 'AUT-HPSAK-4561', 'Salida', 0, 'Ninguna novedad física', '2026-12-04 14:37:53'),
(90, 9, 25, 'AUT-HPSAK-4561', 'Ingreso', 0, 'Ninguna novedad física', '2026-12-04 14:38:03');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `kit_devoluciones`
--

CREATE TABLE `kit_devoluciones` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `ingreso_id` int DEFAULT NULL,
  `salida_id` int DEFAULT NULL,
  `fecha_local` date NOT NULL,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `kit_devoluciones`
--

INSERT INTO `kit_devoluciones` (`id`, `menor_id`, `ingreso_id`, `salida_id`, `fecha_local`, `registrado_por`, `fecha_hora`) VALUES
(1, 9, 75, 77, '2026-12-03', 'Admin General', '2026-12-04 05:19:50'),
(2, 9, 79, 80, '2026-12-03', 'Admin General', '2026-12-04 05:23:44'),
(3, 9, 82, 83, '2026-12-04', 'Admin General', '2026-12-04 14:28:13'),
(4, 9, 84, 85, '2026-12-04', 'Admin General', '2026-12-04 14:30:26'),
(5, 9, 86, 87, '2026-12-04', 'Admin General', '2026-12-04 14:34:55'),
(6, 9, 88, 89, '2026-12-04', 'Admin General', '2026-12-04 14:37:53');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `kit_devoluciones_detalle`
--

CREATE TABLE `kit_devoluciones_detalle` (
  `devolucion_id` int NOT NULL,
  `articulo` varchar(80) NOT NULL,
  `entregado` int NOT NULL DEFAULT '0',
  `usado` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `kit_devoluciones_detalle`
--

INSERT INTO `kit_devoluciones_detalle` (`devolucion_id`, `articulo`, `entregado`, `usado`) VALUES
(1, 'Babero', 2, 0),
(1, 'Bolsa para ropa sucia', 1, 0),
(1, 'Cambio de ropa completo', 2, 1),
(1, 'Crema para rozaduras', 1, 2),
(1, 'Pañales', 3, 1),
(1, 'Toallitas húmedas', 1, 1),
(2, 'Babero', 2, 0),
(2, 'Bolsa para ropa sucia', 1, 0),
(2, 'Cambio de ropa completo', 2, 0),
(2, 'Crema para rozaduras', 1, 0),
(2, 'Pañales', 3, 4),
(2, 'Toallitas húmedas', 1, 1),
(3, 'Babero', 2, 0),
(3, 'Bolsa para ropa sucia', 1, 0),
(3, 'Cambio de ropa completo', 2, 0),
(3, 'Crema para rozaduras', 1, 0),
(3, 'Pañales', 3, 3),
(3, 'Toallitas húmedas', 1, 2),
(4, 'Babero', 2, 0),
(4, 'Bolsa para ropa sucia', 1, 0),
(4, 'Cambio de ropa completo', 2, 0),
(4, 'Crema para rozaduras', 1, 0),
(4, 'Pañales', 3, 0),
(4, 'Toallitas húmedas', 1, 0),
(5, 'Babero', 2, 1),
(5, 'Bolsa para ropa sucia', 1, 0),
(5, 'Cambio de ropa completo', 2, 1),
(5, 'Crema para rozaduras', 1, 1),
(5, 'Pañales', 3, 2),
(5, 'Toallitas húmedas', 1, 0),
(6, 'Babero', 2, 0),
(6, 'Bolsa para ropa sucia', 1, 0),
(6, 'Cambio de ropa completo', 2, 0),
(6, 'Crema para rozaduras', 1, 0),
(6, 'Pañales', 3, 0),
(6, 'Toallitas húmedas', 1, 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `kit_reposiciones`
--

CREATE TABLE `kit_reposiciones` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `articulo` varchar(80) NOT NULL,
  `cantidad` int NOT NULL,
  `pendiente` int NOT NULL,
  `folio` varchar(30) DEFAULT NULL,
  `salida_id` int DEFAULT NULL,
  `fecha_prestamo` date NOT NULL,
  `estado` varchar(12) NOT NULL DEFAULT 'Pendiente',
  `comprobante` tinyint(1) NOT NULL DEFAULT '0',
  `fecha_reposicion` datetime DEFAULT NULL,
  `recibido_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `kit_reposiciones`
--

INSERT INTO `kit_reposiciones` (`id`, `menor_id`, `articulo`, `cantidad`, `pendiente`, `folio`, `salida_id`, `fecha_prestamo`, `estado`, `comprobante`, `fecha_reposicion`, `recibido_por`, `fecha_hora`) VALUES
(1, 9, 'Toallitas húmedas', 1, 0, 'R-20261204-9', 83, '2026-12-04', 'Repuesto', 1, '2026-12-04 14:30:14', 'Admin General', '2026-12-04 14:28:13');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `kit_verificaciones`
--

CREATE TABLE `kit_verificaciones` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `autorizado_id` int DEFAULT NULL,
  `bitacora_id` int DEFAULT NULL,
  `resultado` enum('Completo','Incompleto') NOT NULL,
  `faltantes` text,
  `detalle` text,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `kit_verificaciones`
--

INSERT INTO `kit_verificaciones` (`id`, `menor_id`, `autorizado_id`, `bitacora_id`, `resultado`, `faltantes`, `detalle`, `registrado_por`, `fecha_hora`) VALUES
(1, 9, 24, 25, 'Completo', 'Babero (2), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-23 01:37:56'),
(2, 9, 24, 27, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-11-23 01:38:27'),
(3, 9, 24, 29, 'Completo', 'Pañales (3), Crema para rozaduras (1), Babero (2), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-23 15:13:54'),
(4, 8, 21, NULL, 'Incompleto', 'Pañales (5), Toallitas húmedas (1), Crema para rozaduras (1)', '[{\"articulo\":\"Pañales\",\"requerido\":5,\"entregado\":0,\"obligatorio\":true},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":0,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":true},{\"articulo\":\"Biberón / fórmula\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Cobija\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-23 15:54:05'),
(5, 8, 21, 31, 'Completo', 'Biberón / fórmula (1), Babero (2), Cobija (1), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":5,\"entregado\":5,\"obligatorio\":true},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Biberón / fórmula\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Cobija\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-23 15:56:29'),
(6, 9, 24, NULL, 'Incompleto', 'Cambio de ropa completo (2)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":0,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-23 16:29:02'),
(7, 9, 24, 32, 'Completo', 'Pañales (3), Crema para rozaduras (1), Babero (2), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-24 02:55:52'),
(8, 9, 25, 36, 'Completo', 'Pañales (3), Crema para rozaduras (1), Babero (2)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-11-24 03:08:50'),
(9, 9, 25, 38, 'Completo', 'Pañales (3), Crema para rozaduras (1), Babero (2), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-24 03:10:56'),
(10, 9, 24, 39, 'Completo', 'Pañales (3), Crema para rozaduras (1), Babero (2), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-24 05:04:57'),
(11, 9, 24, 41, 'Completo', 'Pañales (3), Crema para rozaduras (1), Babero (2), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-24 05:36:20'),
(12, 9, 26, 43, 'Completo', 'Pañales (3), Crema para rozaduras (1), Babero (2), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-11-26 16:27:51'),
(13, 9, 26, 46, 'Completo', 'Crema para rozaduras (1), Babero (2), Bolsa para ropa sucia (1)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":4,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":3,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-12-03 01:20:07'),
(14, 9, 26, NULL, 'Incompleto', 'Cambio de ropa completo (trae 1 de 2)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false}]', 'Admin General', '2026-12-03 01:25:48'),
(15, 8, 23, 48, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":5,\"entregado\":5,\"obligatorio\":true},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Biberón / fórmula\",\"requerido\":3,\"entregado\":4,\"obligatorio\":true},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false}]', 'Admin General', '2026-12-03 01:28:45'),
(16, 8, 23, 50, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":5,\"entregado\":5,\"obligatorio\":true},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Biberón / fórmula\",\"requerido\":3,\"entregado\":3,\"obligatorio\":true},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false}]', 'Admin General', '2026-12-04 01:22:59'),
(17, 8, 23, 52, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":5,\"entregado\":5,\"obligatorio\":true},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Biberón / fórmula\",\"requerido\":3,\"entregado\":3,\"obligatorio\":true},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false}]', 'Admin General', '2026-12-04 01:30:39'),
(18, 8, 23, 54, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":5,\"entregado\":5,\"obligatorio\":true},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Biberón / fórmula\",\"requerido\":3,\"entregado\":3,\"obligatorio\":true},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false}]', 'Admin General', '2026-12-04 02:19:07'),
(19, 8, 23, 56, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":5,\"entregado\":5,\"obligatorio\":true},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Biberón / fórmula\",\"requerido\":3,\"entregado\":3,\"obligatorio\":true},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false}]', 'Admin General', '2026-12-04 02:20:56'),
(20, 9, 24, 58, 'Completo', 'Pañales (trae 1 de 3), Crema para rozaduras (1), Babero (2)', '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":3,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":0,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":2,\"obligatorio\":false}]', 'Admin General', '2026-12-04 02:36:05'),
(21, 9, 24, 63, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 03:36:10'),
(22, 8, 23, 64, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":5,\"entregado\":5,\"obligatorio\":true},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Biberón / fórmula\",\"requerido\":3,\"entregado\":3,\"obligatorio\":true},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false}]', 'Admin General', '2026-12-04 03:36:37'),
(23, 9, 26, 67, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 04:52:43'),
(24, 9, 26, 70, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 05:03:44'),
(25, 9, 26, 71, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 05:04:22'),
(26, 9, 26, 73, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 05:04:55'),
(27, 9, 26, 75, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 05:11:46'),
(28, 9, 24, 78, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 05:20:01'),
(29, 9, 24, 79, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 05:23:06'),
(30, 9, 24, 81, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 05:24:39'),
(31, 9, 26, 82, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 14:25:47'),
(32, 9, 26, 84, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 14:30:14'),
(33, 9, 25, 86, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 14:34:20'),
(34, 9, 25, 88, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 14:36:05'),
(35, 9, 25, 90, 'Completo', NULL, '[{\"articulo\":\"Pañales\",\"requerido\":3,\"entregado\":3,\"obligatorio\":false},{\"articulo\":\"Toallitas húmedas\",\"requerido\":1,\"entregado\":1,\"obligatorio\":true},{\"articulo\":\"Cambio de ropa completo\",\"requerido\":2,\"entregado\":2,\"obligatorio\":true},{\"articulo\":\"Crema para rozaduras\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false},{\"articulo\":\"Babero\",\"requerido\":2,\"entregado\":2,\"obligatorio\":false},{\"articulo\":\"Bolsa para ropa sucia\",\"requerido\":1,\"entregado\":1,\"obligatorio\":false}]', 'Admin General', '2026-12-04 14:38:03');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `lactario_config`
--

CREATE TABLE `lactario_config` (
  `menor_id` int NOT NULL,
  `cada_horas` decimal(3,1) NOT NULL DEFAULT '3.0',
  `ml_por_toma` int DEFAULT NULL,
  `tipo_leche` varchar(30) NOT NULL DEFAULT 'Fórmula',
  `meta_biberones` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `lactario_config`
--

INSERT INTO `lactario_config` (`menor_id`, `cada_horas`, `ml_por_toma`, `tipo_leche`, `meta_biberones`) VALUES
(8, 3.5, 120, 'Fórmula', 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mediciones`
--

CREATE TABLE `mediciones` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `fecha` date NOT NULL,
  `peso_kg` decimal(5,2) DEFAULT NULL,
  `talla_cm` decimal(5,1) DEFAULT NULL,
  `registrado_por` varchar(100) DEFAULT NULL,
  `creado` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `mediciones`
--

INSERT INTO `mediciones` (`id`, `menor_id`, `fecha`, `peso_kg`, `talla_cm`, `registrado_por`, `creado`) VALUES
(1, 9, '2026-11-23', 14.40, 95.2, 'Admin General', '2026-11-24 02:01:37'),
(5, 8, '2026-11-23', 4.00, 70.0, 'Admin General', '2026-11-24 02:54:16'),
(6, 8, '2026-10-23', 3.80, 69.0, 'Admin General', '2026-11-24 02:54:47'),
(19, 9, '2026-10-26', 14.00, 95.0, 'Admin General', '2026-11-26 14:56:37'),
(20, 9, '2026-09-23', 13.80, 94.9, 'Admin General', '2026-11-26 14:57:18'),
(45, 9, '2026-12-03', 18.20, 95.0, 'Admin General', '2026-12-04 04:20:08');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `menores`
--

CREATE TABLE `menores` (
  `id` int NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `fecha_nacimiento` date NOT NULL,
  `foto_url` varchar(255) NOT NULL,
  `acta_url` varchar(255) NOT NULL,
  `curp_url` varchar(255) NOT NULL,
  `fecha_baja_agosto` date NOT NULL,
  `autonomia_alimentaria` enum('Requiere asistencia (Lactarios)','Come solo (Comedor General)') DEFAULT 'Requiere asistencia (Lactarios)',
  `zona_comedor` varchar(50) DEFAULT 'Lactarios',
  `cuidador_id` int DEFAULT NULL,
  `zona_manual` tinyint(1) NOT NULL DEFAULT '0',
  `fecha_inscripcion` date DEFAULT NULL,
  `estado_inscripcion` varchar(20) NOT NULL DEFAULT 'Inscrito',
  `fecha_egreso` date DEFAULT NULL,
  `motivo_egreso` varchar(80) DEFAULT NULL,
  `nota_egreso` varchar(255) DEFAULT NULL,
  `egreso_por` varchar(100) DEFAULT NULL,
  `sexo` varchar(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `menores`
--

INSERT INTO `menores` (`id`, `nombre`, `fecha_nacimiento`, `foto_url`, `acta_url`, `curp_url`, `fecha_baja_agosto`, `autonomia_alimentaria`, `zona_comedor`, `cuidador_id`, `zona_manual`, `fecha_inscripcion`, `estado_inscripcion`, `fecha_egreso`, `motivo_egreso`, `nota_egreso`, `egreso_por`, `sexo`) VALUES
(8, 'Omar Garcia Muñoz', '2025-08-02', '/uploads/1795105889547-14930622.webp', '/uploads/1795105889549-564558430.pdf', '/uploads/1795105889550-890314035.pdf', '2029-08-31', 'Requiere asistencia (Lactarios)', 'Lactarios', 18, 0, '2026-11-19', 'Inscrito', NULL, NULL, NULL, NULL, NULL),
(9, 'Luis Garcia', '2023-09-07', '/uploads/1795113964438-459901164.webp', '/uploads/1795113964441-860311649.pdf', '/uploads/1795113964444-430912349.pdf', '2027-08-31', 'Come solo (Comedor General)', 'Comedor General', 19, 0, '2026-11-19', 'Inscrito', NULL, NULL, NULL, NULL, 'Niño');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `menor_kit`
--

CREATE TABLE `menor_kit` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `articulo` varchar(80) NOT NULL,
  `cantidad` int NOT NULL DEFAULT '1',
  `obligatorio` tinyint(1) NOT NULL DEFAULT '1',
  `orden` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `menor_kit`
--

INSERT INTO `menor_kit` (`id`, `menor_id`, `articulo`, `cantidad`, `obligatorio`, `orden`) VALUES
(1, 9, 'Pañales', 3, 0, 0),
(2, 9, 'Toallitas húmedas', 1, 1, 1),
(3, 9, 'Cambio de ropa completo', 2, 1, 2),
(4, 9, 'Crema para rozaduras', 1, 0, 3),
(5, 9, 'Babero', 2, 0, 4),
(6, 9, 'Bolsa para ropa sucia', 1, 0, 5),
(21, 8, 'Pañales', 5, 1, 0),
(22, 8, 'Toallitas húmedas', 1, 1, 1),
(23, 8, 'Cambio de ropa completo', 2, 1, 2),
(24, 8, 'Crema para rozaduras', 1, 1, 3),
(25, 8, 'Biberón / fórmula', 3, 1, 4),
(26, 8, 'Babero', 2, 0, 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `menu_dia`
--

CREATE TABLE `menu_dia` (
  `id` int NOT NULL,
  `fecha` date NOT NULL,
  `tiempo` varchar(30) NOT NULL,
  `platillo` varchar(200) NOT NULL,
  `descripcion` text,
  `alergenos` varchar(255) DEFAULT NULL,
  `actualizado_por` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `menu_dia`
--

INSERT INTO `menu_dia` (`id`, `fecha`, `tiempo`, `platillo`, `descripcion`, `alergenos`, `actualizado_por`) VALUES
(1, '2026-11-23', 'Desayuno', 'Huevo, hot cakes, leche', 'leche condensada con azucar, mermelada, miel', 'Lácteos,Huevo,Gluten,Cacahuate,Azúcar añadida', 'Admin General'),
(2, '2026-11-23', 'Colación matutina', 'caldo de pollo', 'zanahorias, calabaza, chayote', NULL, 'Emilio Santoyo'),
(3, '2026-11-23', 'Comida', 'arroz con pescado', 'verduras', 'Pescado', 'Emilio Santoyo'),
(4, '2026-11-23', 'Colación vespertina', 'ensalada de frutas', 'fresa, zarzamora, melon, sandia, naranja', NULL, 'Admin General'),
(10, '2026-11-30', 'Desayuno', 'Huevo, hot cakes, leche', 'leche condensada con azucar, mermelada, miel', 'Lácteos,Huevo,Gluten,Cacahuate,Azúcar añadida', 'Emilio Santoyo'),
(11, '2026-11-30', 'Colación matutina', 'caldo de pollo', 'zanahorias, calabaza, chayote', NULL, 'Emilio Santoyo'),
(12, '2026-11-30', 'Colación vespertina', 'ensalada de frutas', 'fresa, zarzamora, melon, sandia, naranja', NULL, 'Emilio Santoyo'),
(13, '2026-11-30', 'Comida', 'arroz con pescado', 'verduras', 'Pescado', 'Emilio Santoyo'),
(15, '2026-12-03', 'Desayuno', 'hot cakes', 'Se sirven 2 hot cakes medianos junto un vaso de leche de 250 ml', 'Lácteos,Huevo,Gluten', 'Admin General'),
(16, '2026-12-03', 'Colación matutina', 'caldo de pollo', NULL, NULL, 'Admin General');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones_usuario`
--

CREATE TABLE `notificaciones_usuario` (
  `usuario_id` int NOT NULL,
  `clave` varchar(60) NOT NULL,
  `estado` enum('leida','borrada') NOT NULL,
  `fecha` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `notificaciones_usuario`
--

INSERT INTO `notificaciones_usuario` (`usuario_id`, `clave`, `estado`, `fecha`) VALUES
(1, 'a116', 'leida', '2026-12-04 04:42:03'),
(1, 'a117', 'leida', '2026-12-04 04:41:51'),
(1, 'a122', 'leida', '2026-12-04 04:51:28'),
(1, 'a123', 'leida', '2026-12-04 04:51:28'),
(1, 'a124', 'leida', '2026-12-04 04:51:28'),
(1, 'a126', 'leida', '2026-12-04 14:35:11'),
(1, 'a127', 'leida', '2026-12-04 14:35:11'),
(1, 'a128', 'leida', '2026-12-04 14:35:11'),
(1, 'a133', 'leida', '2026-12-04 14:35:11'),
(1, 'a134', 'leida', '2026-12-04 14:35:11'),
(1, 'a135', 'leida', '2026-12-04 14:35:11'),
(1, 'a143', 'leida', '2026-12-04 14:35:11'),
(1, 'a144', 'leida', '2026-12-04 14:35:11'),
(1, 'a145', 'leida', '2026-12-04 14:35:11'),
(1, 'a172', 'leida', '2026-12-04 14:35:11'),
(1, 'a173', 'leida', '2026-12-04 14:35:11'),
(1, 'a174', 'leida', '2026-12-04 14:35:11'),
(1, 'a5', 'leida', '2026-12-04 01:30:17'),
(1, 'a6', 'leida', '2026-12-04 01:29:07'),
(1, 'a7', 'leida', '2026-12-04 01:30:22'),
(1, 'a9', 'leida', '2026-12-04 02:20:27'),
(1, 'd14', 'borrada', '2026-12-03 01:45:43'),
(1, 'd4', 'borrada', '2026-11-23 16:03:01'),
(1, 'd6', 'borrada', '2026-11-23 20:28:01'),
(2, 'a11', 'leida', '2026-12-04 02:23:32'),
(2, 'a12', 'leida', '2026-12-04 02:23:32'),
(2, 'a13', 'leida', '2026-12-04 02:23:32'),
(2, 'a14', 'leida', '2026-12-04 02:23:24'),
(2, 'a38', 'leida', '2026-12-04 02:23:17'),
(2, 'a4', 'leida', '2026-12-04 01:23:25'),
(2, 'a8', 'leida', '2026-12-04 01:31:03'),
(2, 'd4', 'borrada', '2026-11-24 01:54:16'),
(2, 'd6', 'borrada', '2026-11-24 01:54:16'),
(18, 'a3', 'leida', '2026-12-04 01:00:05'),
(20, 'a1', 'leida', '2026-12-03 01:49:15'),
(20, 'a2', 'leida', '2026-12-03 01:49:15'),
(20, 'a3', 'leida', '2026-12-03 01:49:15');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pagos`
--

CREATE TABLE `pagos` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `periodo` char(7) NOT NULL,
  `fecha_pago` datetime DEFAULT CURRENT_TIMESTAMP,
  `registrado_por` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `perfil_medico`
--

CREATE TABLE `perfil_medico` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `restricciones_dieteticas` text,
  `alerta_activa` tinyint(1) DEFAULT '0',
  `tipo_sangre` varchar(12) DEFAULT NULL,
  `peso_kg` decimal(5,2) DEFAULT NULL,
  `talla_cm` decimal(5,1) DEFAULT NULL,
  `fecha_medicion` date DEFAULT NULL,
  `servicio_medico` varchar(30) DEFAULT NULL,
  `num_afiliacion` varchar(40) DEFAULT NULL,
  `unidad_medica` varchar(120) DEFAULT NULL,
  `pediatra_nombre` varchar(120) DEFAULT NULL,
  `pediatra_telefono` varchar(30) DEFAULT NULL,
  `hospital_preferencia` varchar(150) DEFAULT NULL,
  `vacunas_estado` varchar(20) DEFAULT NULL,
  `vacunas_revision` date DEFAULT NULL,
  `cartilla_url` varchar(255) DEFAULT NULL,
  `indicaciones_cuidado` text,
  `actualizado_por` varchar(100) DEFAULT NULL,
  `actualizado_en` datetime DEFAULT NULL,
  `vigilar_porciones` tinyint(1) NOT NULL DEFAULT '0',
  `indicacion_porciones` varchar(255) DEFAULT NULL,
  `revision_peso` date DEFAULT NULL,
  `plan_por` varchar(100) DEFAULT NULL,
  `plan_fecha` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `perfil_medico`
--

INSERT INTO `perfil_medico` (`id`, `menor_id`, `restricciones_dieteticas`, `alerta_activa`, `tipo_sangre`, `peso_kg`, `talla_cm`, `fecha_medicion`, `servicio_medico`, `num_afiliacion`, `unidad_medica`, `pediatra_nombre`, `pediatra_telefono`, `hospital_preferencia`, `vacunas_estado`, `vacunas_revision`, `cartilla_url`, `indicaciones_cuidado`, `actualizado_por`, `actualizado_en`, `vigilar_porciones`, `indicacion_porciones`, `revision_peso`, `plan_por`, `plan_fecha`) VALUES
(14, 8, 'Ninguna', 0, NULL, 4.00, 70.0, '2026-11-23', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(26, 9, 'Ningun alimento que incluya cacahuate, miel', 1, 'O-', 18.20, 95.0, '2026-12-03', 'IMSS', '1234567891022', 'Consultorio 2', 'Dr. Oscar Gomez', '4551112233', 'IMSS, Calle Juarez, Salvatierra, Gto.', 'Completa', '2026-11-23', '/uploads/1795449080536-671757034.pdf', 'Cuidar el contenido de los alimentos', 'Admin General', '2026-12-04 03:56:02', 1, NULL, '2027-01-03', 'Dr. Juan Perez', '2026-12-04 14:27:21');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `plan_comedor_reglas`
--

CREATE TABLE `plan_comedor_reglas` (
  `menor_id` int NOT NULL,
  `regla` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `plan_comedor_reglas`
--

INSERT INTO `plan_comedor_reglas` (`menor_id`, `regla`) VALUES
(9, 'agua_primero'),
(9, 'sin_repetir'),
(9, 'solo_ligero');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `prorrogas`
--

CREATE TABLE `prorrogas` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `periodo` char(7) NOT NULL,
  `fecha_limite` date NOT NULL,
  `motivo` varchar(150) DEFAULT NULL,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `prorrogas`
--

INSERT INTO `prorrogas` (`id`, `menor_id`, `periodo`, `fecha_limite`, `motivo`, `registrado_por`, `fecha_hora`) VALUES
(1, 8, '2026-11', '2026-11-17', NULL, 'Admin General', '2026-12-04 03:15:12');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `raciones_extra`
--

CREATE TABLE `raciones_extra` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `fecha_local` date NOT NULL,
  `tiempo` varchar(30) NOT NULL,
  `nota` varchar(255) DEFAULT NULL,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `raciones_extra`
--

INSERT INTO `raciones_extra` (`id`, `menor_id`, `fecha_local`, `tiempo`, `nota`, `registrado_por`, `fecha_hora`) VALUES
(1, 9, '2026-12-03', 'Desayuno', 'se termino su racion inicial, pidio mas porque el menor indica que aun tenia hambre', 'Admin General', '2026-12-04 03:59:06'),
(2, 9, '2026-12-03', 'Colación matutina', NULL, 'Admin General', '2026-12-04 04:23:19');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `raciones_extra_detalle`
--

CREATE TABLE `raciones_extra_detalle` (
  `id` int NOT NULL,
  `racion_id` int NOT NULL,
  `alimento` varchar(80) NOT NULL,
  `cantidad` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `raciones_extra_detalle`
--

INSERT INTO `raciones_extra_detalle` (`id`, `racion_id`, `alimento`, `cantidad`) VALUES
(1, 1, 'Hot cakes', '½ porción'),
(2, 2, 'Manzana', 'Poquito');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recetas_medicas`
--

CREATE TABLE `recetas_medicas` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `medicamento` varchar(100) NOT NULL,
  `dosis_instrucciones` text NOT NULL,
  `receta_pdf_url` varchar(255) NOT NULL,
  `fecha_registro` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `horarios` varchar(120) DEFAULT NULL,
  `segun_necesidad` tinyint(1) NOT NULL DEFAULT '0',
  `fecha_inicio` date DEFAULT NULL,
  `fecha_fin` date DEFAULT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT '1',
  `medico` varchar(120) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `recetas_medicas`
--

INSERT INTO `recetas_medicas` (`id`, `menor_id`, `medicamento`, `dosis_instrucciones`, `receta_pdf_url`, `fecha_registro`, `horarios`, `segun_necesidad`, `fecha_inicio`, `fecha_fin`, `activa`, `medico`) VALUES
(7, 8, 'Loratadina pastilla', 'de 250 gr a las 12:23 del día', '/uploads/1795112660597-406055511.pdf', '2026-11-19 18:24:20', NULL, 0, NULL, NULL, 1, NULL),
(8, 8, 'Paracetamol', 'tableta de 250 gr a las 12:30 del dia', '/uploads/1795112826268-527711098.pdf', '2026-11-19 18:27:06', NULL, 0, NULL, NULL, 1, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` int NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `nombre`) VALUES
(1, 'Administrador'),
(4, 'Docente'),
(5, 'Enfermería'),
(3, 'Nutricionista'),
(2, 'Recepcionista');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tomas_lactario`
--

CREATE TABLE `tomas_lactario` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `fecha_local` date NOT NULL,
  `tipo` varchar(30) NOT NULL DEFAULT 'Fórmula',
  `ml` int NOT NULL,
  `notas` varchar(255) DEFAULT NULL,
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP,
  `modo` varchar(20) NOT NULL DEFAULT 'Dosis'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `tomas_lactario`
--

INSERT INTO `tomas_lactario` (`id`, `menor_id`, `fecha_local`, `tipo`, `ml`, `notas`, `registrado_por`, `fecha_hora`, `modo`) VALUES
(1, 8, '2026-11-23', 'Fórmula', 60, NULL, 'Admin General', '2026-11-24 02:52:51', 'Biberón completo'),
(2, 8, '2026-11-23', 'Leche materna', 60, NULL, 'Admin General', '2026-11-24 05:39:57', 'Biberón completo'),
(5, 8, '2026-11-26', 'Fórmula', 10, NULL, 'Admin General', '2026-11-26 15:31:40', 'Dosis'),
(6, 8, '2026-11-26', 'Fórmula', 30, NULL, 'Admin General', '2026-11-26 15:31:47', 'Dosis'),
(7, 8, '2026-11-26', 'Fórmula', 80, NULL, 'Admin General', '2026-11-26 15:31:49', 'Biberón completo'),
(8, 8, '2026-11-26', 'Fórmula', 5, NULL, 'Admin General', '2026-11-26 16:15:06', 'Dosis'),
(9, 8, '2026-11-26', 'Fórmula', 115, NULL, 'Admin General', '2026-11-26 16:15:10', 'Biberón completo'),
(10, 8, '2026-11-26', 'Fórmula', 10, NULL, 'Admin General', '2026-11-26 16:15:28', 'Dosis'),
(11, 8, '2026-12-02', 'Fórmula', 8, NULL, 'Admin General', '2026-12-03 01:29:16', 'Dosis'),
(12, 8, '2026-12-02', 'Fórmula', 112, NULL, 'Admin General', '2026-12-03 01:29:28', 'Biberón completo'),
(13, 8, '2026-12-02', 'Fórmula', 35, NULL, 'Admin General', '2026-12-03 01:29:47', 'Dosis'),
(14, 8, '2026-12-02', 'Leche materna', 25, NULL, 'Admin General', '2026-12-03 01:36:02', 'Biberón completo'),
(17, 8, '2026-12-02', 'Leche materna', 30, NULL, 'Admin General', '2026-12-03 01:48:34', 'Biberón completo'),
(18, 8, '2026-12-03', 'Fórmula', 100, NULL, 'Admin General', '2026-12-04 04:17:31', 'Biberón completo'),
(19, 8, '2026-12-03', 'Fórmula', 100, NULL, 'Admin General', '2026-12-04 04:17:32', 'Biberón completo'),
(20, 8, '2026-12-03', 'Fórmula', 100, NULL, 'Admin General', '2026-12-04 04:17:32', 'Biberón completo'),
(21, 8, '2026-12-03', 'Fórmula', 100, NULL, 'Admin General', '2026-12-04 04:17:32', 'Biberón completo'),
(22, 8, '2026-12-03', 'Fórmula', 100, NULL, 'Admin General', '2026-12-04 04:17:32', 'Biberón completo'),
(23, 8, '2026-12-03', 'Fórmula', 100, NULL, 'Admin General', '2026-12-04 04:17:32', 'Biberón completo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `uso_kit`
--

CREATE TABLE `uso_kit` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `fecha_local` date NOT NULL,
  `articulo` varchar(80) NOT NULL,
  `cantidad` int NOT NULL DEFAULT '1',
  `registrado_por` varchar(100) DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `uso_kit`
--

INSERT INTO `uso_kit` (`id`, `menor_id`, `fecha_local`, `articulo`, `cantidad`, `registrado_por`, `fecha_hora`) VALUES
(1, 9, '2026-12-02', 'Pañales', 1, 'Admin General', '2026-12-03 01:20:24'),
(2, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:06'),
(3, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:08'),
(4, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:08'),
(5, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:08'),
(6, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:08'),
(7, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:08'),
(8, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:09'),
(9, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:09'),
(10, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:09'),
(11, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:09'),
(12, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:09'),
(13, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:09'),
(14, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:10'),
(15, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:10'),
(16, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:10'),
(17, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:10'),
(18, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:10'),
(19, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:11'),
(20, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:11'),
(22, 8, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 02:22:35'),
(23, 8, '2026-12-03', 'Toallitas húmedas', 1, 'Admin General', '2026-12-04 02:22:39'),
(29, 9, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 05:19:17'),
(30, 9, '2026-12-03', 'Toallitas húmedas', 1, 'Admin General', '2026-12-04 05:19:18'),
(31, 9, '2026-12-03', 'Cambio de ropa completo', 1, 'Admin General', '2026-12-04 05:19:19'),
(32, 9, '2026-12-03', 'Crema para rozaduras', 1, 'Admin General', '2026-12-04 05:19:20'),
(33, 9, '2026-12-03', 'Crema para rozaduras', 1, 'Admin General', '2026-12-04 05:19:24'),
(34, 9, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 05:23:18'),
(35, 9, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 05:23:18'),
(36, 9, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 05:23:19'),
(37, 9, '2026-12-03', 'Pañales', 1, 'Admin General', '2026-12-04 05:23:20'),
(38, 9, '2026-12-03', 'Toallitas húmedas', 1, 'Admin General', '2026-12-04 05:23:23'),
(39, 9, '2026-12-04', 'Pañales', 1, 'Admin General', '2026-12-04 14:25:53'),
(40, 9, '2026-12-04', 'Pañales', 1, 'Admin General', '2026-12-04 14:25:54'),
(41, 9, '2026-12-04', 'Pañales', 1, 'Admin General', '2026-12-04 14:25:56'),
(42, 9, '2026-12-04', 'Toallitas húmedas', 1, 'Admin General', '2026-12-04 14:25:57'),
(43, 9, '2026-12-04', 'Toallitas húmedas', 1, 'Admin General', '2026-12-04 14:25:58'),
(44, 9, '2026-12-04', 'Pañales', 1, 'Admin General', '2026-12-04 14:34:35'),
(45, 9, '2026-12-04', 'Pañales', 1, 'Admin General', '2026-12-04 14:34:37'),
(46, 9, '2026-12-04', 'Cambio de ropa completo', 1, 'Admin General', '2026-12-04 14:34:38'),
(47, 9, '2026-12-04', 'Crema para rozaduras', 1, 'Admin General', '2026-12-04 14:34:39'),
(48, 9, '2026-12-04', 'Babero', 1, 'Admin General', '2026-12-04 14:34:42'),
(49, 9, '2026-12-04', 'Toallitas húmedas', 1, 'Admin General', '2026-12-04 14:38:23'),
(50, 9, '2026-12-04', 'Toallitas húmedas', 1, 'Admin General', '2026-12-04 14:38:25');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `rol_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `email`, `password`, `rol_id`) VALUES
(1, 'Admin General', 'admin@ugto.mx', '$2a$10$OwAGjlUqs92EyWZAu9vj9upx6cvBuyq86pCQBCgComJwG5zEGp6jO', 1),
(2, 'Recepcionista', 'recepcion@ugto.mx', '$2a$10$YGyOLLw0O0cAWp162RylfuJJRJ5bYMdU60CPiohElsvzvaaE9CTpa', 2),
(17, 'Nutricionista', 'nutricion@ugto.mx', '$2a$10$WcNDRsrPdsptqDnSLTyAuObuFr6l/aZX3twM2p56tfhMynCNx2vua', 3),
(18, 'Ana Perez', 'anacuidadora@gmail.com', '$2a$10$gQ/xsqrEvL77ceJeQZjsMOAETm5HDuxO59bTAjie/Nx5KOG0mYrla', 4),
(19, 'Luis', 'luiscuidador@gmail.com', '$2a$10$b2JN/xWfPk0Sg9U3moXqEela/FXmhs/QlYmpkl6Kz.cWw/5cP1bJW', 4),
(20, 'Emilio Santoyo', 'emilionutri@gmail.com', '$2a$10$lPKP19vPWn92m4KmcxNrn.V2jRw7.XsHC9JlUs9qDoK1zGT5JUz2m', 3),
(21, 'Dr. Juan Perez', 'juandoctor@gmail.com', '$2a$10$XPq5uuetk0way/PMYzFyMegIx8ejblZd2SHvpqWE1Cwb6ocSHYiFq', 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `visitas_enfermeria`
--

CREATE TABLE `visitas_enfermeria` (
  `id` int NOT NULL,
  `menor_id` int NOT NULL,
  `sintomas` varchar(255) DEFAULT NULL,
  `temperatura` decimal(4,1) DEFAULT NULL,
  `acciones` text,
  `destino` varchar(60) DEFAULT NULL,
  `tutor_notificado` tinyint(1) DEFAULT '0',
  `atendido_por` varchar(100) DEFAULT NULL,
  `observaciones` text,
  `fecha_local` date DEFAULT NULL,
  `fecha_hora` datetime DEFAULT CURRENT_TIMESTAMP,
  `plan_comedor` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `visitas_enfermeria`
--

INSERT INTO `visitas_enfermeria` (`id`, `menor_id`, `sintomas`, `temperatura`, `acciones`, `destino`, `tutor_notificado`, `atendido_por`, `observaciones`, `fecha_local`, `fecha_hora`, `plan_comedor`) VALUES
(1, 9, 'Dolor de cabeza', 38.3, 'Compresas frias, hidratacion', 'Regresó a sala', 1, 'Admin General', 'Colocar compresas frias cada 30 minutos y darle reposo', '2026-11-23', '2026-11-23 14:43:35', NULL),
(2, 9, 'Fiebre', 38.2, 'Compresas frias, hidratacion', 'Regresó a sala', 1, 'Admin General', 'en reposo por 30 minutos', '2026-11-23', '2026-11-23 16:32:37', NULL),
(3, 9, NULL, NULL, 'Compresas frias, hidratacion', 'Regresó a sala', 0, 'Admin General', NULL, '2026-11-23', '2026-11-24 01:22:40', NULL),
(4, 9, 'Falta de apetito', 35.8, 'reposo', 'Reposo en enfermería', 0, 'Dr. Juan Perez', NULL, '2026-12-02', '2026-12-03 00:58:35', NULL),
(5, 9, 'Tos', 36.0, 'revision de sintomas', 'Regresó a sala', 1, 'Dr. Juan Perez', NULL, '2026-12-03', '2026-12-04 01:28:55', NULL),
(6, 9, 'Otro', NULL, NULL, 'Regresó a sala', 0, 'Dr. Juan Perez', 'Fue por peticion de comedores, ya que el menor padece obesidad y hay que tomar precauciones', '2026-12-03', '2026-12-04 04:27:11', NULL),
(7, 9, 'Otro', 36.0, 'reposo', 'Regresó a sala', 1, 'Dr. Juan Perez', 'el menor LUIS GARCIA fue enviado a enfermeria por peticion de comdores, ya que padece obesidad y hay que tomar precauciones', '2026-12-03', '2026-12-04 04:28:25', NULL),
(8, 9, 'Otro', 36.0, NULL, 'Regresó a sala', 0, 'Dr. Juan Perez', 'Se envio por peticion de comedor para revisar tema de peso', '2026-12-03', '2026-12-04 04:50:44', 'No repetir el platillo (solo agua, verdura o fruta) · Si pide más, solo verdura o fruta · Ofrecer agua antes de repetir · Revisar de nuevo el 02/01/2027'),
(9, 9, 'Otro', 36.0, NULL, 'Regresó a sala', 0, 'Dr. Juan Perez', NULL, '2026-12-03', '2026-12-04 04:52:20', 'No repetir el platillo (solo agua, verdura o fruta) · Si pide más, solo verdura o fruta · Ofrecer agua antes de repetir · Revisar de nuevo el 02/01/2027'),
(10, 9, 'Otro', 36.0, NULL, 'Regresó a sala', 0, 'Dr. Juan Perez', NULL, '2026-12-03', '2026-12-04 04:53:50', 'No repetir el platillo (solo agua, verdura o fruta) · Si pide más, solo verdura o fruta · Ofrecer agua antes de repetir · Revisar de nuevo el 02/01/2027'),
(11, 9, 'Otro', 36.0, NULL, 'Regresó a sala', 0, 'Dr. Juan Perez', NULL, '2026-12-03', '2026-12-04 05:10:02', 'No repetir el platillo (solo agua, verdura o fruta) · Si pide más, solo verdura o fruta · Ofrecer agua antes de repetir · Revisar de nuevo el 02/01/2027'),
(12, 9, 'Otro', 36.0, NULL, 'Regresó a sala', 0, 'Dr. Juan Perez', NULL, '2026-12-04', '2026-12-04 14:27:21', 'No repetir el platillo (solo agua, verdura o fruta) · Si pide más, solo verdura o fruta · Ofrecer agua antes de repetir · Revisar de nuevo el 03/01/2027');

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `v_raciones_extra`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `v_raciones_extra` (
`id` int
,`menor_id` int
,`fecha_local` date
,`tiempo` varchar(30)
,`nota` varchar(255)
,`registrado_por` varchar(100)
,`fecha_hora` datetime
,`resumen` text
);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `abonos`
--
ALTER TABLE `abonos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_abono_mes` (`periodo`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `actividad`
--
ALTER TABLE `actividad`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_act_fecha` (`fecha_hora`),
  ADD KEY `idx_act_modulo` (`modulo`,`fecha_hora`);

--
-- Indices de la tabla `administraciones_medicamento`
--
ALTER TABLE `administraciones_medicamento`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`),
  ADD KEY `idx_dosis` (`receta_id`,`fecha_local`,`horario_programado`);

--
-- Indices de la tabla `alergias_menor`
--
ALTER TABLE `alergias_menor`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `autorizados`
--
ALTER TABLE `autorizados`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_id` (`codigo_id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `avisos_padres`
--
ALTER TABLE `avisos_padres`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_aviso` (`menor_id`,`notificado`);

--
-- Indices de la tabla `avisos_preescolar`
--
ALTER TABLE `avisos_preescolar`
  ADD PRIMARY KEY (`menor_id`);

--
-- Indices de la tabla `comedores_asignacion`
--
ALTER TABLE `comedores_asignacion`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `condiciones_medicas`
--
ALTER TABLE `condiciones_medicas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `configuracion`
--
ALTER TABLE `configuracion`
  ADD PRIMARY KEY (`clave`);

--
-- Indices de la tabla `consumo_alimentos`
--
ALTER TABLE `consumo_alimentos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_consumo` (`menor_id`,`fecha_local`,`tiempo`);

--
-- Indices de la tabla `cuotas_menor`
--
ALTER TABLE `cuotas_menor`
  ADD PRIMARY KEY (`menor_id`);

--
-- Indices de la tabla `derivaciones_enfermeria`
--
ALTER TABLE `derivaciones_enfermeria`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `entregas_recepcion`
--
ALTER TABLE `entregas_recepcion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`),
  ADD KEY `idx_entrega_dia` (`fecha_local`,`menor_id`);

--
-- Indices de la tabla `hidratacion`
--
ALTER TABLE `hidratacion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_hid` (`menor_id`,`fecha_local`);

--
-- Indices de la tabla `incidentes_diarios`
--
ALTER TABLE `incidentes_diarios`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `ingresos_bitacora`
--
ALTER TABLE `ingresos_bitacora`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`),
  ADD KEY `autorizado_id` (`autorizado_id`);

--
-- Indices de la tabla `kit_devoluciones`
--
ALTER TABLE `kit_devoluciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_dev` (`menor_id`,`fecha_local`);

--
-- Indices de la tabla `kit_devoluciones_detalle`
--
ALTER TABLE `kit_devoluciones_detalle`
  ADD PRIMARY KEY (`devolucion_id`,`articulo`);

--
-- Indices de la tabla `kit_reposiciones`
--
ALTER TABLE `kit_reposiciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_rep` (`menor_id`,`estado`);

--
-- Indices de la tabla `kit_verificaciones`
--
ALTER TABLE `kit_verificaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `lactario_config`
--
ALTER TABLE `lactario_config`
  ADD PRIMARY KEY (`menor_id`);

--
-- Indices de la tabla `mediciones`
--
ALTER TABLE `mediciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_medicion` (`menor_id`,`fecha`);

--
-- Indices de la tabla `menores`
--
ALTER TABLE `menores`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_menor_cuidador` (`cuidador_id`);

--
-- Indices de la tabla `menor_kit`
--
ALTER TABLE `menor_kit`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `menu_dia`
--
ALTER TABLE `menu_dia`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_menu` (`fecha`,`tiempo`);

--
-- Indices de la tabla `notificaciones_usuario`
--
ALTER TABLE `notificaciones_usuario`
  ADD PRIMARY KEY (`usuario_id`,`clave`);

--
-- Indices de la tabla `pagos`
--
ALTER TABLE `pagos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_pago_mes` (`menor_id`,`periodo`);

--
-- Indices de la tabla `perfil_medico`
--
ALTER TABLE `perfil_medico`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `plan_comedor_reglas`
--
ALTER TABLE `plan_comedor_reglas`
  ADD PRIMARY KEY (`menor_id`,`regla`);

--
-- Indices de la tabla `prorrogas`
--
ALTER TABLE `prorrogas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_prorroga_mes` (`menor_id`,`periodo`);

--
-- Indices de la tabla `raciones_extra`
--
ALTER TABLE `raciones_extra`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_extra` (`fecha_local`,`menor_id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `raciones_extra_detalle`
--
ALTER TABLE `raciones_extra_detalle`
  ADD PRIMARY KEY (`id`),
  ADD KEY `racion_id` (`racion_id`);

--
-- Indices de la tabla `recetas_medicas`
--
ALTER TABLE `recetas_medicas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `tomas_lactario`
--
ALTER TABLE `tomas_lactario`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_toma` (`menor_id`,`fecha_local`);

--
-- Indices de la tabla `uso_kit`
--
ALTER TABLE `uso_kit`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`),
  ADD KEY `idx_uso_dia` (`fecha_local`,`menor_id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `rol_id` (`rol_id`);

--
-- Indices de la tabla `visitas_enfermeria`
--
ALTER TABLE `visitas_enfermeria`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menor_id` (`menor_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `abonos`
--
ALTER TABLE `abonos`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `actividad`
--
ALTER TABLE `actividad`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=193;

--
-- AUTO_INCREMENT de la tabla `administraciones_medicamento`
--
ALTER TABLE `administraciones_medicamento`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `alergias_menor`
--
ALTER TABLE `alergias_menor`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=50;

--
-- AUTO_INCREMENT de la tabla `autorizados`
--
ALTER TABLE `autorizados`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT de la tabla `avisos_padres`
--
ALTER TABLE `avisos_padres`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `comedores_asignacion`
--
ALTER TABLE `comedores_asignacion`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `condiciones_medicas`
--
ALTER TABLE `condiciones_medicas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `consumo_alimentos`
--
ALTER TABLE `consumo_alimentos`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT de la tabla `derivaciones_enfermeria`
--
ALTER TABLE `derivaciones_enfermeria`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `entregas_recepcion`
--
ALTER TABLE `entregas_recepcion`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=134;

--
-- AUTO_INCREMENT de la tabla `hidratacion`
--
ALTER TABLE `hidratacion`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT de la tabla `incidentes_diarios`
--
ALTER TABLE `incidentes_diarios`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `ingresos_bitacora`
--
ALTER TABLE `ingresos_bitacora`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=91;

--
-- AUTO_INCREMENT de la tabla `kit_devoluciones`
--
ALTER TABLE `kit_devoluciones`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `kit_reposiciones`
--
ALTER TABLE `kit_reposiciones`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `kit_verificaciones`
--
ALTER TABLE `kit_verificaciones`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT de la tabla `mediciones`
--
ALTER TABLE `mediciones`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=62;

--
-- AUTO_INCREMENT de la tabla `menores`
--
ALTER TABLE `menores`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `menor_kit`
--
ALTER TABLE `menor_kit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT de la tabla `menu_dia`
--
ALTER TABLE `menu_dia`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de la tabla `pagos`
--
ALTER TABLE `pagos`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `perfil_medico`
--
ALTER TABLE `perfil_medico`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=68;

--
-- AUTO_INCREMENT de la tabla `prorrogas`
--
ALTER TABLE `prorrogas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `raciones_extra`
--
ALTER TABLE `raciones_extra`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `raciones_extra_detalle`
--
ALTER TABLE `raciones_extra_detalle`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `recetas_medicas`
--
ALTER TABLE `recetas_medicas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `tomas_lactario`
--
ALTER TABLE `tomas_lactario`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT de la tabla `uso_kit`
--
ALTER TABLE `uso_kit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT de la tabla `visitas_enfermeria`
--
ALTER TABLE `visitas_enfermeria`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

-- --------------------------------------------------------

--
-- Estructura para la vista `v_raciones_extra`
--
DROP TABLE IF EXISTS `v_raciones_extra`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`%` SQL SECURITY DEFINER VIEW `v_raciones_extra`  AS SELECT `r`.`id` AS `id`, `r`.`menor_id` AS `menor_id`, `r`.`fecha_local` AS `fecha_local`, `r`.`tiempo` AS `tiempo`, `r`.`nota` AS `nota`, `r`.`registrado_por` AS `registrado_por`, `r`.`fecha_hora` AS `fecha_hora`, (select group_concat(concat(`d`.`alimento`,' (',`d`.`cantidad`,')') order by `d`.`id` ASC separator ', ') from `raciones_extra_detalle` `d` where (`d`.`racion_id` = `r`.`id`)) AS `resumen` FROM `raciones_extra` AS `r` ;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `abonos`
--
ALTER TABLE `abonos`
  ADD CONSTRAINT `abonos_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `administraciones_medicamento`
--
ALTER TABLE `administraciones_medicamento`
  ADD CONSTRAINT `administraciones_medicamento_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `alergias_menor`
--
ALTER TABLE `alergias_menor`
  ADD CONSTRAINT `alergias_menor_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `autorizados`
--
ALTER TABLE `autorizados`
  ADD CONSTRAINT `autorizados_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `avisos_padres`
--
ALTER TABLE `avisos_padres`
  ADD CONSTRAINT `avisos_padres_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `avisos_preescolar`
--
ALTER TABLE `avisos_preescolar`
  ADD CONSTRAINT `avisos_preescolar_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `comedores_asignacion`
--
ALTER TABLE `comedores_asignacion`
  ADD CONSTRAINT `comedores_asignacion_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `condiciones_medicas`
--
ALTER TABLE `condiciones_medicas`
  ADD CONSTRAINT `condiciones_medicas_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `consumo_alimentos`
--
ALTER TABLE `consumo_alimentos`
  ADD CONSTRAINT `consumo_alimentos_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `cuotas_menor`
--
ALTER TABLE `cuotas_menor`
  ADD CONSTRAINT `cuotas_menor_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `derivaciones_enfermeria`
--
ALTER TABLE `derivaciones_enfermeria`
  ADD CONSTRAINT `derivaciones_enfermeria_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `entregas_recepcion`
--
ALTER TABLE `entregas_recepcion`
  ADD CONSTRAINT `entregas_recepcion_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `hidratacion`
--
ALTER TABLE `hidratacion`
  ADD CONSTRAINT `hidratacion_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `incidentes_diarios`
--
ALTER TABLE `incidentes_diarios`
  ADD CONSTRAINT `incidentes_diarios_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `ingresos_bitacora`
--
ALTER TABLE `ingresos_bitacora`
  ADD CONSTRAINT `ingresos_bitacora_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `ingresos_bitacora_ibfk_2` FOREIGN KEY (`autorizado_id`) REFERENCES `autorizados` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `kit_devoluciones`
--
ALTER TABLE `kit_devoluciones`
  ADD CONSTRAINT `kit_devoluciones_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `kit_devoluciones_detalle`
--
ALTER TABLE `kit_devoluciones_detalle`
  ADD CONSTRAINT `kit_devoluciones_detalle_ibfk_1` FOREIGN KEY (`devolucion_id`) REFERENCES `kit_devoluciones` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `kit_reposiciones`
--
ALTER TABLE `kit_reposiciones`
  ADD CONSTRAINT `kit_reposiciones_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `kit_verificaciones`
--
ALTER TABLE `kit_verificaciones`
  ADD CONSTRAINT `kit_verificaciones_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `lactario_config`
--
ALTER TABLE `lactario_config`
  ADD CONSTRAINT `lactario_config_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `mediciones`
--
ALTER TABLE `mediciones`
  ADD CONSTRAINT `mediciones_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `menores`
--
ALTER TABLE `menores`
  ADD CONSTRAINT `fk_menor_cuidador` FOREIGN KEY (`cuidador_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `menor_kit`
--
ALTER TABLE `menor_kit`
  ADD CONSTRAINT `menor_kit_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `pagos`
--
ALTER TABLE `pagos`
  ADD CONSTRAINT `pagos_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `perfil_medico`
--
ALTER TABLE `perfil_medico`
  ADD CONSTRAINT `perfil_medico_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `plan_comedor_reglas`
--
ALTER TABLE `plan_comedor_reglas`
  ADD CONSTRAINT `plan_comedor_reglas_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `prorrogas`
--
ALTER TABLE `prorrogas`
  ADD CONSTRAINT `prorrogas_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `raciones_extra`
--
ALTER TABLE `raciones_extra`
  ADD CONSTRAINT `raciones_extra_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `raciones_extra_detalle`
--
ALTER TABLE `raciones_extra_detalle`
  ADD CONSTRAINT `raciones_extra_detalle_ibfk_1` FOREIGN KEY (`racion_id`) REFERENCES `raciones_extra` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `recetas_medicas`
--
ALTER TABLE `recetas_medicas`
  ADD CONSTRAINT `recetas_medicas_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `tomas_lactario`
--
ALTER TABLE `tomas_lactario`
  ADD CONSTRAINT `tomas_lactario_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `uso_kit`
--
ALTER TABLE `uso_kit`
  ADD CONSTRAINT `uso_kit_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`);

--
-- Filtros para la tabla `visitas_enfermeria`
--
ALTER TABLE `visitas_enfermeria`
  ADD CONSTRAINT `visitas_enfermeria_ibfk_1` FOREIGN KEY (`menor_id`) REFERENCES `menores` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
