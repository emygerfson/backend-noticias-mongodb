import mongoose from "mongoose";

const noticiaSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    resumo: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 500,
    },
    conteudo: {
      type: String,
      required: true,
      minlength: 10,
    },
    categoria: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    imagem_url: {
      type: String,
      default: null,
    },
    fonte: {
      type: String,
      default: null,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["rascunho", "publicada", "arquivada"],
      default: "rascunho",
      index: true,
    },
    autor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      index: true,
    },
    publicada_em: {
      type: Date,
      default: null,
      index: -1,
    },
  },
  {
    timestamps: {
      createdAt: "criado_em",
      updatedAt: "atualizado_em",
    },
  }
);

noticiaSchema.index({ status: 1, publicada_em: -1 });
noticiaSchema.index({ categoria: 1 });

noticiaSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Noticia = mongoose.model("Noticia", noticiaSchema);
