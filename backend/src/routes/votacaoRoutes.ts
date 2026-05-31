import { Router } from 'express';
import { create, index, getResultados } from '../controllers/votacaoController';

const router = Router();

router.get('/', index);
router.get('/evento/:eventoId/resultados', getResultados);
router.post('/', create);

export default router;

