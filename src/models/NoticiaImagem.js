import mongoose from "mongoose";

const noticiaImagemSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  mime_type: {
    type: String,
    required: true,
  },
  dados: {
    type: Buffer,
    required: true,
  },
  criado_em: {
    type: Date,
    default: Date.now,
  },
});

export const NoticiaImagem = mongoose.model(
  "NoticiaImagem",
  noticiaImagemSchema,
  "noticias_imagens"
);
