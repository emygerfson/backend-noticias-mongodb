import { randomUUID } from "node:crypto";
import { NoticiaImagem } from "../models/NoticiaImagem.js";

export async function enviarImagemNoticia(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        mensagem: "Selecione uma imagem para enviar.",
      });
    }

    const extensoes = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    };

    const extensao = extensoes[req.file.mimetype] || ".jpg";
    const nome = `${randomUUID()}${extensao}`;

    await NoticiaImagem.create({
      nome,
      mime_type: req.file.mimetype,
      dados: req.file.buffer,
    });

    const imagemUrl = `/api/noticias/imagem/${nome}`;

    return res.status(201).json({
      mensagem: "Imagem enviada com sucesso!",
      imagem_url: imagemUrl,
      arquivo: nome,
    });
  } catch (erro) {
    console.error("Erro no upload da imagem:", erro);

    return res.status(500).json({
      mensagem: "Não foi possível enviar a imagem.",
      detalhe: erro.message,
    });
  }
}
