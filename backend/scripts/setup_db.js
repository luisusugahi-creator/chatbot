const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: '127.0.0.1',
    user: 'root',
    password: '',
    port: 3306
};

async function setupDatabase() {
    let connection;
    try {
        console.log('1. Conectando a MySQL (sin BD)...');
        connection = await mysql.createConnection(dbConfig);

        console.log('2. Creando base de datos "proyecto_chatbot" si no existe...');
        await connection.query('CREATE DATABASE IF NOT EXISTS proyecto_chatbot');

        console.log('3. Usando base de datos...');
        await connection.query('USE proyecto_chatbot');

        console.log('4. Creando tabla "password_resets"...');
        const createTableQuery = `
          CREATE TABLE IF NOT EXISTS password_resets (
            id INT AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(255) NOT NULL,
            token VARCHAR(6) NOT NULL,
            expires_at DATETIME NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `;
        await connection.query(createTableQuery);

        console.log('✅ BASE DE DATOS Y TABLAS CONFIGURADAS CORRECTAMENTE.');
    } catch (error) {
        console.error('❌ ERROR CRÍTICO:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.error('   -> Asegúrate de que XAMPP/MySQL esté corriendo en el puerto 3306.');
        }
    } finally {
        if (connection) await connection.end();
    }
}

setupDatabase();
