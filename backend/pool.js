const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root', 
    password: 'mysql1234', 
    database: 'bemdito',
});

module.exports = pool;