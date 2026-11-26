import bcrypt from "bcryptjs";
import { z } from "zod";
import { Admin } from "../models/Admin.js";

const loginSchema = z.object({
  email: z.string().email().max(180),
  senha: z.string().min(1).max(200),
});

// POST /api/auth/login
export async function login(req, res) {
  try {
    const validacao = loginSchema.safeParse(req.body);

    if (!validacao.success) {
      return res.status(400).json({
        mensagem: "Informe um e-mail e uma senha válidos.",
      });
    }

    const email = validacao.data.email.trim().toLowerCase();
    const senha = validacao.data.senha;

    const admin = await Admin.findOne({ email });

    if (!admin || !admin.ativo) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos.",
      });
    }

    const senhaCorreta = await bcrypt.compare(senha, admin.senha_hash);

    if (!senhaCorreta) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos.",
      });
    }

    req.session.regenerate((erro) => {
      if (erro) {
        console.error("Erro ao criar sessão:", erro);
        return res.status(500).json({
          mensagem: "Não foi possível iniciar sua sessão.",
        });
      }

      req.session.adminId = admin._id.toString();

      req.session.save((erroSalvar) => {
        if (erroSalvar) {
          console.error("Erro ao salvar sessão:", erroSalvar);
          return res.status(500).json({
            mensagem: "Não foi possível salvar sua sessão.",
          });
        }

        return res.status(200).json({
          mensagem: "Login realizado com sucesso!",
          usuario: {
            id: admin._id.toString(),
            nome: admin.nome,
            email: admin.email,
          },
        });
      });
    });
  } catch (erro) {
    console.error("Erro no login:", erro);

    return res.status(500).json({
      mensagem: "Erro interno ao realizar login.",
    });
  }
}

// GET /api/auth/me
export async function me(req, res) {
  try {
    const admin = await Admin.findOne({
      _id: req.session.adminId,
      ativo: true,
    });

    if (!admin) {
      return res.status(401).json({
        mensagem: "Sessão inválida.",
      });
    }

    return res.status(200).json({
      autenticado: true,
      usuario: {
        id: admin._id.toString(),
        nome: admin.nome,
        email: admin.email,
      },
    });
  } catch (erro) {
    console.error("Erro ao consultar sessão:", erro);

    return res.status(500).json({
      mensagem: "Erro ao verificar autenticação.",
    });
  }
}

// POST /api/auth/logout
export function logout(req, res) {
  req.session.destroy((erro) => {
    if (erro) {
      console.error("Erro ao encerrar sessão:", erro);
      return res.status(500).json({
        mensagem: "Não foi possível encerrar a sessão.",
      });
    }

    const opcoesCookie = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      partitioned: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    };

    res.clearCookie("emygerfson.sid", opcoesCookie);
    res.clearCookie("connect.sid", opcoesCookie);

    return res.status(200).json({
      mensagem: "Logout realizado com sucesso!",
    });
  });
}
