import mongoose from "mongoose";
import { z } from "zod";
import { Noticia } from "../models/Noticia.js";
import { NoticiaImagem } from "../models/NoticiaImagem.js";

const noticiaSchema = z.object({
  titulo: z.string().trim().min(5).max(200),
  resumo: z.string().trim().min(10).max(500),
  conteudo: z.string().trim().min(10),
  categoria: z.string().trim().min(2).max(100),
  imagem_url: z.string().trim().optional().nullable(),
  fonte: z.string().trim().max(1000).optional().nullable(),
  status: z.enum(["rascunho", "publicada", "arquivada"]).optional(),
});

/**
 * Trata erros de validação (Zod/Mongoose) ou falhas inesperadas ao salvar notícias.
 */
function responderErroNoticia(res, erro, mensagemPadrao) {
  if (erro instanceof z.ZodError) {
    return res.status(400).json({
      mensagem: "Verifique os dados informados.",
      erros: erro.issues,
    });
  }

  if (erro?.name === "ValidationError") {
    return res.status(400).json({
      mensagem: "Verifique os dados informados.",
      erros: Object.values(erro.errors).map((item) => ({
        campo: item.path,
        mensagem: item.message,
      })),
    });
  }

  console.error(`${mensagemPadrao}:`, erro);
  return res.status(500).json({
    mensagem: mensagemPadrao,
    detalhe: erro.message,
  });
}

function gerarSlug(titulo) {
  return titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function validarId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// =====================================
// ROTAS ADMINISTRATIVAS
// =====================================

// LISTAR NOTÍCIAS (ADMIN)
export async function listarNoticias(req, res) {
  try {
    const noticias = await Noticia.find()
      .populate("autor_id", "nome")
      .sort({ criado_em: -1 })
      .lean();

    const resultado = noticias.map((n) => ({
      id: n._id.toString(),
      titulo: n.titulo,
      slug: n.slug,
      resumo: n.resumo,
      categoria: n.categoria,
      status: n.status,
      imagem_url: n.imagem_url,
      fonte: n.fonte,
      publicada_em: n.publicada_em,
      criado_em: n.criado_em,
      autor: n.autor_id?.nome || "Administrador",
    }));

    return res.json(resultado);
  } catch (erro) {
    console.error("Erro ao listar notícias:", erro);
    return res.status(500).json({
      mensagem: "Erro ao listar notícias.",
    });
  }
}

// CADASTRAR NOTÍCIA (ADMIN)
export async function cadastrarNoticia(req, res) {
  try {
    const dados = noticiaSchema.parse(req.body);

    const slugBase = gerarSlug(dados.titulo);
    const slug = `${slugBase}-${Date.now()}`;
    const status = dados.status || "rascunho";
    const publicada_em = status === "publicada" ? new Date() : null;

    const novaNoticia = await Noticia.create({
      titulo: dados.titulo,
      slug,
      resumo: dados.resumo,
      conteudo: dados.conteudo,
      categoria: dados.categoria,
      imagem_url: dados.imagem_url || null,
      fonte: dados.fonte || null,
      status,
      autor_id: req.admin._id,
      publicada_em,
    });

    return res.status(201).json({
      mensagem: "Notícia cadastrada com sucesso!",
      noticia: novaNoticia.toJSON(),
    });
  } catch (erro) {
    return responderErroNoticia(res, erro, "Erro ao cadastrar notícia.");
  }
}

// BUSCAR NOTÍCIA POR ID (ADMIN)
export async function buscarNoticiaPorId(req, res) {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido.",
      });
    }

    const noticia = await Noticia.findById(id).lean();

    if (!noticia) {
      return res.status(404).json({
        mensagem: "Notícia não encontrada.",
      });
    }

    noticia.id = noticia._id.toString();
    delete noticia._id;
    delete noticia.__v;

    return res.json(noticia);
  } catch (erro) {
    console.error("Erro ao buscar notícia:", erro);
    return res.status(500).json({
      mensagem: "Erro ao buscar notícia.",
    });
  }
}

