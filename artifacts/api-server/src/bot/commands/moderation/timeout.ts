import { PermissionFlagsBits, Colors } from "discord.js";
import { commands } from "../../client.js";
import { getGuildModLog, saveGuildModLog, addModEntry } from "../../data.js";
import { getMember, canModerate, parseDuration, formatDuration, generateId, fetchRepliedMessage } from "../../utils/helpers.js";
import { successEmbed, errorEmbed, createEmbed } from "../../utils/embed.js";
import { logToChannel } from "../../utils/logChannel.js";

commands.set("timeout", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ModerateMembers)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  let target = message.mentions.members?.first();
  if (!target) {
    const replied = await fetchRepliedMessage(message);
    if (replied) target = await getMember(message.guild!, replied.author.id);
  }
  if (!target && args[0]) target = await getMember(message.guild!, args[0]);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });

  if (!canModerate(message.member!, target)) {
    return message.reply({ embeds: [errorEmbed(guildId, "لا تستطيع تنفيذ هذا الإجراء.")] });
  }

  const argStart = message.mentions.members?.first() ? 1 : args[0] ? 1 : 0;
  const durationStr = args[argStart];
  if (!durationStr) return message.reply({ embeds: [errorEmbed(guildId, "حدد المدة (مثال: 10m، 1h، 1d).")] });

  const durationMs = parseDuration(durationStr);
  if (!durationMs) return message.reply({ embeds: [errorEmbed(guildId, "مدة غير صالحة.")] });

  const reason = args.slice(argStart + 1).join(" ") || "لم يتم تحديد سبب";
  const attachments = [...message.attachments.values()].map(a => a.url);

  try {
    await target.timeout(durationMs, reason);
    const modLog = getGuildModLog(guildId);
    const id = generateId();
    modLog.timeouts.push({ id, userId: target.id, username: target.user.username, moderatorId: message.author.id, moderatorName: message.author.username, duration: formatDuration(durationMs), reason, timestamp: new Date().toISOString(), guildId, attachments });
    saveGuildModLog(guildId, modLog);
    addModEntry(target.id, { id, type: "timeout", guildId, moderatorId: message.author.id, moderatorName: message.author.username, reason, timestamp: new Date().toISOString(), duration: formatDuration(durationMs), attachments });

    logToChannel(guildId, "time-out", createEmbed(guildId, {
      title: "⏱️ تايم اوت عضو",
      fields: [
        { name: "العضو", value: `${target.user.tag} (${target.id})`, inline: true },
        { name: "المشرف", value: `${message.author.tag}`, inline: true },
        { name: "المدة", value: formatDuration(durationMs), inline: true },
        { name: "السبب", value: reason, inline: false },
      ],
      thumbnail: target.user.displayAvatarURL({ size: 64 }),
      color: Colors.Yellow,
      timestamp: true,
    })).catch(() => null);

    await message.reply({ embeds: [successEmbed(guildId, `تم إعطاء **${target.user.username}** تايم اوت لمدة **${formatDuration(durationMs)}**\nالسبب: ${reason}`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل التنفيذ.")] });
  }
});
