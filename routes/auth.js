import { Router } from 'express';
import pool from '../db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';


const router = Router();


// POST /api/auth/register (optional – jalankan sekali untuk membuat admin pertama)
router.post('/register', async (req, res) => {
try {
const { username, password } = req.body;
if (!username || !password) return res.status(400).json({ message: 'username & password wajib' });
const hashed = await bcrypt.hash(password, 10);
await pool.execute('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)', [username, hashed]);
res.json({ message: 'Admin dibuat' });
} catch (e) {
if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Username sudah dipakai' });
res.status(500).json({ message: 'Error', error: e.message });
}
});


// POST /api/auth/login
router.post('/login', async (req, res) => {
try {
const { username, password } = req.body;
const [rows] = await pool.execute('SELECT id, username, password_hash FROM admin_users WHERE username = ?', [username]);
const user = rows[0];
if (!user) return res.status(401).json({ message: 'Login gagal' });
const ok = await bcrypt.compare(password, user.password_hash);
if (!ok) return res.status(401).json({ message: 'Login gagal' });
const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '8h' });
res.json({ token });
} catch (e) {
res.status(500).json({ message: 'Error', error: e.message });
}
});


export default router;