const mysql = require('mysql2/promise')
    , dotenv = require('dotenv')
    , mongoose = require('mongoose');

/**
 * MySQL 연결
 */
const db_info = {
  host: process.env.DB_HOST,
  port: 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DEFAULT,
  waitForConnections: true,
  connectionLimit: 5,      // 동시에 유지할 최대 커넥션 수
  queueLimit: 0
};

/**
 * MongoDB 연결
 */
async function connectDB() {
  try {
    const uri = process.env.MONGODB_URL;
    await mongoose.connect(uri);
    
    console.log('✅ MongoDB 연결 완료');
  } catch (error) {
    console.error('❌ MongoDB 연결 에러 : ', error.message);
    process.exit(1);
  }
}

module.exports = {
  init: () => {
    return mysql.createPool(db_info);
  },
  connect: (conn) => {
    conn.connect((err) => {
      if (err) {
        console.error('MySQL Connection Error : ', err);
      } else {
        console.log('MySQL is Connected Successfully !!');
      }
    })
  },
  connectDB
}