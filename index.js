import "dotenv/config";
import { Client, Events, GatewayIntentBits } from "discord.js";
import { getUsuarios } from "./usuarios.js";
import { getChiste, getMemeApi } from "./jokes.js";
import { sorteo, adivina } from "./games.js";
import { chatAI } from "./IA.js";

const token = process.env.DISCORD_TOKEN;
const canalInicioId = process.env.CANAL_ID?.trim();

if (!token) {
    console.error("❌ Falta DISCORD_TOKEN en el archivo .env");
    process.exit(1);
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMembers,
    ],
});

const ayuda = [
    "📜 Comandos disponibles:",
    "- !hola",
    "- !usuarios",
    "- !chiste",
    "- !meme",
    "- !sorteo",
    "- !adivina [num]",
    "- !chat [mensaje]",
    "- !help",
    "- !salir",
].join("\n");

client.once(Events.ClientReady, async (readyClient) => {
    console.log(`👥 Bot conectado como ${readyClient.user.tag}`);

    if (!canalInicioId) return;

    const canal = readyClient.channels.cache.get(canalInicioId);
    if (!canal?.isTextBased()) {
        console.warn(`⚠️ No se encontró un canal de texto con CANAL_ID=${canalInicioId}`);
        return;
    }

    try {
        await canal.send(`✅ ¡El bot se ha conectado y está listo para funcionar!\n\n${ayuda}`);
    } catch (error) {
        console.error("No se pudo enviar el mensaje de inicio:", error.message);
    }
});


client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot || !message.guild) return;

    console.log(`📩 Mensaje recibido de ${message.author.tag}: ${message.content}`);
    const content = message.content.trim().toLowerCase();

    try {
        if (content === "!hola") {
            await message.reply("¡Larga vida y prosperidad! 🖖");
        } else if (content === "!usuarios") {
            await getUsuarios(message);
        } else if (content === "!chiste") {
            await getChiste(message);
        } else if (content === "!meme") {
            await getMemeApi(message);
        } else if (content === "!sorteo") {
            await sorteo(message);
        } else if (content.startsWith("!adivina")) {
            await adivina(message);
        } else if (content === "!help") {
            await message.reply(ayuda);
        } else if (content === "!ping") {
            await message.reply(`🏓 Pong! ${Date.now() - message.createdTimestamp}ms`);
        } else if (content === "!salir") {
            await message.reply("¡Adiós! 👋");
            client.destroy();
        } else if (content.startsWith("!chat")) {
            const userMessage = message.content.slice("!chat".length).trim();
            if (!userMessage) {
                await message.reply("❌ Debes escribir un mensaje después de `!chat`.");
                return;
            }
            await chatAI(message, userMessage);
        }
    } catch (error) {
        console.error("Error al procesar el mensaje:", error);
        await message.reply("❌ Ha ocurrido un error al ejecutar el comando.").catch(() => {});
    }
});

client.login(token);
