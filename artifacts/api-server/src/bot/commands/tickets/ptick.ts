import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { createEmbed } from "../../utils/embed.js";

commands.set("ptick", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const points = gd.ticketSettings?.claimPoints ?? {};
  const sorted = Object.entries(points).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const lines = sorted.map(([id, p], i) => `**${i + 1}.** <@${id}> — ${p} نقطة`).join("\n") || "لا توجد نقاط";
  await message.channel.send({ embeds: [createEmbed(guildId, { title: "🏆 ترتيب نقاط التذاكر", description: lines })] });
});
