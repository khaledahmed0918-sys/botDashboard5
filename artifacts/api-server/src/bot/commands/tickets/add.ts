import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getMember } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("add", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const target = message.mentions.members?.first() ?? (args[0] ? await getMember(message.guild!, args[0]) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });
  await (message.channel as any).permissionOverwrites.edit(target, { ViewChannel: true, SendMessages: true });
  await message.channel.send({ embeds: [successEmbed(guildId, `تم إضافة **${target.user.username}** للتذكرة.`)] });
});
