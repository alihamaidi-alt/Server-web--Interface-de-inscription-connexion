import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import authRoutes from "./routes/auth";
import passwordRoutes from "./routes/password";

dotenv.config();

const app = express();
// app.use(cors());
app.use(express.json());
app.use(express.static(path.join(process.cwd(), "frontend/src")));
app.use(authRoutes);
app.use(passwordRoutes);


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});