import mongoose from "mongoose";

const mensagemSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    email: {
      type: String,
      default: null,
      trim: true,
      lowercase: true,
      maxlength: 180,
    },
    telefone: {
      type: String,
      default: null,
      trim: true,
      maxlength: 30,
    },
    bairro: {
      type: String,
      default: null,
      trim: true,
      maxlength: 120,
    },
    tipo: {
      type: String,
      enum: ["comunidade", "contato"],
      required: true,
    },
    assunto: {
      type: String,
      default: null,
      trim: true,
      maxlength: 200,
    },
    mensagem: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: ["nova", "em_analise", "respondida", "arquivada"],
      default: "nova",
      index: true,
    },
    consentimento: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: {
      createdAt: "criado_em",
      updatedAt: "atualizado_em",
    },
  }
);

mensagemSchema.index({ criado_em: -1 });

mensagemSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Mensagem = mongoose.model("Mensagem", mensagemSchema);
