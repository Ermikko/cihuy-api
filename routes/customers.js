import { Router } from 'express';
import pool from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';


const router = Router();


// Semua endpoint customer butuh auth
router.use(requireAuth);


// GET /api/customers?search=&page=1&limit=10
router.get('/', async (req, res) => {
const { search = '', page = 1, limit = 10 } = req.query;
const offset = (Number(page) - 1) * Number(limit);
const like = `%${search}%`;
const [rows] = await pool.execute(
'SELECT * FROM customers WHERE name LIKE ? OR email LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
[like, like, Number(limit), offset]
);
const [[{ count }]] = await pool.query(
'SELECT COUNT(*) as count FROM customers WHERE name LIKE ? OR email LIKE ?',
[like, like]
);
res.json({ data: rows, total: count });
});


// POST /api/customers
router.post('/', async (req, res) => {
const { name, email, phone, notes } = req.body;
if (!name || !email) return res.status(400).json({ message: 'name & email wajib' });
await pool.execute(
'INSERT INTO customers (name, email, phone, notes) VALUES (?,?,?,?)',
[name, email, phone || null, notes || null]
);
res.status(201).json({ message: 'Customer ditambahkan' });
});


// PUT /api/customers/:id
router.put('/:id', async (req, res) => {
const { id } = req.params;
const { name, email, phone, notes } = req.body;
await pool.execute(
'UPDATE customers SET name=?, email=?, phone=?, notes=? WHERE id=?',
[name, email, phone || null, notes || null, id]
);
res.json({ message: 'Customer diupdate' });
});


// DELETE /api/customers/:id
router.delete('/:id', async (req, res) => {
const { id } = req.params;
await pool.execute('DELETE FROM customers WHERE id=?', [id]);
res.json({ message: 'Customer dihapus' });
});


export default router;