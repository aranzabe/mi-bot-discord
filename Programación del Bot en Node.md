# Programación del Bot en Node

### **1️⃣ Instala Node.js y las dependencias**

```
npm init -y
npm install discord.js nodemon
```

### **2️⃣  Crea un archivo `.env`** para guardar el token del bot

Crea un archivo `.env` en la carpeta de tu bot y ponemos el token generado antes:

```jsx
DISCORD_TOKEN=TU_TOKEN_AQUI
```

### **3️⃣**  Código del bot (`index.js`)

```jsx
import "dotenv/config";
import { Client, GatewayIntentBits } from "discord.js";
import { getUsuarios } from "./usuarios.js"; 
import { getChiste, getMemeApi } from "./jokes.js";
import { sorteo, adivina } from "./games.js";        

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds, //Permite que el bot interactúe en servidores
        GatewayIntentBits.GuildMessages, //Permite leer mensajes en los canales
        GatewayIntentBits.MessageContent, //Permite leer el contenido de los mensajes
        GatewayIntentBits.GuildMessageReactions, //Permiso para manejar reacciones
        GatewayIntentBits.GuildMembers, //Permite ver la lista de miembros
    ],
});

client.once("ready", () => {
    console.log(`👥 Bot conectado como ${client.user.tag}`);
    
    console.log("Lista de canales en el servidor:");
    client.guilds.cache.forEach(guild => {
        guild.channels.cache.forEach(channel => {
            console.log(`${channel.name} - ID: ${channel.id}`);
        });
    });

    //a) Para enviar el mensaje a un canal.
    //ID del canal donde quieres enviar el mensaje
    const canalID = "1338800303675281494"; //Reemplaza con el ID del canal que tenemos en el servidor de Discord.

    //Buscar el canal y enviar el mensaje.
    const canal = client.channels.cache.get(canalID);
    if (canal) {
        canal.send("✅ ¡El bot se ha conectado y está listo para funcionar! ");
        canal.send("📜 ¡Recuerda que puedes usar los siguientes comandos! \n");
        canal.send("- !hola \n - !usuarios \n - !chiste \n - !meme \n - !sorteo \n - !adivina [num]");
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
    //         canal.send("- !hola \n - !usuarios \n - !chiste \n - !meme \n - !sorteo \n - !adivina [num]");
    //     } else {
    //         console.log(`❌ No se encontró el canal con ID: ${id}`);
    //     }

    // });
});

client.on("messageCreate", async (message) => {
    if (message.author.bot) return; //Ignorar otros bots
    
    //if (message.channel.id !== canalPermitidoID) return; //Si quisieramos que el mensaje se recibiera de un determinado canal. En caso contrario lo recibirá de cualquier canal.
    
    console.log(`📩 Mensaje recibido de ${message.author.tag}: ${message.content}`);
    if (message.content.toLowerCase() === "!hola") {
        message.reply("¡Larga vida y prosperidad! 🖖");
    }

    if (message.content.toLowerCase() === "!usuarios") {
        getUsuarios(message);
    }

    if (message.content.toLowerCase() === "!chiste") {
        getChiste(message);
    }

    if (message.content.toLowerCase() === "!meme") {
        getMemeApi(message);
    }

    if (message.content.toLowerCase() === "!sorteo") {
        sorteo(message);
    }

    if (message.content.startsWith("!adivina")) {
        adivina(message);
    }

    if (message.content.toLowerCase() === "!salir") {
        message.reply("¡Adiós! 👋");
        client.destroy();
    }
});

client.login(process.env.DISCORD_TOKEN);
```

### 4️⃣ **Ejecuta el bot**

```
nodemon
```

Una vez conectado, podemos obtener el ID de los canales del servidor con este código:

```jsx
client.once("ready", () => {
    console.log(`👥 Bot conectado como ${client.user.tag}`);
    
    console.log("Lista de canales en el servidor:");
    client.guilds.cache.forEach(guild => {
        guild.channels.cache.forEach(channel => {
            console.log(`${channel.name} - ID: ${channel.id}`);
        });
    });
```

Dará una información por consola en Node del tipo:

