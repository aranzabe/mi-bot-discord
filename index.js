import "dotenv/config";
import { Client, Events, GatewayIntentBits } from "discord.js";
import { getUsuarios } from "./usuarios.js";
import { getChiste, getMemeApi } from "./jokes.js";
import { sorteo, adivina } from "./games.js";
import { chatAI } from "./IA.js";

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMembers,
    ],
});

client.once(Events.ClientReady, (readyClient) => {
    console.log(`👥 Bot conectado como ${readyClient.user.tag}`);
    
    console.log("Lista de canales en el servidor:");
    client.guilds.cache.forEach(guild => {
        guild.channels.cache.forEach(channel => {
            console.log(`${channel.name} - ID: ${channel.id}`);
        });
    });

    //a) Para enviar el mensaje a un canal.
    //ID del canal donde quieres enviar el mensaje
    const canalID = "1338800303675281494"; //Reemplaza con el ID del canal que tenemos en el servidor de Discord.
    //const canalID = "1583131937852231833"; //Reemplaza con el ID del canal que tenemos en el servidor de Discord.
    
    
    //Buscar el canal y enviar el mensaje.
    const canal = readyClient.channels.cache.get(canalID);
    if (canal?.isTextBased()) {
        canal.send(
            "✅ ¡El bot se ha conectado y está listo para funcionar!\n\n" +
            "📜 ¡Recuerda que puedes usar los siguientes comandos!\n" +
            "- !hola\n- !usuarios\n- !chiste\n- !meme\n- !sorteo\n- !adivina [num]\n- !chat [mensaje]\n- !help\n- !salir"
        ).catch((err) => console.error("No se pudo enviar el mensaje de inicio:", err));
    } else {
        console.log("❌ No se encontró el canal.");
    }

    //b) Para enviar el mensaje a varios canales.
    // const canalesIDs = ["1338800303675281494", "1338800303675281496"]; //Reemplaza con tus IDs

    // canalesIDs.forEach(id => {
    //     const canal = client.channels.cache.get(id);
    //     if (canal) {
    //         canal.send("✅ ¡El bot se ha conectado y está listo para funcionar!\n \n");
    //         canal.send("📜 ¡Recuerda que puedes usar los siguientes comandos! \n");
    //         canal.send("- !hola \n - !usuarios \n - !chiste \n - !meme \n - !sorteo \n - !adivina [num] \n - !salir");
    //     } else {
    //         console.log(`❌ No se encontró el canal con ID: ${id}`);
    //     }

    // });
});


client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;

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
            await message.reply(
                "📜 Comandos disponibles:\n" +
                "- !hola\n" +
                "- !usuarios\n" +
                "- !chiste\n" +
                "- !meme\n" +
                "- !sorteo\n" +
                "- !adivina [num]\n" +
                "- !chat [mensaje]\n" +
                "- !help\n" +
                "- !salir"
            );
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
    }
});



client.login(process.env.DISCORD_TOKEN);
