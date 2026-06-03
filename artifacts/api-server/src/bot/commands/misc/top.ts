import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { createEmbed, infoEmbed } from "../../utils/embed.js";

commands.set("top", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const msgCounts = gd.messageCounts ?? {};

  if (!Object.keys(msgCounts).length) {
    return message.reply({ embeds: [infoEmbed(guildId, "لا توجد بيانات نشاط بعد.\nسيبدأ التتبع تلقائياً من الآن.")] });
  }

  const sorted = Object.entries(msgCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const lines = sorted.map(([id, count], i) => `**${i + 1}.** <@${id}> — ${count.toLocaleString("ar-SA")} رسالة`).join("\n");

  await message.reply({ embeds: [createEmbed(guildId, {
    title: "📊 ليدربورد الأكثر نشاطاً",
    description: lines,
  })] });
});
