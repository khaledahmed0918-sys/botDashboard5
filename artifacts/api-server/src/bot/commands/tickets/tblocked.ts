import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { infoEmbed } from "../../utils/embed.js";

commands.set("tblocked", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const blocked = gd.ticketSettings?.blockedUsers ?? [];
  const list = blocked.map(id => `<@${id}>`).join(", ") || "لا يوجد";
  await message.channel.send({ embeds: [infoEmbed(guildId, `المحظورون من التذاكر:\n${list}`)] });
});
