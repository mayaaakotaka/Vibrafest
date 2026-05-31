import { Router } from 'express';
import { create, index, show, update, remove, updateVotacao } from '../controllers/eventoController';

const router = Router();

router.get('/', index);
router.get('/:id', show);
router.post('/', create);
router.put('/:id', update);
router.put('/:id/votacao', updateVotacao);
router.delete('/:id', remove);

export default router;

