const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'proyecto_chatbot'
};

async function createTable() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('Conectado a la base de datos.');

        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS password_resets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        token VARCHAR(6) NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

        await connection.execute(createTableQuery);
        console.log('Tabla "password_resets" creada o verificada correctamente.');
        await connection.end();
    } catch (error) {
        console.error('Error creando la tabla:', error);
    }
}

createTable();
