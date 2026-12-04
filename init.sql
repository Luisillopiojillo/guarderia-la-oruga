CREATE DATABASE IF NOT EXISTS guarderia_db;
USE guarderia_db;

-- Tabla de Roles del Sistema
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE -- Administrador, Recepcion, Docente, Tutor
);

-- Tabla de Usuarios (Autenticación y Roles)
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol_id INT,
    FOREIGN KEY (rol_id) REFERENCES roles(id)
);

-- Tabla de Menores (Expediente e Inscripción)
CREATE TABLE menores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    tutor_id INT,
    FOREIGN KEY (tutor_id) REFERENCES usuarios(id)
);

-- Tabla de Personas Autorizadas (Exactamente 3 por menor)
CREATE TABLE autorizados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    menor_id INT,
    nombre VARCHAR(100) NOT NULL,
    parentesco VARCHAR(50) NOT NULL,
    codigo_id VARCHAR(50) NOT NULL UNIQUE,
    foto_url VARCHAR(255),
    FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
);

-- Insertar roles iniciales
INSERT INTO roles (nombre) VALUES ('Administrador'), ('Recepcion'), ('Docente'), ('Tutor');

-- Usuarios de prueba (contraseña: 123456). Las contraseñas se guardan cifradas con bcrypt;
-- nunca en texto plano. Cámbialas después del primer acceso.
INSERT INTO usuarios (nombre, email, password, rol_id) VALUES 
('Admin General', 'admin@ugto.mx', '$2a$10$J/lOUdup7ktLwT14fRdAfO1oWmzKDjZX3MThiNmGdKl1Q1YIdCLJG', 1),
('Recepcionista Turno A', 'recepcion@ugto.mx', '$2a$10$J/lOUdup7ktLwT14fRdAfO1oWmzKDjZX3MThiNmGdKl1Q1YIdCLJG', 2);
