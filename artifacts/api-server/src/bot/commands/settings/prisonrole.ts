import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { updateGuildData } from "../../data.js";
import { getRole } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("prisonrole", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const role = message.mentions.roles.first() ?? (args[0] ? await getRole(message.guild!, args.join(" ")) : null);
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: prisonrole @رتبة")] });

  updateGuildData(guildId, { prisonRoleId: role.id });
  await message.reply({ embeds: [successEmbed(guildId, `تم تحديد **${role.name}** كرتبة السجن.`)] });
});
