import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { createEmbed } from "../../utils/embed.js";

commands.set("dsrole", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const autoRoles = gd.autoRoles ?? [];
  const list = autoRoles.length
    ? autoRoles.map(id => `<@&${id}>`).join(", ")
    : "لا توجد رتب انضمام تلقائي.";
  await message.reply({ embeds: [createEmbed(guildId, { title: "رتب الانضمام التلقائي", description: list })] });
});
