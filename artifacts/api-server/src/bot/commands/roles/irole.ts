import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getRole } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("irole", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const roleArg = args.join(" ");
  const role = message.mentions.roles.first() ?? (roleArg ? await getRole(message.guild!, roleArg) : null);
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: irole @رتبة")] });

  try {
    await role.setMentionable(!role.mentionable);
    await message.reply({ embeds: [successEmbed(guildId, `تم ${role.mentionable ? "تفعيل" : "إيقاف"} المنشن لرتبة **${role.name}**.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل تعديل الرتبة.")] });
  }
});
