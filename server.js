import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import customerRoutes from './routes/customers.js';


dotenv.config();


const app = express();
app.use(helmet());
app.use(cors({ origin: '*'}));
app.use(express.json());


// Basic rate limit
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use(limiter);


app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);


const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API listening on :${port}`));