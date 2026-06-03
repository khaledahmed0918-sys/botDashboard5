import { commands } from "../../client.js";
import { getMember, fetchRepliedMessage, formatDate } from "../../utils/helpers.js";
import { createEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("user", async (message, args) => {
  const guildId = message.guild!.id;
  let target = message.mentions.members?.first();
  if (!target && args[0]) target = await getMember(message.guild!, args[0]);
  if (!target) {
    const replied = await fetchRepliedMessage(message);
    if (replied) target = await getMember(message.guild!, replied.author.id);
  }
  if (!target) target = message.member!;

  const user = target.user;
  const roles = target.roles.cache
    .filter(r => r.id !== message.guild!.id)
    .sort((a, b) => b.position - a.position)
    .map(r => `<@&${r.id}>`)
    .slice(0, 10)
    .join(", ") || "لا يوجد";

  await message.reply({ embeds: [createEmbed(guildId, {
    title: `معلومات ${user.username}`,
    thumbnail: user.displayAvatarURL({ size: 256 }),
    fields: [
      { name: "🆔 الآيدي", value: user.id, inline: true },
      { name: "📛 الاسم", value: user.username, inline: true },
      { name: "🏷️ النيك", value: target.nickname ?? "لا يوجد", inline: true },
      { name: "🤖 بوت", value: user.bot ? "نعم" : "لا", inline: true },
      { name: "📅 تاريخ الإنشاء", value: formatDate(user.createdAt), inline: true },
      { name: "📥 تاريخ الانضمام", value: target.joinedAt ? formatDate(target.joinedAt) : "غير معروف", inline: true },
      { name: `🎭 الرتب (${target.roles.cache.size - 1})`, value: roles, inline: false },
    ],
    timestamp: true,
  })] });
});
