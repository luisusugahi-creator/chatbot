const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'proyecto_chatbot'
};

async function createUser() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const email = 'santiagolopezgomez33@gmail.com';
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log(`Creando usuario: ${email}`);

        // Verificar si existe
        const [existing] = await connection.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            console.log('⚠️ El usuario ya existe. No se hizo nada.');
        } else {
            await connection.execute(
                'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                ['Santiago Lopez', email, hashedPassword]
            );
            console.log('✅ Usuario creado exitosamente.');
        }

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

createUser();
