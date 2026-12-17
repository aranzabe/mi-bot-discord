# Bot de Discord con Node.js

Bot de Discord hecho con Node.js (`discord.js`) que responde a comandos en un servidor y puede contestar preguntas usando OpenCode (`!chat`).

## 1. Configurar Discord y obtener lo necesario

**Paso 0.** Creamos un servidor en **Discord**: *MiServidorBot*, por ejemplo.

**Paso 1.** En Discord, en **ajustes avanzados**, habilito el **modo desarrollador**; después click en API de Discord que me llevará al Dashboard de Discord que gestiona las aplicaciones que creo con ellos.

![Ajustes avanzados y modo desarrollador](Crear_un_servidor_Discord_e_invitar_al_Bot/image.png)

**Paso 2.** Hacemos click en **New Application**.

![Nueva aplicación](Crear_un_servidor_Discord_e_invitar_al_Bot/image_1.png)

**Paso 3.** En OAuth2 marcamos bot y abajo Administrator y copiamos la URL generada.
Esa URL la pegamos tal cual en un navegador y seguimos las instrucciones para añadir el bot a un servidor.

![Permisos OAuth2](Crear_un_servidor_Discord_e_invitar_al_Bot/image_2.png)

**Paso 4.** Habilita los INTENTS siguientes:

![Privileged Gateway Intents](Crear_un_servidor_Discord_e_invitar_al_Bot/image_3.png)

**Paso 5.** Generamos un token que necesitaremos en Node. Después de generarlo lo copiamos y lo pondremos en el .env de la aplicación Node.

![Token del bot](Crear_un_servidor_Discord_e_invitar_al_Bot/image_4.png)

**Paso 6.** En la URL seguimos los pasos para poner al bot como miembro del servidor, quedando al final algo como esto:

![Bot invitado al servidor](Crear_un_servidor_Discord_e_invitar_al_Bot/image_5.png)

## 2. Cómo funciona el bot

### 1. Instalar dependencias

```bash
npm install
```

Dependencias principales: `discord.js`, `dotenv`, `node-fetch`, `nodemon`.  
Para el comando `!chat` se usa el CLI de `opencode` instalado en el sistema (no requiere API key de OpenAI).

### 2. Configurar el entorno (`.env`)

Crea un archivo `.env` en la carpeta del proyecto con el token del bot y (opcional) el modelo de OpenCode:

```env
DISCORD_TOKEN=TU_TOKEN_AQUI
OPENCODE_MODEL=opencode/iceman-free
```

### 3. Código del bot

- `index.js`: crea el cliente de Discord, registra los eventos y enruta los comandos.
- `IA.js`: ejecuta `opencode run` para responder al comando `!chat`.
- `usuarios.js`, `jokes.js`, `games.js`: lógica de usuarios, chistes/memes y juegos.

Fragmento principal (`index.js`):

```js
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
});

client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;
    const content = message.content.trim().toLowerCase();

    if (content === "!hola") await message.reply("¡Larga vida y prosperidad! 🖖");
    else if (content === "!usuarios") await getUsuarios(message);
    else if (content === "!chiste") await getChiste(message);
    else if (content === "!meme") await getMemeApi(message);
    else if (content === "!sorteo") await sorteo(message);
    else if (content.startsWith("!adivina")) await adivina(message);
    else if (content === "!salir") {
        await message.reply("¡Adiós! 👋");
        client.destroy();
    } else if (content.startsWith("!chat")) {
        const userMessage = message.content.slice("!chat".length).trim();
        if (!userMessage) return message.reply("❌ Debes escribir un mensaje después de `!chat`.");
        await chatAI(message, userMessage);
    }
});

client.login(process.env.DISCORD_TOKEN);
```

### 4. Ejecutar el bot

```bash
npm run dev
```

(o `npm start` / `nodemon`)

Al conectarse, el bot muestra por consola los canales del servidor (nombre e ID), útil para configurar el canal donde enviar el mensaje de bienvenida:

```text
Lista de canales en el servidor:
Información - ID: 1338800303675281489
bienvenida-y-reglas - ID: 1338800303675281490
anuncios - ID: 1338800303675281491
recursos - ID: 1338800303675281492
Canales de texto - ID: 1338800303675281493
general - ID: 1338800303675281494
...
```

Con ese ID puedes enviar el mensaje de arranque a un canal concreto (o a varios) desde `index.js` usando `client.channels.cache.get(canalID)`.

### 5. Comandos y pruebas en Discord

- **`!hola`**: el bot responde con un saludo.
  ![Comando hola](Programación_del_Bot_en_Node/image.png)

- **`!usuarios`**: muestra los miembros/usuarios.
  ![Comando usuarios](Programación_del_Bot_en_Node/image_1.png)

- **`!meme`**: envía un meme (API `https://meme-api.com/gimme`).
  ![Comando meme](Programación_del_Bot_en_Node/image_2.png)

- **`!chiste`**: cuenta un chiste.
  ![Comando chiste](Programación_del_Bot_en_Node/image_3.png)

- **`!sorteo`**: sorteo por reacción (🎁) durante unos segundos.
  ![Comando sorteo](Programación_del_Bot_en_Node/image_4.png)

- **`!adivina [número]`**: juego de adivinar un número entre 1 y 100.
  ![Comando adivina](Programación_del_Bot_en_Node/image_5.png)

- **`!chat [mensaje]`**: pregunta a la IA (modelo de OpenCode configurado, por defecto `opencode/iceman-free`).
  ![Comando chat](Programación_del_Bot_en_Node/image_6.png)

- **`!salir`**: el bot se despide y se desconecta.

### 6. Tipos de mensajes de respuesta: `reply` y `send`

- **`message.reply()`**: responde directamente al mensaje del usuario, con referencia visual al mensaje original.
- **`message.channel.send()`**: envía un mensaje al canal sin referenciar un mensaje concreto.
