const express = require('express');
const router = express.Router();
const db = require('../db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not authenticated' });
  next();
};

// Get all StockIn records
router.get('/', auth, (req, res) => {
  const search = req.query.search || '';
  const sql = `SELECT s.*, u.User_Name FROM StockIn s JOIN Users u ON s.UserID = u.UserID
    WHERE s.ItemName LIKE ? OR s.SupplierName LIKE ? ORDER BY s.StockInID DESC`;
  db.query(sql, [`%${search}%`, `%${search}%`], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
});

// Get single StockIn
router.get('/:id', auth, (req, res) => {
  db.query('SELECT * FROM StockIn WHERE StockInID = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(results[0]);
  });
});

// Create StockIn
router.post('/', auth, (req, res) => {
  const { ItemName, Description, QuantityIn, SupplierName, StockInDate } = req.body;
  if (!ItemName || !QuantityIn || !SupplierName || !StockInDate)
    return res.status(400).json({ message: 'All fields required' });

  // Calculate TotalQuantityIn (cumulative per item)
  db.query(
    'SELECT COALESCE(MAX(TotalQuantityIn), 0) AS lastTotal FROM StockIn WHERE ItemName = ?',
    [ItemName],
    (err, rows) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      const TotalQuantityIn = rows[0].lastTotal + parseInt(QuantityIn);
      const sql = 'INSERT INTO StockIn (ItemName, Description, QuantityIn, TotalQuantityIn, SupplierName, StockInDate, UserID) VALUES (?,?,?,?,?,?,?)';
      db.query(sql, [ItemName, Description || '', QuantityIn, TotalQuantityIn, SupplierName, StockInDate, req.session.user.UserID], (err, result) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.status(201).json({ message: 'StockIn recorded', id: result.insertId });
      });
    }
  );
});

// Update StockIn
router.put('/:id', auth, (req, res) => {
  const { ItemName, Description, QuantityIn, SupplierName, StockInDate } = req.body;
  db.query('SELECT * FROM StockIn WHERE StockInID = ?', [req.params.id], (err, rows) => {
    if (err || rows.length === 0) return res.status(404).json({ message: 'Not found' });

    const old = rows[0];
    // Recalculate TotalQuantityIn: get total before this record, add new QuantityIn
    db.query(
      'SELECT COALESCE(SUM(QuantityIn), 0) AS prevTotal FROM StockIn WHERE ItemName = ? AND StockInID < ?',
      [ItemName || old.ItemName, req.params.id],
      (err2, res2) => {
        if (err2) return res.status(500).json({ message: 'Server error' });
        const TotalQuantityIn = res2[0].prevTotal + parseInt(QuantityIn || old.QuantityIn);
        const sql = 'UPDATE StockIn SET ItemName=?, Description=?, QuantityIn=?, TotalQuantityIn=?, SupplierName=?, StockInDate=? WHERE StockInID=?';
        db.query(sql, [
          ItemName || old.ItemName,
          Description !== undefined ? Description : old.Description,
          QuantityIn || old.QuantityIn,
          TotalQuantityIn,
          SupplierName || old.SupplierName,
          StockInDate || old.StockInDate,
          req.params.id
        ], (err3) => {
          if (err3) return res.status(500).json({ message: 'Server error' });
          res.json({ message: 'Updated successfully' });
        });
      }
    );
  });
});

// Delete StockIn
router.delete('/:id', auth, (req, res) => {
  db.query('DELETE FROM StockIn WHERE StockInID = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Deleted successfully' });
  });
});

module.exports = router;
