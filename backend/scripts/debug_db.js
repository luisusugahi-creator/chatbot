const mysql = require('mysql2/promise');

async function checkColumns() {
    try {
        const pool = mysql.createPool({
            host: '127.0.0.1',
            user: 'root',
            password: '',
            database: 'proyecto_chatbot'
        });

        console.log('Verificando columnas de la tabla "users"...');
        const [columns] = await pool.query('SHOW COLUMNS FROM users');
        console.log(columns.map(c => c.Field));
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
}

checkColumns();
