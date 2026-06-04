const express = require('express');
const router = express.Router();
const db = require('../db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not authenticated' });
  next();
};

// Get all StockOut records
router.get('/', auth, (req, res) => {
  const search = req.query.search || '';
  const sql = `SELECT s.*, u.User_Name FROM StockOut s JOIN Users u ON s.UserID = u.UserID
    WHERE s.ItemName LIKE ? ORDER BY s.StockOutID DESC`;
  db.query(sql, [`%${search}%`], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
});

// Get single StockOut
router.get('/:id', auth, (req, res) => {
  db.query('SELECT * FROM StockOut WHERE StockOutID = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(results[0]);
  });
});

// Create StockOut
router.post('/', auth, (req, res) => {
  const { ItemName, QuantityOut, StockOutDate } = req.body;
  if (!ItemName || !QuantityOut || !StockOutDate)
    return res.status(400).json({ message: 'All fields required' });

  // Cumulative TotalQuantityOut per item
  db.query(
    'SELECT COALESCE(MAX(TotalQuantityOut), 0) AS lastTotal FROM StockOut WHERE ItemName = ?',
    [ItemName],
    (err, rows) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      const TotalQuantityOut = rows[0].lastTotal + parseInt(QuantityOut);
      const sql = 'INSERT INTO StockOut (ItemName, QuantityOut, TotalQuantityOut, StockOutDate, UserID) VALUES (?,?,?,?,?)';
      db.query(sql, [ItemName, QuantityOut, TotalQuantityOut, StockOutDate, req.session.user.UserID], (err2, result) => {
        if (err2) return res.status(500).json({ message: 'Server error' });
        res.status(201).json({ message: 'StockOut recorded', id: result.insertId });
      });
    }
  );
});

// Update StockOut
router.put('/:id', auth, (req, res) => {
  const { ItemName, QuantityOut, StockOutDate } = req.body;
  db.query('SELECT * FROM StockOut WHERE StockOutID = ?', [req.params.id], (err, rows) => {
    if (err || rows.length === 0) return res.status(404).json({ message: 'Not found' });
    const old = rows[0];
    db.query(
      'SELECT COALESCE(SUM(QuantityOut), 0) AS prevTotal FROM StockOut WHERE ItemName = ? AND StockOutID < ?',
      [ItemName || old.ItemName, req.params.id],
      (err2, res2) => {
        if (err2) return res.status(500).json({ message: 'Server error' });
        const TotalQuantityOut = res2[0].prevTotal + parseInt(QuantityOut || old.QuantityOut);
        const sql = 'UPDATE StockOut SET ItemName=?, QuantityOut=?, TotalQuantityOut=?, StockOutDate=? WHERE StockOutID=?';
        db.query(sql, [
          ItemName || old.ItemName,
          QuantityOut || old.QuantityOut,
          TotalQuantityOut,
          StockOutDate || old.StockOutDate,
          req.params.id
        ], (err3) => {
          if (err3) return res.status(500).json({ message: 'Server error' });
          res.json({ message: 'Updated successfully' });
        });
      }
    );
  });
});

// Delete StockOut
router.delete('/:id', auth, (req, res) => {
  db.query('DELETE FROM StockOut WHERE StockOutID = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Deleted successfully' });
  });
});

module.exports = router;
