const fetchFn = globalThis.fetch;

export const getChiste = async (message) => {
    try {
        const respuestas = [
            "Hay 3 tipos de personas: las que saben contar y las que no.",
            "Mamá, en la escuela me llaman mutante. No hijo, te dicen que eres mutonto.",
            "Dos cabras comiéndose una cinta de vídeo en un vertedero. Una le dice a la otra: ¡Me gustó más el libro!",
            "Un amigo le dice a otro: puedo ver el futuro. ¿Desde cuándo? Desde el jueves que viene.",
            "¿Es el club de los tiquismiquis? Asociación, asociación.",
            "Una impresora le dice a otra: ¿eso es tuyo o es una impresión mía?",
            "Cuando Chuck Norris se mira en el espejo, no hay reflejo. Solo puede haber uno.",
            "Chuck Norris conoce el último dígito del número Pi.",
            "Chuck Norris puede cerrar una puerta giratoria."
        ];

        const respuesta = respuestas[Math.floor(Math.random() * respuestas.length)];
        await message.reply(`🫢 ${respuesta}`);
    } catch (error) {
        console.error("Error al enviar el chiste:", error);
        await message.reply("❌ No pude obtener un chiste.");
    }
};

export const getMemeApi = async (message) => {
    if (!fetchFn) {
        await message.reply("❌ Este entorno no tiene `fetch` disponible.");
        return;
    }

    try {
        const response = await fetchFn("https://meme-api.com/gimme");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!data?.url) throw new Error("Respuesta inválida");
        await message.reply(data.url);
    } catch (error) {
        console.error("Error al obtener el meme:", error);
        await message.reply("❌ No pude obtener el meme.");
    }
};