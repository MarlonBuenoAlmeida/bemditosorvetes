-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: localhost    Database: bemdito
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `comanda`
--

DROP TABLE IF EXISTS `comanda`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comanda` (
  `id` int NOT NULL AUTO_INCREMENT,
  `data_hj` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `nome_comanda` varchar(25) NOT NULL,
  `fone` varchar(45) DEFAULT NULL,
  `n_comanda` int NOT NULL,
  `pagamento` varchar(45) NOT NULL,
  `status` varchar(45) NOT NULL,
  `total` decimal(10,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comanda`
--

LOCK TABLES `comanda` WRITE;
/*!40000 ALTER TABLE `comanda` DISABLE KEYS */;
INSERT INTO `comanda` VALUES (1,'2025-11-04 02:01:07','marlon',NULL,3,'Dinheiro','Pago',33.00),(2,'2025-11-04 02:01:13','marlon',NULL,3,'Crédito','Pago',33.00),(3,'2025-11-04 02:06:30','marlon',NULL,3,'Débito','Pago',33.00),(4,'2025-11-04 02:08:16','marlon',NULL,2,'Pix','Pago',102.00),(7,'2025-11-11 14:04:10','Marlon',NULL,1,'Crédito','Pago',15.00),(8,'2025-11-12 13:20:11','Marlon',NULL,1,'Pix','Pago',35.50),(9,'2025-11-19 12:57:33','Marlon',NULL,1,'Crédito','Pago',35.50),(10,'2025-12-02 22:01:24','Marlon','(14)99736-4986',1,'Crédito','Pago',18.00),(11,'2025-12-03 00:27:47','Bia','(14)99756-5412',6,'Débito','Pago',23.00),(12,'2025-12-06 04:13:20','Marlon','(14)99736-4986',1,'Débito','Pago',40.50),(13,'2025-12-06 04:22:40','Luana','(14)99736-4986',2,'Débito','Pago',25.50),(14,'2025-12-06 04:23:42','Marlon','(14)99736-4986',3,'Crédito','Pago',63.50),(15,'2025-12-06 20:00:37','Marlon','(14)99736-4986',1,'Crédito','Pago',108.50),(16,'2025-12-06 20:13:47','Marlon','(14)99736-4986',1,'Pix','Pago',40.50),(17,'2025-12-20 20:25:53','Marlon','(14)99254-5046',1,'Débito','Pago',49.50);
/*!40000 ALTER TABLE `comanda` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-20 17:30:22
