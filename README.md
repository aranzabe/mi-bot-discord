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

Dependencias principales del proyecto: `discord.js`, `dotenv`, `node-fetch`, `nodemon`.

### 2.2. Configurar el entorno (`.env`)

Crea un archivo `.env` en la carpeta del proyecto con el token del bot y (opcional) el modelo de OpenCode:

```env
DISCORD_TOKEN=TU_TOKEN_AQUI
OPENCODE_MODEL=opencode/iceman-free
```

- `DISCORD_TOKEN`: token del bot generado en el Discord Developer Portal (obligatorio).
- `OPENCODE_MODEL`: modelo que usará OpenCode en `!chat` (opcional; por defecto `opencode/iceman-free`).

### 2.3. Estructura del código

- `index.js`: crea el cliente de Discord, registra los eventos y enruta los comandos.
- `IA.js`: módulo de IA; ejecuta `opencode run` para responder al comando `!chat`.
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
6. **Mensaje de arranque**: cuando el bot se conecta (`ClientReady`), muestra por consola la lista de canales (nombre e ID) y puede enviar un mensaje de "bot listo" al canal configurado en `index.js` (`canalID`).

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

El comando `!chat` permite preguntar a una IA desde Discord. La implementación está en `IA.js` y **no usa la API de OpenAI directamente**: delega la generación de texto al CLI de OpenCode instalado en el sistema.

**Flujo interno:**
1. `index.js` detecta `!chat`, extrae el mensaje del usuario (`message.content.slice("!chat".length).trim()`) y llama a `chatAI(message, userMessage)`.
2. `chatAI` muestra el indicador "escribiendo..." (`message.channel.sendTyping()`).
3. Se lanza un proceso hijo con `spawn`:
   ```bash
   opencode run --format json -m <modelo> "<prompt>"
   ```
4. El módulo recoge la salida JSON por líneas, se queda con los eventos de tipo `text` y concatena el texto (`part.text`).
5. La respuesta se recorta a 2000 caracteres (límite de Discord) y se envía con `message.reply(...)`.
6. Si hay error o timeout (60 s), el bot responde con un mensaje de error.

**Qué hace falta para que funcione:**
- **Node.js** y las dependencias del proyecto (`npm install`).
- **OpenCode CLI instalado** en el sistema y disponible en el `PATH` (el comando `opencode` debe poder ejecutarse desde la terminal).
- **OpenCode configurado/autenticado** en esa máquina, con acceso al modelo indicado.
- El modelo configurado en `OPENCODE_MODEL` (o el predeterminado `opencode/iceman-free`) debe estar disponible.

Comprobación rápida en terminal:

```bash
opencode --version
opencode run -m opencode/iceman-free "Di hola en una frase"
```

Si esos comandos funcionan en tu terminal, el bot también podrá usar `!chat`.

> Nota: este módulo no necesita `OPENAI_API_KEY`; usa la configuración local de OpenCode.

### 2.6. Ejecutar el bot

```bash
npm run dev
```

(o `npm start` / `node index.js`)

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

- **`!salir`**: el bot se despide y se desconecta.

### 2.8. Tipos de mensajes de respuesta: `reply` y `send`

- **`message.reply()`**: responde directamente al mensaje del usuario, con referencia visual al mensaje original.
- **`message.channel.send()`**: envía un mensaje al canal sin referenciar un mensaje concreto.
