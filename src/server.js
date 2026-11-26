import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import session from "express-session";
import MongoStore from "connect-mongo";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import { testarConexao, conectarBanco } from "./config/database.js";
import { prepararBanco } from "./config/database-bootstrap.js";

import authRoutes from "./routes/auth.routes.js";
import noticiasRoutes from "./routes/noticias.routes.js";
import noticiasPublicasRoutes from "./routes/noticias-publicas.routes.js";
import mensagensRoutes from "./routes/mensagens.routes.js";
import mensagensAdminRoutes from "./routes/mensagens-admin.routes.js";

const app = express();
const PORT = process.env.PORT || 3333;
const emProducao = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);

// Segurança básica dos cabeçalhos HTTP
app.use(helmet());

// Permite que o frontend acesse a API
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL,
      "https://emygerfson-noticias.infinityfree.io",
    ].filter(Boolean),
    credentials: true,
  })
);

// Permite receber JSON nas requisições
app.use(express.json({ limit: "1mb" }));

// Limita requisições globais na API
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api", limiter);

// Configuração das sessões com persistência no MongoDB Atlas
app.use(
  session({
    name: "emygerfson.sid",
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: "sessions",
      ttl: 8 * 60 * 60, // 8 horas
      autoRemove: "native",
    }),
    secret: process.env.SESSION_SECRET || "fallback_secret_trocar_em_prod",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: emProducao,
      partitioned: emProducao,
      sameSite: emProducao ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 8,
      path: "/",
    },
  })
);

// Registro de rotas da aplicação
app.use("/api/auth", authRoutes);
app.use("/api/admin/noticias", noticiasRoutes);
app.use("/api/noticias", noticiasPublicasRoutes);
app.use("/api/mensagens", mensagensRoutes);
app.use("/api/admin/mensagens", mensagensAdminRoutes);

// Rota de Healthcheck para o Render e monitoramento
app.get("/api/health", async (req, res) => {
  try {
    const conectado = mongoose.connection.readyState === 1;

    if (!conectado) {
      return res.status(503).json({
        status: "erro",
        message: "API disponível, mas sem conexão com o MongoDB Atlas.",
        database: "desconectado",
      });
    }

    await mongoose.connection.db.admin().ping();

    return res.status(200).json({
      status: "online",
      message: "API e MongoDB Atlas funcionando!",
      database: "conectado",
    });
  } catch (erro) {
    console.error("Erro no healthcheck:", erro.message);

    return res.status(503).json({
      status: "erro",
      message: "Falha de comunicação com o MongoDB Atlas.",
      database: "erro",
      detalhe: erro.message,
    });
  }
});

// Inicialização do servidor
async function iniciarServidor() {
  if (!process.env.MONGODB_URI || !process.env.SESSION_SECRET) {
    console.error("Configure MONGODB_URI e SESSION_SECRET no arquivo .env.");
    process.exit(1);
  }

  const conectado = await testarConexao();

  if (!conectado) {
    console.error("Servidor não iniciado: verifique a conexão com o MongoDB Atlas.");
    process.exit(1);
  }

  try {
    await prepararBanco();
  } catch (erro) {
    console.error("Servidor não iniciado: falha ao preparar o banco:", erro.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Servidor MongoDB rodando em http://localhost:${PORT}`);
    console.log(`Healthcheck: http://localhost:${PORT}/api/health`);
  });
}

iniciarServidor();
