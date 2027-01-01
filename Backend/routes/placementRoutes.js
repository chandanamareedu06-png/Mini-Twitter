const router = require('express').Router();
const db = require('../config/db');
const authenticateToken = require('../middleware/authMiddleware');
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      `SELECT p.*, u.username FROM placement_posts p
       JOIN users u ON u.id = p.user_id
       WHERE p.company LIKE ? ORDER BY p.created_at DESC`,
      [`%${req.query.company || ''}%`]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { company, role, experience } = req.body;
    if (!company || !role || !experience) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    await db.execute(
      'INSERT INTO placement_posts (user_id, company, role, experience) VALUES (?,?,?,?)',
      [req.user.id, company, role, experience]
    );
    res.status(201).json({ message: 'Posted' });
  } catch (e) { next(e); }
});

module.exports = router;