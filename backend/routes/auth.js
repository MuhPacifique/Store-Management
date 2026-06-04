const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

router.post('/login', (req, res) => {
  const { User_Name, Password } = req.body;
  if (!User_Name || !Password) return res.status(400).json({ message: 'All fields required' });

  db.query('SELECT * FROM Users WHERE User_Name = ?', [User_Name], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

    const user = results[0];
    const valid = await bcrypt.compare(Password, user.Password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    req.session.user = { UserID: user.UserID, User_Name: user.User_Name };
    res.json({ message: 'Login successful', user: req.session.user });
  });
});

router.post('/register', async (req, res) => {
  const { User_Name, Password } = req.body;
  if (!User_Name || !Password) return res.status(400).json({ message: 'All fields required' });

  const hashed = await bcrypt.hash(Password, 10);
  db.query('INSERT INTO Users (User_Name, Password) VALUES (?, ?)', [User_Name, hashed], (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Username already exists' });
      return res.status(500).json({ message: 'Server error' });
    }
    res.status(201).json({ message: 'User created successfully' });
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out' });
});

router.get('/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not authenticated' });
  res.json(req.session.user);
});

module.exports = router;
