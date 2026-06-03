import { PermissionFlagsBits, Colors } from "discord.js";
import { commands } from "../../client.js";
import { getMember, fetchRepliedMessage } from "../../utils/helpers.js";
import { successEmbed, errorEmbed, createEmbed } from "../../utils/embed.js";
import { logToChannel } from "../../utils/logChannel.js";

commands.set("untimeout", async (message, args) => {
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

  try {
    await target.timeout(null);

    logToChannel(guildId, "time-out", createEmbed(guildId, {
      title: "⏱️ رفع التايم اوت",
      fields: [
        { name: "العضو", value: `${target.user.tag} (${target.id})`, inline: true },
        { name: "المشرف", value: `${message.author.tag}`, inline: true },
      ],
      thumbnail: target.user.displayAvatarURL({ size: 64 }),
      color: Colors.Green,
      timestamp: true,
    })).catch(() => null);

    await message.reply({ embeds: [successEmbed(guildId, `تم رفع التايم اوت عن **${target.user.username}**.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل رفع التايم اوت.")] });
  }
});
