const mysql = require('mysql2');
require('dotenv').config();

// Step 1: connect without a database to create SMS if it doesn't exist
const bootstrap = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  multipleStatements: true
});

bootstrap.connect((err) => {
  if (err) { console.error('DB connection error:', err); process.exit(1); }

  const sql = `
    CREATE DATABASE IF NOT EXISTS SMS;
    USE SMS;
    CREATE TABLE IF NOT EXISTS Users (
      UserID INT AUTO_INCREMENT PRIMARY KEY,
      User_Name VARCHAR(100) NOT NULL UNIQUE,
      Password VARCHAR(255) NOT NULL
    );
    CREATE TABLE IF NOT EXISTS StockIn (
      StockInID INT AUTO_INCREMENT PRIMARY KEY,
      ItemName VARCHAR(100) NOT NULL,
      Description VARCHAR(255),
      QuantityIn INT NOT NULL,
      TotalQuantityIn INT NOT NULL DEFAULT 0,
      SupplierName VARCHAR(100) NOT NULL,
      StockInDate DATE NOT NULL,
      UserID INT NOT NULL,
      FOREIGN KEY (UserID) REFERENCES Users(UserID)
    );
    CREATE TABLE IF NOT EXISTS StockOut (
      StockOutID INT AUTO_INCREMENT PRIMARY KEY,
      ItemName VARCHAR(100) NOT NULL,
      QuantityOut INT NOT NULL,
      TotalQuantityOut INT NOT NULL DEFAULT 0,
      StockOutDate DATE NOT NULL,
      UserID INT NOT NULL,
      FOREIGN KEY (UserID) REFERENCES Users(UserID)
    );
  `;

  bootstrap.query(sql, (err) => {
    bootstrap.end();
    if (err) { console.error('DB setup error:', err); process.exit(1); }
    console.log('Database SMS ready');
  });
});

// Step 2: main connection always targeting SMS database
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'SMS'
});

db.connect((err) => {
  if (err) { console.error('Main DB connection error:', err); process.exit(1); }
  console.log('Connected to MySQL — SMS database');
});

module.exports = db;
