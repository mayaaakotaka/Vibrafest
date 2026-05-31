import { Router } from 'express';
import { create, login, index } from '../controllers/plateiaController';

const router = Router();

router.get('/', index);
router.post('/', create);
router.post('/login', login);

export default router;

