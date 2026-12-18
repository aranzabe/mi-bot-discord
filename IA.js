import { spawn } from "node:child_process";

const runOpencode = (prompt) =>
  new Promise((resolve, reject) => {
    const model = process.env.OPENCODE_MODEL || "opencode/iceman-free";
    const proc = spawn("opencode", ["run", "--format", "json", "-m", model, prompt], {
      cwd: process.cwd(),
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      proc.kill("SIGTERM");
      reject(new Error("opencode timeout"));
    }, 60000);

    proc.stdout.on("data", (d) => {
      out += d.toString();
    });
    proc.stderr.on("data", (d) => {
      err += d.toString();
    });
    proc.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(err || out || `opencode exited with code ${code}`));
        return;
      }
      const text = out
        .trim()
        .split("\n")
        .map((line) => {
          try {
            return JSON.parse(line);
          } catch {
            return null;
          }
        })
        .filter((e) => e?.type === "text")
        .map((e) => e.part?.text ?? "")
        .join("")
        .trim();
      resolve(text);
    });
  });

export const chatAI = async (message, userMessage) => {
  try {
    await message.channel.sendTyping().catch(() => {});
    const text = await runOpencode(userMessage);
    const reply = (text || "❌ No recibí respuesta del modelo.").slice(0, 1900);
    await message.reply(reply);
  } catch (error) {
    console.error("Error con opencode:", error);
    const msg = error?.message ?? "";
    const reason =
      msg === "opencode timeout"
        ? " (timeout)"
        : msg.includes("ENOENT")
          ? " (OpenCode no está instalado en el sistema)"
          : "";
    await message.reply(`❌ Hubo un problema al obtener la respuesta${reason}.`);
  }
};
