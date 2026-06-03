import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getRole } from "../../utils/helpers.js";
import { successEmbed, errorEmbed, infoEmbed } from "../../utils/embed.js";

commands.set("roleall", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const roleArg = args.join(" ");
  if (!roleArg) return message.reply({ embeds: [errorEmbed(guildId, "حدد الرتبة.")] });

  const role = message.mentions.roles.first() ?? await getRole(message.guild!, roleArg);
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الرتبة غير موجودة.")] });

  const msg = await message.reply({ embeds: [infoEmbed(guildId, `⏳ جاري إعطاء رتبة **${role.name}** لجميع الأعضاء...`)] });
  const members = await message.guild!.members.fetch();
  let count = 0;
  for (const [, m] of members) {
    if (!m.user.bot && !m.roles.cache.has(role.id)) {
      await m.roles.add(role).catch(() => null);
      count++;
    }
  }
  await msg.edit({ embeds: [successEmbed(guildId, `تم إعطاء رتبة **${role.name}** لـ **${count}** عضو.`)] });
});
