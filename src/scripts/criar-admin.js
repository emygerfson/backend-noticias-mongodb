import "dotenv/config";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { conectarBanco } from "../config/database.js";
import { Admin } from "../models/Admin.js";

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

async function criarAdmin() {
  try {
    console.log("\n=================================");
    console.log(" CADASTRO DO ADMINISTRADOR (MONGODB)");
    console.log(" EMYGERFSON NOTICIAS");
    console.log("=================================\n");

    await conectarBanco();

    const nome = (await rl.question("Nome completo: ")).trim();
    const email = (await rl.question("E-mail: ")).trim().toLowerCase();
    const senha = await rl.question("Senha (mínimo 12 caracteres): ");
    const confirmarSenha = await rl.question("Confirme a senha: ");

    if (nome.length < 3) {
      throw new Error("O nome precisa ter pelo menos 3 caracteres.");
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!emailValido) {
      throw new Error("Informe um endereço de e-mail válido.");
    }

    if (senha.length < 12) {
      throw new Error("A senha precisa ter pelo menos 12 caracteres.");
    }

    if (senha !== confirmarSenha) {
      throw new Error("As senhas não são iguais.");
    }

    const adminExistente = await Admin.findOne({ email });

    if (adminExistente) {
      throw new Error("Já existe um administrador com esse e-mail.");
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    const novoAdmin = await Admin.create({
      nome,
      email,
      senha_hash: senhaHash,
      ativo: true,
    });

    console.log("\nAdministrador criado com sucesso no MongoDB Atlas!");
    console.log({
      id: novoAdmin._id.toString(),
      nome: novoAdmin.nome,
      email: novoAdmin.email,
      criado_em: novoAdmin.criado_em,
    });
  } catch (erro) {
    console.error("\nNão foi possível criar o administrador:");
    console.error(erro.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

criarAdmin();
