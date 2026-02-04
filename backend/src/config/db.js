/*
 Configuración de conexión MySQL (phpMyAdmin local)
 Usa mysql2/promise y crea un pool reutilizable.
*/

const mysql = require('mysql2/promise');

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: '127.0.0.1',           // más estable que "localhost"
      user: 'root',                // tu usuario de phpMyAdmin
      password: '',                // tu contraseña (si tienes, agrégala aquí)
      database: 'proyecto_chatbot',// nombre exacto de tu BD
      port: 3306,                  // puerto estándar de MySQL
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
  return pool;
}

module.exports = { getPool };
