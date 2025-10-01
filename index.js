require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors()); // Permite todas las conexiones
app.use(bodyParser.json());

let conversation = [
  {
    role: "system",
    content:
      "Eres Float, una IA futurista y elegante. Responde siempre de forma clara, estructurada y con un toque amigable y tecnológico.",
  },
];

app.get("/", (req, res) => {
  res.send("✅ Backend funcionando (con memoria de chat)");
});

app.post("/chat", async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "Mensaje no proporcionado" });

  try {
    conversation.push({ role: "user", content: message });

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: conversation,
      }),
    });

    const data = await response.json();

    if (data.error) return res.status(500).json({ error: data.error.message });

    const aiResponse = data.choices?.[0]?.message?.content || "⚠️ Sin respuesta";

    conversation.push({ role: "assistant", content: aiResponse });

    res.json({ response: aiResponse });
  } catch (error) {
    console.error("Error al conectar con OpenAI:", error.message);
    res.status(500).json({ error: "Error al conectar con OpenAI" });
  }
});

app.post("/reset", (req, res) => {
  conversation = [
    {
      role: "system",
      content:
        "Eres Float, una IA futurista y elegante. Responde siempre de forma clara, estructurada y con un toque amigable y tecnológico.",
    },
  ];
  res.json({ message: "🔄 Conversación reiniciada" });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend corriendo en http://localhost:${PORT}`);
});
