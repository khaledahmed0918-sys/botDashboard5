import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { getMember } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("here", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const gd = getGuildData(guildId);
  if (!gd.hereRoleId) return message.reply({ embeds: [errorEmbed(guildId, "لم يتم تحديد رتبة الهير. استخدم sethere.")] });

  const target = message.mentions.members?.first() ?? (args[0] ? await getMember(message.guild!, args[0]) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });

  const role = message.guild!.roles.cache.get(gd.hereRoleId);
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الرتبة غير موجودة.")] });

  if (target.roles.cache.has(role.id)) {
    await target.roles.remove(role);
    return message.channel.send({ embeds: [successEmbed(guildId, `تم إزالة رتبة الهير من **${target.user.username}**.`)] });
  }
  await target.roles.add(role);
  await message.channel.send({ embeds: [successEmbed(guildId, `تم إعطاء رتبة الهير لـ **${target.user.username}**.`)] });
});
