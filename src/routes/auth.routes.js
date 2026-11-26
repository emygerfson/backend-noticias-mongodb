import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login, me, logout } from "../controllers/auth.controller.js";
import { exigirAutenticacao } from "../middlewares/auth.middleware.js";

const router = Router();
const origemFrontendPublico = "https://emygerfson-noticias.infinityfree.io";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    mensagem: "Muitas tentativas. Tente novamente mais tarde.",
  },
});

function verificarOrigem(req, res, next) {
  const origem = req.get("Origin");

  const origensPermitidas = [
    process.env.FRONTEND_URL,
    origemFrontendPublico,
  ].filter(Boolean);

  if (origem && !origensPermitidas.includes(origem)) {
    return res.status(403).json({
      mensagem: "Origem não autorizada.",
    });
  }

  next();
}

router.post("/login", verificarOrigem, loginLimiter, login);
router.get("/me", exigirAutenticacao, me);
router.post("/logout", verificarOrigem, exigirAutenticacao, logout);

export default router;
