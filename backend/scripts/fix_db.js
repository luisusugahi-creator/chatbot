const mysql = require('mysql2/promise');

async function dropTable() {
    try {
        const pool = mysql.createPool({
            host: '127.0.0.1',
            user: 'root',
            password: '',
            database: 'proyecto_chatbot'
        });

        console.log('Eliminando tabla "users" incorrecta...');
        await pool.query('DROP TABLE IF EXISTS users');
        console.log('✅ Tabla eliminada. Reinicia el servidor para recrearla.');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
}

dropTable();
