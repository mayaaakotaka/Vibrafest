import { Router } from 'express';
import { create, index, getMediaBanda } from '../controllers/avaliacaoController';

const router = Router();

router.get('/', index);
router.get('/banda/:bandaId/media', getMediaBanda);
router.post('/', create);

export default router;

