import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getRole, parseColor } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("saurole", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const roleArg = args[0];
  const colorArg = args[1];
  if (!roleArg || !colorArg) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: saurole رتبة #لون")] });

  const role = message.mentions.roles.first() ?? await getRole(message.guild!, roleArg);
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الرتبة غير موجودة.")] });

  const color = parseColor(colorArg);
  try {
    await role.setColor(color);
    await message.reply({ embeds: [successEmbed(guildId, `تم تغيير لون **${role.name}** إلى ${colorArg}.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل تغيير اللون.")] });
  }
});
