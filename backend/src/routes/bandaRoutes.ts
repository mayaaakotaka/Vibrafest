import { Router } from 'express';
import { create, index, show, update, remove } from '../controllers/bandaController';

const router = Router();

router.get('/', index);
router.get('/:id', show);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;

