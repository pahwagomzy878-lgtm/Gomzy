const express = require("express");
const { WebSocketServer } = require("ws");
const WebSocket = require("ws");

const app = express();
const PORT = process.env.PORT || 3000;

const wss = new WebSocketServer({ noServer: true });

wss.on("connection", (twilioSocket) => {
  console.log("✅ Twilio connected");

  const elevenSocket = new WebSocket(
    "wss://api.elevenlabs.io/v1/stream",
    {
      headers: {
        "Authorization": `Bearer ${process.env.ELEVENLABS_API_KEY}`,
      },
    }
  );

  elevenSocket.on("open", () => {
    console.log("✅ Connected to ElevenLabs");
  });

  twilioSocket.on("message", (msg) => {
    if (elevenSocket.readyState === WebSocket.OPEN) {
      elevenSocket.send(msg);
    }
  });

  elevenSocket.on("message", (msg) => {
    if (twilioSocket.readyState === WebSocket.OPEN) {
      twilioSocket.send(msg);
    }
  });

  twilioSocket.on("close", () => {
    console.log("❌ Twilio disconnected");
    elevenSocket.close();
  });
});

app.server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

app.server.on("upgrade", (req, socket, head) => {
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit("connection", ws, req);
  });
});
