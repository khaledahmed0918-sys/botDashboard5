import { PermissionFlagsBits, Colors } from "discord.js";
import { commands } from "../../client.js";
import { getMember, fetchRepliedMessage } from "../../utils/helpers.js";
import { successEmbed, errorEmbed, createEmbed } from "../../utils/embed.js";
import { logToChannel } from "../../utils/logChannel.js";

commands.set("vunmute", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.MuteMembers)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  let target = message.mentions.members?.first();
  if (!target) {
    const replied = await fetchRepliedMessage(message);
    if (replied) target = await getMember(message.guild!, replied.author.id);
  }
  if (!target && args[0]) target = await getMember(message.guild!, args[0]);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });

  if (!target.voice.channel) return message.reply({ embeds: [errorEmbed(guildId, "العضو ليس في روم صوتي.")] });

  await target.voice.setMute(false);

  logToChannel(guildId, "voice", createEmbed(guildId, {
    title: "🔊 فك الميوت الصوتي",
    fields: [
      { name: "العضو", value: `${target.user.tag} (${target.id})`, inline: true },
      { name: "المشرف", value: `${message.author.tag}`, inline: true },
      { name: "القناة", value: `<#${target.voice.channel.id}>`, inline: true },
    ],
    color: Colors.Green,
    timestamp: true,
  })).catch(() => null);

  await message.reply({ embeds: [successEmbed(guildId, `تم فك كتم **${target.user.username}** صوتياً.`)] });
});
