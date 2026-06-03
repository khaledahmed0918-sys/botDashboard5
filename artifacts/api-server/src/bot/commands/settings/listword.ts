import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { createEmbed } from "../../utils/embed.js";

commands.set("listword", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const words = gd.bannedWords ?? [];
  await message.reply({ embeds: [createEmbed(guildId, {
    title: `الكلمات المحظورة (${words.length})`,
    description: words.length ? words.map((w, i) => `**${i + 1}.** ${w}`).join("\n") : "لا توجد كلمات محظورة.",
  })] });
});
