import readline from "node:readline/promises";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { createChat, format } from "./src/chat.js";

async function runTerminal() {
  const chat = createChat();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log("Pi Intelligence — พิมพ์คำถามได้เลย (exit เพื่อออก, reset เพื่อล้างบทสนทนา)\n");

  while (true) {
    const line = (await rl.question("> ")).trim();
    if (!line) continue;
    if (line === "exit") break;
    if (line === "reset") {
      chat.reset();
      console.log("ล้างบทสนทนาแล้ว\n");
      continue;
    }
    console.log(`\n${format(await chat.send(line))}\n`);
  }
  rl.close();
}

function runServer(port = Number(process.env.PORT) || 3000) {
  const sessions = new Map();

  const readBody = (req) =>
    new Promise((resolve, reject) => {
      let raw = "";
      req.on("data", (chunk) => {
        raw += chunk;
        if (raw.length > 10_000) reject(new Error("Payload too large"));
      });
      req.on("end", () => resolve(raw));
      req.on("error", reject);
    });

  const sendJson = (res, status, body) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
  };

  createServer(async (req, res) => {
    if (req.method !== "POST" || req.url !== "/chat") {
      return sendJson(res, 404, { error: "POST /chat with { message, sessionId? }" });
    }
    try {
      const { message, sessionId = randomUUID() } = JSON.parse(await readBody(req));
      if (typeof message !== "string" || !message.trim()) {
        return sendJson(res, 400, { error: "message is required" });
      }
      if (!sessions.has(sessionId)) sessions.set(sessionId, createChat());
      const result = await sessions.get(sessionId).send(message.trim());
      sendJson(res, 200, { sessionId, ...result });
    } catch {
      sendJson(res, 400, { error: "Invalid request" });
    }
  }).listen(port, () => console.log(`Pi Intelligence API on http://localhost:${port}/chat`));
}

if (process.argv.includes("--serve")) runServer();
else await runTerminal();
