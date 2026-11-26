import multer from "multer";

const tiposPermitidos = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function validarArquivo(req, file, callback) {
  if (!tiposPermitidos.includes(file.mimetype)) {
    return callback(
      new Error("Formato inválido. Envie JPG, PNG ou WEBP.")
    );
  }

  callback(null, true);
}

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: validarArquivo,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

export const uploadImagemNoticia = upload.single("imagem");
