import { Router } from 'express';
import { uploadFile } from '../controllers/uploadController';

const router = Router();

router.post('/:type', uploadFile);

export default router;