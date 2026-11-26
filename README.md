# Backend Notícias - Versão MongoDB Atlas

Esta versão da API do Portal de Notícias foi adaptada para utilizar o **MongoDB Atlas** através do **Mongoose**, mantendo 100% de compatibilidade com todos os endpoints e contratos de requisição/resposta do frontend.

---

## 🛠️ Tecnologias Utilizadas

- **Node.js** (ES Modules)
- **Express 5**
- **Mongoose 8** (Conexão e ODM com MongoDB Atlas)
- **connect-mongo** (Persistência de sessões no MongoDB Atlas)
- **Multer** (Upload de imagens em memória persistidas no MongoDB como BSON Buffer)
- **Zod** (Validação de schemas e entradas)
- **Bcryptjs** (Hash de senhas)
- **Helmet, CORS & express-rate-limit** (Segurança HTTP)

---

## 🚀 Como Executar Localmente

### 1. Instalar as dependências:
```bash
cd backend-mongo
pnpm install
# ou: npm install
```

### 2. Configurar o `.env`:
Copie o arquivo `.env.example` para `.env`:
```bash
cp .env.example .env
```
Preencha a variável `MONGODB_URI` com a sua string de conexão do **MongoDB Atlas**:
```env
MONGODB_URI=mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/emygerfson_noticias?retryWrites=true&w=majority
SESSION_SECRET=uma_chave_secreta_super_segura
FRONTEND_URL=http://127.0.0.1:5500
```

### 3. Criar Administrador Inicial:
Você pode configurar as variáveis `BOOTSTRAP_ADMIN_*` no `.env` para criação automática ao iniciar, ou rodar o comando interativo:
```bash
pnpm admin:create
# ou: npm run admin:create
```

### 4. Iniciar o servidor:
```bash
pnpm dev
# ou em produção: pnpm start
```

---

## 🌐 Deploy no Render

1. Crie um Web Service no [Render](https://render.com).
2. Conecte seu repositório Git.
3. Configure o **Root Directory** como `backend-mongo`.
4. Defina as variáveis de ambiente no painel do Render:
   - `MONGODB_URI`: sua string de conexão do MongoDB Atlas.
   - `SESSION_SECRET`: segredo forte para sessões.
   - `FRONTEND_URL`: URL do seu frontend em produção.
   - `NODE_ENV`: `production`.
5. O `render.yaml` incluso já define os parâmetros de deploy automático.
