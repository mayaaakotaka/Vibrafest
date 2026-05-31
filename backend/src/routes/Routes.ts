import { Router } from "express";
import usuarioRoutes from "./usuarioRoutes";
import eventoRoutes from "./eventoRoutes";
import bandaRoutes from "./bandaRoutes";
import avaliacaoRoutes from "./avaliacaoRoutes";
import votacaoRoutes from "./votacaoRoutes";
import plateiaRoutes from "./plateiaRoutes";
import authRoutes from "./authRoutes";

const router = Router();

router.use("/usuarios", usuarioRoutes);
router.use("/eventos", eventoRoutes);
router.use("/bandas", bandaRoutes);
router.use("/avaliacoes", avaliacaoRoutes);
router.use("/votacoes", votacaoRoutes);
router.use("/plateia", plateiaRoutes);
router.use("/auth", authRoutes);

export default router;  