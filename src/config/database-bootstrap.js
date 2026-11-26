import bcrypt from "bcryptjs";
import { Admin } from "../models/Admin.js";
import { Noticia } from "../models/Noticia.js";
import { Mensagem } from "../models/Mensagem.js";
import { NoticiaImagem } from "../models/NoticiaImagem.js";

export async function prepararBanco() {
  // Garante a sincronização dos índices definidos nos models
  await Promise.all([
    Admin.syncIndexes(),
    Noticia.syncIndexes(),
    Mensagem.syncIndexes(),
    NoticiaImagem.syncIndexes(),
  ]);

  await criarAdminInicial();
}

async function criarAdminInicial() {
  const nomeConfigurado = process.env.BOOTSTRAP_ADMIN_NAME;
  const emailConfigurado = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const senhaConfigurada = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  const variaveisConfiguradas = [
    nomeConfigurado,
    emailConfigurado,
    senhaConfigurada,
  ];

  if (variaveisConfiguradas.every((valor) => valor === undefined)) {
    return;
  }

  if (variaveisConfiguradas.some((valor) => !valor?.trim())) {
    throw new Error(
      "Configure BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL e BOOTSTRAP_ADMIN_PASSWORD."
    );
  }

  const nome = nomeConfigurado.trim();
  const email = emailConfigurado.trim().toLowerCase();
  const senha = senhaConfigurada;

  if (nome.length < 3 || nome.length > 150) {
    throw new Error("BOOTSTRAP_ADMIN_NAME precisa ter de 3 a 150 caracteres.");
  }

  if (email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("BOOTSTRAP_ADMIN_EMAIL precisa ser um e-mail válido.");
  }

  if (senha.length < 12 || senha.length > 200) {
    throw new Error(
      "BOOTSTRAP_ADMIN_PASSWORD precisa ter de 12 a 200 caracteres."
    );
  }

  const adminExistente = await Admin.findOne({ email });

  if (adminExistente) {
    console.log("Administrador inicial já existe; criação ignorada.");
    return;
  }

  const senhaHash = await bcrypt.hash(senha, 12);

  await Admin.create({
    nome,
    email,
    senha_hash: senhaHash,
    ativo: true,
  });

  console.log("Administrador inicial criado com sucesso no MongoDB Atlas.");
}
