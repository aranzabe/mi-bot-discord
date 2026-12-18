export const sorteo = async (message) => {
    try {
        const giveaway = await message.channel.send("🎉 ¡Reacciona con 🎁 para participar en el sorteo!");
        await giveaway.react("🎁");

        setTimeout(async () => {
            try {
                const fetched = await giveaway.fetch();
                const reaction = fetched.reactions.cache.get("🎁");
                if (!reaction) {
                    await message.channel.send("❌ No hubo reacciones en el sorteo.");
                    return;
                }

                const reaccionados = await reaction.users.fetch();
                const participantes = reaccionados.filter((user) => !user.bot).map((user) => user);

                if (participantes.length > 0) {
                    const ganador = participantes[Math.floor(Math.random() * participantes.length)];
                    await message.channel.send(`🎊 ¡Felicidades ${ganador}! Ganaste el sorteo.`);
                } else {
                    await message.channel.send("❌ No hubo suficientes participantes.");
                }
            } catch (err) {
                console.error("Error al obtener reacciones:", err);
                await message.channel.send("❌ Hubo un error al elegir el ganador.");
            }
        }, 5000);
    } catch (error) {
        console.error("Error al realizar el sorteo:", error);
        await message.reply("❌ No se pudo realizar el sorteo.");
    }
};


const numerosSecretos = new Map();

export const adivina = async (message) => {
    const userId = message.author.id;
    const intento = Number.parseInt(message.content.trim().split(/\s+/)[1], 10);

    if (Number.isNaN(intento) || intento < 1 || intento > 100) {
        await message.reply("❌ Uso: `!adivina 42` (número entre 1 y 100).");
        return;
    }

    if (!numerosSecretos.has(userId)) {
        numerosSecretos.set(userId, Math.floor(Math.random() * 100) + 1);
    }

    const numeroSecreto = numerosSecretos.get(userId);

    try {
        if (intento === numeroSecreto) {
            const msg = await message.reply("🎉 ¡Felicidades! Adivinaste el número. ¿Te ha gustado?");
            await msg.react("✅");
            await msg.react("❌");

            const filter = (reaction, user) =>
                (reaction.emoji.name === "✅" || reaction.emoji.name === "❌") && user.id === userId;

            try {
                const collected = await msg.awaitReactions({ filter, max: 1, time: 15000, errors: ["time"] });
                const reaction = collected.first();
                if (reaction?.emoji.name === "✅") {
                    await message.channel.send("🎊 ¡Me alegra que te haya gustado!");
                } else {
                    await message.channel.send("😢 ¡Intentaré mejorar para la próxima!");
                }
            } catch {
                await message.channel.send("⏳ No reaccionaste a tiempo.");
            }

            numerosSecretos.delete(userId);
        } else if (intento < numeroSecreto) {
            await message.reply("⬆️ Es un número mayor.");
        } else {
            await message.reply("⬇️ Es un número menor.");
        }
    } catch (error) {
        console.error("Error al jugar a adivinar el número:", error);
        await message.reply("❌ Error en el adivinar número.");
    }
};
