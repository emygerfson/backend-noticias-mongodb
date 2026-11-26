import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    senha_hash: {
      type: String,
      required: true,
    },
    ativo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: {
      createdAt: "criado_em",
      updatedAt: "atualizado_em",
    },
  }
);

adminSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.senha_hash;
    return ret;
  },
});

export const Admin = mongoose.model("Admin", adminSchema);
