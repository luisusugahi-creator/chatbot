-- Base de datos para autenticación y CRUD de usuarios
-- Puedes ejecutarlo en phpMyAdmin (pestaña SQL)

CREATE DATABASE IF NOT EXISTS `proyecto_chatbot` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `proyecto_chatbot`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `is_admin` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_email` (`email`)
)
ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- Usuario admin opcional (cambia el email/clave antes de ejecutar)
-- INSERT INTO users (name, email, password_hash, is_admin)
-- VALUES ('Admin', 'admin@demo.com', '$2a$10$fQdF3SIg0D6mJwJf8rOOKO1PM2JgS8Jm1A09xkHjJ1b8E2bXSYnse', 1);
-- La contraseña hash corresponde a:  admin123

