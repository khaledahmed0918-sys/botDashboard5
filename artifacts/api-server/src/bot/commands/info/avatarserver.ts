import { commands } from "../../client.js";
import { createEmbed, infoEmbed } from "../../utils/embed.js";

commands.set("avatarserver", async (message) => {
  const guild = message.guild!;
  const guildId = guild.id;
  const url = guild.iconURL({ size: 1024, extension: "png" });
  if (!url) return message.reply({ embeds: [infoEmbed(guildId, "السيرفر ليس لديه صورة.")] });
  await message.reply({ embeds: [createEmbed(guildId, {
    title: `صورة ${guild.name}`,
    image: url,
    description: `[رابط مباشر](${url})`,
  })] });
});
