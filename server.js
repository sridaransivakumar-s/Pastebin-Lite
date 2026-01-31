import express from "express";
import healthRoutes from "./routes/healthRoutes.js";
import pasteRoutes from "./routes/pasteRoutes.js";
import cors from 'cors';
const app = express();
app.use(express.json());
app.use(cors());
/* -------- ROUTES -------- */
app.use("/api", healthRoutes);
app.use("/api", pasteRoutes);
app.use("/", pasteRoutes);

/* -------- HOME PAGE -------- */
app.get("/", (req, res) => {
  res.send(`
    <html>
      <body>
        <h1>Pastebin Lite</h1>
        <p>Use POST /api/pastes to create a paste</p>
      </body>
    </html>
  `);
});

/* -------- START SERVER -------- */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
