import mongoose from "mongoose";
import { Mensagem } from "../models/Mensagem.js";

function validarId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Lista todas as mensagens recebidas (ADMIN)
export async function listarMensagens(req, res) {
  try {
    const mensagens = await Mensagem.find()
      .sort({ criado_em: -1 })
      .lean();

    const resultado = mensagens.map((m) => ({
      id: m._id.toString(),
      nome: m.nome,
      email: m.email,
      telefone: m.telefone,
      bairro: m.bairro,
      tipo: m.tipo,
      assunto: m.assunto,
      mensagem: m.mensagem,
      status: m.status,
      consentimento: m.consentimento,
      criado_em: m.criado_em,
      atualizado_em: m.atualizado_em,
    }));

    return res.status(200).json({
      total: resultado.length,
      mensagens: resultado,
    });
  } catch (erro) {
    console.error("Erro ao listar mensagens:", erro);

    return res.status(500).json({
      mensagem: "Não foi possível carregar as mensagens.",
    });
  }
}

// Busca uma mensagem específica (ADMIN)
export async function buscarMensagem(req, res) {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido.",
      });
    }

    const mensagem = await Mensagem.findById(id).lean();

    if (!mensagem) {
      return res.status(404).json({
        mensagem: "Mensagem não encontrada.",
      });
    }

    mensagem.id = mensagem._id.toString();
    delete mensagem._id;
    delete mensagem.__v;

    return res.status(200).json(mensagem);
  } catch (erro) {
    console.error("Erro ao buscar mensagem:", erro);

    return res.status(500).json({
      mensagem: "Não foi possível buscar a mensagem.",
    });
  }
}

// Atualiza o status de uma mensagem (ADMIN)
export async function atualizarStatusMensagem(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const statusPermitidos = [
      "nova",
      "em_analise",
      "respondida",
      "arquivada",
    ];

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido.",
      });
    }

    if (!statusPermitidos.includes(status)) {
      return res.status(400).json({
        mensagem: "Status informado inválido.",
      });
    }

    const mensagem = await Mensagem.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!mensagem) {
      return res.status(404).json({
        mensagem: "Mensagem não encontrada.",
      });
    }

    return res.status(200).json({
      mensagem: "Status atualizado com sucesso.",
      dados: {
        id: mensagem._id.toString(),
        status: mensagem.status,
        atualizado_em: mensagem.atualizado_em,
      },
    });
  } catch (erro) {
    console.error("Erro ao atualizar mensagem:", erro);

    return res.status(500).json({
      mensagem: "Não foi possível atualizar o status.",
    });
  }
}