```jsx
Lista de canales en el servidor:
Información - ID: 1338800303675281489
bienvenida-y-reglas - ID: 1338800303675281490
anuncios - ID: 1338800303675281491
recursos - ID: 1338800303675281492
Canales de texto - ID: 1338800303675281493
general - ID: 1338800303675281494
planes-de-quedadas - ID: 1338800303675281495
no-relacionado - ID: 1338800303675281496
Canales de voz - ID: 1338800303675281497
Lounge - ID: 1338800303675281498
Sala de reuniones 1 - ID: 1338800303813824552
Sala de reuniones 2 - ID: 1338800303813824553
```

Esos ID’s serán útiles para determinar qué canal quiero usar para enviar un mensaje de bienvenida:

Por un canall específico:

```jsx
//a) Para enviar el mensaje a un canal.
    //ID del canal donde quieres enviar el mensaje
    const canalID = "1338800303675281494"; //Reemplaza con el ID del canal que tenemos en el servidor de Discord.

    //Buscar el canal y enviar el mensaje.
    const canal = client.channels.cache.get(canalID);
    if (canal) {
        canal.send("✅ ¡El bot se ha conectado y está listo para funcionar! ");
        canal.send("📜 ¡Recuerda que puedes usar los siguientes comandos! \n");
        canal.send("- !hola \n - !usuarios \n - !chiste \n - !meme \n - !sorteo \n - !adivina [num]");
    } else {
        console.log("❌ No se encontró el canal.");
    }
```

Por varios canales:

```jsx
//b) Para enviar el mensaje a varios canales.
    const canalesIDs = ["1338800303675281494", "1338800303675281496"]; //Reemplaza con tus IDs

    canalesIDs.forEach(id => {
        const canal = client.channels.cache.get(id);
        if (canal) {
            canal.send("✅ ¡El bot se ha conectado y está listo para funcionar!\n \n");
            canal.send("📜 ¡Recuerda que puedes usar los siguientes comandos! \n");
            canal.send("- !hola \n - !usuarios \n - !chiste \n - !meme \n - !sorteo \n - !adivina [num]");
        } else {
            console.log(`❌ No se encontró el canal con ID: ${id}`);
        }

    });
```

### **5️⃣ Prueba el bot en Discord**

- Entra a tu servidor y escribe **"!hola"**.
    - El bot responderá con **"¡Hola! 🤖 ¿Cómo estás?"**
        
    ![image.png](Programación_del_Bot_en_Node/image.png)
        
- Escribe **“!usuarios”**.
    - El bot responderá con:
        
        ```jsx
        [
          {
            "id": "1338812003661254756",
            "username": "MiBot",
            "discriminator": "0702",
            "bot": true
          },
          {
            "id": "763010931588071425",
            "username": "faranzabe",
            "discriminator": "0",
            "bot": false
          }
        ]
        ```
        
        ![image.png](Programación_del_Bot_en_Node/image_1.png)
        
- Escribe **“!meme”**.
    - El bot responderá con un meme de la dirección [https://meme-api.com/gimme](https://meme-api.com/gimme):
        
        ![image.png](Programación_del_Bot_en_Node/image_2.png)
        
- Escribe **“!chiste”**.
    - El bot responderá con:
        
        ![image.png](Programación_del_Bot_en_Node/image_3.png)
        
- Escribe **“!sorteo” y reacciona al regalo (en 5 segundos) para participar en un sorteo.**
    - El bot responderá con:
        
        ![image.png](Programación_del_Bot_en_Node/image_4.png)
        
- Escribe **“!adivina [número]” y juega al típico juego de adivinar un número entre 1 y 100.**
    - El bot responderá con:
        
        ![image.png](Programación_del_Bot_en_Node/image_5.png)
        
        Al final del juego me preguntará (durante 5 segundos) mi opinión del mismo.

- Escribe **“!chat "consulta"” y la IA libre Iceman-free te responderá.**
    - El bot responderá con:
        
        ![image.png](Programación_del_Bot_en_Node/image_6.png)
        
        
        

### 6️⃣ Tipos de mensajes de respuesta: send y reply.

📢  **`message.reply()`**

- Responde directamente al mensaje del usuario.

- Muestra una referencia visual al mensaje original.

- Solo menciona al usuario si las configuraciones del servidor lo permiten.

🔉 **`message.channel.send()`**

- Envía un mensaje al canal sin responder a un mensaje específico.

- No muestra referencia al mensaje original.

- Se usa cuando no necesitas responder a un usuario en particular.