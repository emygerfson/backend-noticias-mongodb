import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

export async function conectarBanco() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI não foi configurada nas variáveis de ambiente.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}

export async function testarConexao() {
  try {
    await conectarBanco();
    const adminDb = mongoose.connection.db.admin();
    await adminDb.ping();
    return true;
  } catch (erro) {
    console.error("Falha ao conectar no MongoDB Atlas:", erro.message);
    return false;
  }
}