// EDITAR NOTÍCIA (ADMIN)
export async function atualizarNoticia(req, res) {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido.",
      });
    }

    const dados = noticiaSchema.parse(req.body);

    const noticiaAtual = await Noticia.findById(id);

    if (!noticiaAtual) {
      return res.status(404).json({
        mensagem: "Notícia não encontrada.",
      });
    }

    const novoStatus = dados.status || "rascunho";
    let publicada_em = null;

    if (novoStatus === "publicada") {
      publicada_em = noticiaAtual.publicada_em || new Date();
    }

    noticiaAtual.titulo = dados.titulo;
    noticiaAtual.resumo = dados.resumo;
    noticiaAtual.conteudo = dados.conteudo;
    noticiaAtual.categoria = dados.categoria;
    noticiaAtual.imagem_url = dados.imagem_url || null;
    noticiaAtual.fonte = dados.fonte || null;
    noticiaAtual.status = novoStatus;
    noticiaAtual.publicada_em = publicada_em;

    await noticiaAtual.save();

    return res.json({
      mensagem: "Notícia atualizada com sucesso!",
      noticia: noticiaAtual.toJSON(),
    });
  } catch (erro) {
    return responderErroNoticia(res, erro, "Erro ao atualizar notícia.");
  }
}

// ALTERAR STATUS (ADMIN)
export async function alterarStatusNoticia(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido.",
      });
    }

    if (!["rascunho", "publicada", "arquivada"].includes(status)) {
      return res.status(400).json({
        mensagem: "Status inválido.",
      });
    }

    const noticia = await Noticia.findById(id);

    if (!noticia) {
      return res.status(404).json({
        mensagem: "Notícia não encontrada.",
      });
    }

    noticia.status = status;

    if (status === "publicada") {
      noticia.publicada_em = noticia.publicada_em || new Date();
    } else {
      noticia.publicada_em = null;
    }

    await noticia.save();

    return res.json({
      mensagem: "Status atualizado com sucesso!",
      noticia: noticia.toJSON(),
    });
  } catch (erro) {
    console.error("Erro ao alterar status:", erro);
    return res.status(500).json({
      mensagem: "Erro ao alterar status.",
      detalhe: erro.message,
    });
  }
}

// =====================================
// API PÚBLICA
// =====================================

// LISTAR NOTÍCIAS PUBLICADAS (PÚBLICO)
export async function listarNoticiasPublicas(req, res) {
  try {
    const noticias = await Noticia.find({ status: "publicada" })
      .select("titulo slug resumo conteudo categoria imagem_url fonte publicada_em")
      .sort({ publicada_em: -1 })
      .lean();

    const resultado = noticias.map((n) => ({
      id: n._id.toString(),
      titulo: n.titulo,
      slug: n.slug,
      resumo: n.resumo,
      conteudo: n.conteudo,
      categoria: n.categoria,
      imagem_url: n.imagem_url,
      fonte: n.fonte,
      publicada_em: n.publicada_em,
    }));

    return res.json(resultado);
  } catch (erro) {
    console.error("Erro ao listar notícias públicas:", erro);
    return res.status(500).json({
      mensagem: "Não foi possível carregar as notícias.",
    });
  }
}

// SERVIR IMAGEM PERSISTIDA NO MONGODB (PÚBLICO)
export async function buscarImagemPublica(req, res) {
  try {
    const imagem = await NoticiaImagem.findOne({ nome: req.params.nome });

    if (!imagem) {
      return res.status(404).send("Imagem não encontrada.");
    }

    res.setHeader("Content-Type", imagem.mime_type);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    return res.send(imagem.dados);
  } catch (erro) {
    console.error("Erro ao carregar imagem da notícia:", erro);
    return res.status(500).send("Não foi possível carregar a imagem.");
  }
}

// BUSCAR NOTÍCIA POR SLUG (PÚBLICO)
export async function buscarNoticiaPublica(req, res) {
  try {
    const { slug } = req.params;

    const noticia = await Noticia.findOne({
      slug,
      status: "publicada",
    })
      .select("titulo slug resumo conteudo categoria imagem_url fonte publicada_em")
      .lean();

    if (!noticia) {
      return res.status(404).json({
        mensagem: "Notícia não encontrada.",
      });
    }

    noticia.id = noticia._id.toString();
    delete noticia._id;

    return res.json(noticia);
  } catch (erro) {
    console.error("Erro ao buscar notícia pública:", erro);
    return res.status(500).json({
      mensagem: "Não foi possível carregar a notícia.",
    });
  }
}
