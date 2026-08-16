import express from 'express';
import { listProblems, getProblem, createProblem } from '../controllers/problemController.js';
import authAdmin from '../middlewares/authAdmin.js';

const router = express.Router();

router.get('/', listProblems);
router.get('/:slug', getProblem);
router.post('/', authAdmin, createProblem); 

export default router;
