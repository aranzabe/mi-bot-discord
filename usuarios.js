export const getUsuarios = async (message) => {
    try {
        const guild = message.guild;
        if (!guild) {
            await message.reply("❌ Este comando solo funciona dentro de un servidor.");
            return;
        }

        const members = await guild.members.fetch();
        const users = members.map((member) => ({
            id: member.user.id,
            username: member.user.username,
            bot: member.user.bot,
        }));

        const json = JSON.stringify(users, null, 2);
        const body = json.length > 1900 ? `${json.slice(0, 1900)}\n...` : json;
        await message.reply(`\`\`\`json\n${body}\n\`\`\``);
    } catch (error) {
        console.error("Error al obtener los usuarios:", error);
        await message.reply("❌ No pude obtener la lista de usuarios.");
    }
};
