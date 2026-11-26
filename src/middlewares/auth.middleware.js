import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";

export async function exigirAutenticacao(req, res, next) {
  try {
    if (!req.session?.adminId) {
      return res.status(401).json({
        autenticado: false,
        mensagem: "Você precisa realizar login.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.session.adminId)) {
      return req.session.destroy(() => {
        return res.status(401).json({
          autenticado: false,
          mensagem: "Sessão inválida.",
        });
      });
    }

    const admin = await Admin.findOne({
      _id: req.session.adminId,
      ativo: true,
    });

    if (!admin) {
      return req.session.destroy(() => {
        return res.status(401).json({
          autenticado: false,
          mensagem: "Usuário não autorizado.",
        });
      });
    }

    req.admin = admin;
    next();
  } catch (erro) {
    console.error("Erro no middleware de autenticação:", erro);

    return res.status(500).json({
      mensagem: "Erro ao verificar autorização.",
    });
  }
}
