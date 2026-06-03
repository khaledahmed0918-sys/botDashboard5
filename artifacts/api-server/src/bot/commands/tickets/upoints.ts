import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { infoEmbed } from "../../utils/embed.js";

commands.set("upoints", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const points = gd.ticketSettings?.claimPoints?.[message.author.id] ?? 0;
  await message.reply({ embeds: [infoEmbed(guildId, `نقاطك من التذاكر: **${points}** نقطة.`)] });
});
