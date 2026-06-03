import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { getRole } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("srole", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const roleArg = args.join(" ");
  const role = message.mentions.roles.first() ?? (roleArg ? await getRole(message.guild!, roleArg) : null);
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: srole @رتبة")] });

  const gd = getGuildData(guildId);
  const autoRoles = [...(gd.autoRoles ?? [])];
  if (autoRoles.includes(role.id)) {
    autoRoles.splice(autoRoles.indexOf(role.id), 1);
    updateGuildData(guildId, { autoRoles });
    return message.reply({ embeds: [successEmbed(guildId, `تم إزالة **${role.name}** من رتب الانضمام التلقائي.`)] });
  }
  autoRoles.push(role.id);
  updateGuildData(guildId, { autoRoles });
  await message.reply({ embeds: [successEmbed(guildId, `تم إضافة **${role.name}** لرتب الانضمام التلقائي.`)] });
});
