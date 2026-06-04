const express = require('express');
const router = express.Router();
const db = require('../db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not authenticated' });
  next();
};

// Daily stock status report: per item - total received, total issued, remaining
router.get('/', auth, (req, res) => {
  const { date } = req.query;
  let dateFilter = '';
  const params = [];

  if (date) {
    dateFilter = 'WHERE report_date = ?';
    params.push(date);
  }

  const sql = `
    SELECT
      items.ItemName,
      COALESCE(si.TotalIn, 0) AS TotalQuantityIn,
      COALESCE(so.TotalOut, 0) AS TotalQuantityOut,
      COALESCE(si.TotalIn, 0) - COALESCE(so.TotalOut, 0) AS RemainingQuantity
    FROM (
      SELECT DISTINCT ItemName FROM StockIn
      UNION
      SELECT DISTINCT ItemName FROM StockOut
    ) AS items
    LEFT JOIN (
      SELECT ItemName, SUM(QuantityIn) AS TotalIn FROM StockIn ${date ? 'WHERE StockInDate = ?' : ''} GROUP BY ItemName
    ) si ON items.ItemName = si.ItemName
    LEFT JOIN (
      SELECT ItemName, SUM(QuantityOut) AS TotalOut FROM StockOut ${date ? 'WHERE StockOutDate = ?' : ''} GROUP BY ItemName
    ) so ON items.ItemName = so.ItemName
    ORDER BY items.ItemName
  `;

  const queryParams = date ? [date, date] : [];
  db.query(sql, queryParams, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error', error: err.message });
    res.json(results);
  });
});

module.exports = router;
