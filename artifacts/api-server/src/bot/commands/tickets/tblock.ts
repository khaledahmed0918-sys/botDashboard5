import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("tblock", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const target = message.mentions.users.first() ?? (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد المستخدم.")] });

  const gd = getGuildData(guildId);
  const ts = gd.ticketSettings ?? {};
  const blocked = [...(ts.blockedUsers ?? [])];
  if (blocked.includes(target.id)) {
    blocked.splice(blocked.indexOf(target.id), 1);
    updateGuildData(guildId, { ticketSettings: { ...ts, blockedUsers: blocked } });
    return message.channel.send({ embeds: [successEmbed(guildId, `تم إزالة **${target.username}** من الحظر.`)] });
  }
  blocked.push(target.id);
  updateGuildData(guildId, { ticketSettings: { ...ts, blockedUsers: blocked } });
  await message.channel.send({ embeds: [successEmbed(guildId, `تم حظر **${target.username}** من إنشاء التذاكر.`)] });
});
