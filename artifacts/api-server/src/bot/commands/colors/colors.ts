import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { createEmbed, infoEmbed } from "../../utils/embed.js";

commands.set("colors", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const colors = gd.colors ?? [];
  if (!colors.length) return message.channel.send({ embeds: [infoEmbed(guildId, "لا توجد ألوان محددة.")] });
  await message.channel.send({ embeds: [createEmbed(guildId, {
    title: `الألوان المتاحة (${colors.length})`,
    description: colors.map((c, i) => `**${i + 1}.** ${c.name}`).join("\n"),
    image: gd.colorImage ?? undefined,
  })] });
});
