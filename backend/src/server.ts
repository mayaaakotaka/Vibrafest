import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import cors from "cors";
import apiRoutes from "./routes/Routes";
import path from "path";

dotenv.config();
const app = express();
const uploadPath = path.join(__dirname, 'uploads');

// Middleware para habilitar CORS e parse do body
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Servir arquivos estáticos na pasta uploads
app.use('/uploads', express.static(uploadPath));

// Rotas da API
app.use(apiRoutes);

// Rota raiz com informações do servidor e rotas
app.get("/", (req: Request, res: Response) => {
  const uptimeInSeconds = process.uptime();
  const hours = Math.floor(uptimeInSeconds / 3600);
  const minutes = Math.floor((uptimeInSeconds % 3600) / 60);
  const seconds = Math.floor(uptimeInSeconds % 60);
  const routes: string[] = [];

  const getRoutesFromStack = (stack: any) => {
    stack.forEach((middleware: any) => {
      if (middleware.route) {
        routes.push(`${Object.keys(middleware.route.methods).join(", ").toUpperCase()} ${middleware.route.path}`);
      } else if (middleware.handle && middleware.handle.stack) {
        getRoutesFromStack(middleware.handle.stack);
      }
    });
  };
  getRoutesFromStack(app._router.stack);

  res.json({
    status: "API-FESTIVAL",
    uptime: `${hours}h ${minutes}m ${seconds}s`,
    timestamp: new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }),
    developed: "Maya Linhares",
    rotas: routes
  });
});

// Middleware 404 - endpoint não encontrado
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Endpoint não encontrado." });
});

// Middleware de tratamento de erro - deve ser o último
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Erro interno no servidor." });
});

export { app };

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}