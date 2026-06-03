import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { getMember } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("image", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const gd = getGuildData(guildId);
  if (!gd.imageRoleId) return message.reply({ embeds: [errorEmbed(guildId, "لم يتم تحديد رتبة الصور. استخدم setimage.")] });

  const target = message.mentions.members?.first() ?? (args[0] ? await getMember(message.guild!, args[0]) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });

  const role = message.guild!.roles.cache.get(gd.imageRoleId);
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الرتبة غير موجودة.")] });

  if (target.roles.cache.has(role.id)) {
    await target.roles.remove(role);
    return message.channel.send({ embeds: [successEmbed(guildId, `تم إزالة رتبة الصور من **${target.user.username}**.`)] });
  }
  await target.roles.add(role);
  await message.channel.send({ embeds: [successEmbed(guildId, `تم إعطاء رتبة الصور لـ **${target.user.username}**.`)] });
});
