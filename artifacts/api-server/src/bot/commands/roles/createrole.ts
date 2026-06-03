import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { parseColor } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("createrole", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const name = args[0];
  if (!name) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: createrole اسم_الرتبة [#لون]")] });

  const colorArg = args[1];
  const color = colorArg ? parseColor(colorArg) : 0;

  try {
    const role = await message.guild!.roles.create({ name, color, reason: `بواسطة ${message.author.username}` });
    await message.reply({ embeds: [successEmbed(guildId, `تم إنشاء رتبة **${role.name}** (${role.id}).`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل إنشاء الرتبة.")] });
  }
});
