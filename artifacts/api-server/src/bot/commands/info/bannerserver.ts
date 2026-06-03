import { commands } from "../../client.js";
import { createEmbed, infoEmbed } from "../../utils/embed.js";

commands.set("bannerserver", async (message) => {
  const guild = message.guild!;
  const guildId = guild.id;
  const url = guild.bannerURL({ size: 1024 });
  if (!url) return message.reply({ embeds: [infoEmbed(guildId, "السيرفر ليس لديه بانر.")] });
  await message.reply({ embeds: [createEmbed(guildId, {
    title: `بانر ${guild.name}`,
    image: url,
    description: `[رابط مباشر](${url})`,
  })] });
});
