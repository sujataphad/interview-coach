import express from 'express';
import { uploadResume } from '../middleware/upload.js';
import { parseResume } from '../controllers/resumeController.js';

const router = express.Router();

// Field name in Postman / FormData must be "resume"
router.post('/parse', uploadResume.single('resume'), parseResume);

export default router;