import { commands } from "../../client.js";
import { getGuildModLog } from "../../data.js";
import { getMember, fetchRepliedMessage } from "../../utils/helpers.js";
import { createEmbed } from "../../utils/embed.js";

commands.set("warn-list", async (message, args) => {
  const guildId = message.guild!.id;
  let target = message.mentions.members?.first();
  if (!target) {
    const replied = await fetchRepliedMessage(message);
    if (replied) target = await getMember(message.guild!, replied.author.id);
  }
  if (!target && args[0]) target = await getMember(message.guild!, args[0]);
  if (!target) target = message.member!;

  const modLog = getGuildModLog(guildId);
  const warns = modLog.warnings.filter(w => w.userId === target!.id);

  if (!warns.length) {
    return message.reply({ embeds: [createEmbed(guildId, { title: `تحذيرات ${target.user.username}`, description: "لا توجد تحذيرات." })] });
  }

  const lines = warns.map((w, i) => `**${i + 1}.** \`${w.id}\` — ${w.reason}\n   └ بواسطة: ${w.moderatorName} | ${new Date(w.timestamp).toLocaleDateString("ar-SA")}`).join("\n\n");

  await message.reply({ embeds: [createEmbed(guildId, {
    title: `تحذيرات ${target.user.username} (${warns.length})`,
    description: lines.slice(0, 4000),
    thumbnail: target.user.displayAvatarURL({ size: 128 }),
  })] });
});
