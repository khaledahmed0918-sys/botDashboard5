import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getMember, getRole, fetchRepliedMessage } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("role", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  let target = message.mentions.members?.first();
  if (!target) {
    const replied = await fetchRepliedMessage(message);
    if (replied) target = await getMember(message.guild!, replied.author.id);
  }
  if (!target && args[0]) target = await getMember(message.guild!, args[0]);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });

  const argStart = message.mentions.members?.first() ? 1 : args[0] ? 1 : 0;
  const roleArg = args.slice(argStart).join(" ");
  if (!roleArg) return message.reply({ embeds: [errorEmbed(guildId, "حدد الرتبة.")] });

  const role = message.mentions.roles.first() ?? await getRole(message.guild!, roleArg);
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الرتبة غير موجودة.")] });

  if (target.roles.cache.has(role.id)) {
    await target.roles.remove(role);
    return message.reply({ embeds: [successEmbed(guildId, `تم إزالة رتبة **${role.name}** من **${target.user.username}**.`)] });
  }
  await target.roles.add(role);
  await message.reply({ embeds: [successEmbed(guildId, `تم إعطاء رتبة **${role.name}** لـ **${target.user.username}**.`)] });
});
