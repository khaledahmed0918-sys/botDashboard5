import { PermissionFlagsBits, Colors } from "discord.js";
import { commands } from "../../client.js";
import { fetchRepliedMessage } from "../../utils/helpers.js";
import { successEmbed, errorEmbed, createEmbed } from "../../utils/embed.js";
import { logToChannel } from "../../utils/logChannel.js";

commands.set("unban", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.BanMembers)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  let userId = message.mentions.users.first()?.id;
  if (!userId) {
    const replied = await fetchRepliedMessage(message);
    if (replied) userId = replied.author.id;
  }
  if (!userId && args[0]) userId = args[0].replace(/[<@!>]/g, "");
  if (!userId) return message.reply({ embeds: [errorEmbed(guildId, "حدد المستخدم.")] });

  try {
    const user = await message.client.users.fetch(userId).catch(() => null);
    await message.guild!.members.unban(userId);

    logToChannel(guildId, "ban", createEmbed(guildId, {
      title: "🔓 رفع الحظر",
      fields: [
        { name: "المستخدم", value: user ? `${user.tag} (${userId})` : userId, inline: true },
        { name: "المشرف", value: `${message.author.tag}`, inline: true },
      ],
      color: Colors.Green,
      timestamp: true,
    })).catch(() => null);

    await message.reply({ embeds: [successEmbed(guildId, `تم رفع الحظر عن <@${userId}>.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل رفع الحظر — قد لا يكون محظوراً.")] });
  }
});
