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

### 2.1. Instalar dependencias

```bash
npm install
```

Dependencias principales: `discord.js` y `dotenv`. `nodemon` está como dependencia de desarrollo para recarga en modo desarrollo.

### 2.2. Configurar el entorno (`.env`)

Copia `.env.example` a `.env` y rellena los valores:

```env
DISCORD_TOKEN=TU_TOKEN_AQUI
OPENCODE_MODEL=opencode/iceman-free
CANAL_ID=ID_DEL_CANAL_OPCIONAL
```

- `DISCORD_TOKEN`: token del bot (obligatorio).
- `OPENCODE_MODEL`: modelo usado por `!chat` (opcional; por defecto `opencode/iceman-free`).
- `CANAL_ID`: canal donde enviar el mensaje de arranque (opcional). Si no se indica, el bot solo registra la conexión en consola.

### 2.3. Estructura del código

- `index.js`: crea el cliente de Discord, registra los eventos y enruta los comandos.
- `IA.js`: ejecuta `opencode run` para responder al comando `!chat`.
- `usuarios.js`, `jokes.js`, `games.js`: lógica de usuarios, chistes/memes y juegos.
- `.env.example`: plantilla de configuración (sin secretos).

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
    else if (content === "!help") { /* muestra la lista de comandos */ }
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

### 2.4. Cómo es el diálogo con el bot

El bot no mantiene una conversación libre: **reacciona a comandos** que empiezan por `!` dentro de un canal donde tenga permisos.

1. **Escucha de mensajes**: al recibir un mensaje (`MessageCreate`), el bot lo ignora si quien escribe es otro bot.
2. **Normalización del comando**: toma el texto con `trim()` y lo compara en minúsculas (`toLowerCase()`), por lo que `!Hola`, `!HOLA` o `!hola` funcionan igual.
3. **Enrutado**: si el mensaje coincide con un comando conocido, ejecuta la acción correspondiente; si no coincide, simplemente no responde.
4. **Forma de responder**:
   - `message.reply(...)`: responde mencionando/referenciando el mensaje original del usuario (se ve como una respuesta en Discord).
   - `message.channel.send(...)`: envía un mensaje al canal sin referenciar uno concreto (por ejemplo, el aviso de arranque o el resultado del sorteo).
5. **Comandos con argumento**:
   - `!adivina 42`: el número se lee del propio mensaje.
   - `!chat ¿qué es Node.js?`: todo lo que va después de `!chat` se extrae como prompt y se envía a la IA.
6. **Mensaje de arranque**: cuando el bot se conecta (`ClientReady`), puede enviar un mensaje de "bot listo" al canal configurado en `.env` (`CANAL_ID`). Si no se configura, no envía nada.

Ejemplo de diálogo típico:

```text
Usuario: !hola
Bot:     (respuesta) ¡Larga vida y prosperidad! 🖖

Usuario: !chat Explícame qué es una promesa en JS en 2 líneas
Bot:     (respuesta) <texto generado por la IA>

Usuario: !adivina 50
Bot:     (respuesta) ⬆️ Es un número mayor.
```

### 2.5. Módulo de IA (`IA.js`) y `!chat`

`!chat` delega la generación al CLI de OpenCode instalado en el sistema (no usa API de OpenAI directamente).

**Flujo:** `index.js` extrae el texto → `chatAI` muestra "typing" → ejecuta `opencode run --format json -m <modelo> "<prompt>"` → recoge eventos `text` y responde (máx. 2000 chars, timeout 60 s).

Requisitos: `opencode` en el `PATH`, autenticado y con acceso al modelo (`OPENCODE_MODEL`).

```bash
opencode --version
opencode run -m opencode/iceman-free "Di hola en una frase"
```

### 2.6. Ejecutar el bot

```bash
npm run dev
```

(o `npm start` / `node index.js`)

Si configuras `CANAL_ID` en `.env`, al conectarse el bot enviará ahí el mensaje de bienvenida con la lista de comandos. El ID de canal se obtiene en Discord (modo desarrollador → clic derecho sobre el canal → "Copiar ID").

### 2.7. Comandos y pruebas en Discord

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

- **`!help`**: muestra la lista de comandos disponibles.

- **`!ping`**: comprueba latencia/respuesta del bot.

- **`!salir`**: el bot se despide y se desconecta.

### 2.8. Tipos de mensajes de respuesta: `reply` y `send`

- **`message.reply()`**: responde directamente al mensaje del usuario, con referencia visual al mensaje original.
- **`message.channel.send()`**: envía un mensaje al canal sin referenciar un mensaje concreto.
