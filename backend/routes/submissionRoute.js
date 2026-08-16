import express from 'express';
import { submitSolution, getSubmissionHistory } from '../controllers/submissionController.js';
import authUser from '../middlewares/authUser.js';

const router = express.Router();

router.post('/submit', authUser, submitSolution);
router.get('/history', authUser, getSubmissionHistory);

export default router;
