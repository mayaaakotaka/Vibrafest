import { Router } from 'express';
import { index, create, remove, update } from '../controllers/usuarioController';

const router = Router();

router.get("/", index);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", remove);

export default router;
