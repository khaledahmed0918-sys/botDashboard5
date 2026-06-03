import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { infoEmbed } from "../../utils/embed.js";

commands.set("ownerlist", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const owners = gd.owners ?? [];
  const list = [message.guild!.ownerId, ...owners].map(id => `<@${id}>`).join("\n") || "لا يوجد";
  await message.channel.send({ embeds: [infoEmbed(guildId, `المالكون:\n${list}`)] });
});
