import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import connectDB from './config/mongodb.js';
import authRouter from './routes/authRoute.js';
import problemRouter from './routes/problemRoute.js';
import submissionRouter from './routes/submissionRoute.js';

const app = express();
const port = process.env.PORT || 4000;

connectDB();

app.use(express.json());
app.use(cors());

app.use('/api/auth', authRouter);
app.use('/api/problems', problemRouter);
app.use('/api/submissions', submissionRouter);

app.get('/', (req, res) => res.send('DSA Tutor API is working...'));

app.listen(port, () => console.log(`Server started on port ${port}`));
