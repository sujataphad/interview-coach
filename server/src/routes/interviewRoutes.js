import express from 'express';
import {
  handleInterviewTurn,
  generateInterviewReport,
  getSessions,
} from '../controllers/interviewController.js';

const router = express.Router();

router.post('/turn', handleInterviewTurn);
router.post('/report', generateInterviewReport);
router.get('/sessions', getSessions);

export default router;