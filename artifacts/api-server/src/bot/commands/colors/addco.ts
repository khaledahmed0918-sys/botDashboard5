import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("addco", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const colorName = args.join(" ").trim();
  if (!colorName) return message.reply({ embeds: [errorEmbed(guildId, "اكتب اسم الرتبة التي تريد إضافتها كلون.")] });

  const gd = getGuildData(guildId);
  const colors = [...(gd.colors ?? [])];

  const existing = colors.findIndex(c => c.name.toLowerCase() === colorName.toLowerCase());
  if (existing !== -1) {
    colors.splice(existing, 1);
    updateGuildData(guildId, { colors });
    return message.channel.send({ embeds: [successEmbed(guildId, `تم حذف اللون **${colorName}**.`)] });
  }

  const role = message.guild!.roles.cache.find(r => r.name.toLowerCase() === colorName.toLowerCase());
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, `الرتبة **${colorName}** غير موجودة في السيرفر.`)] });

  const hex = role.color ? `#${role.color.toString(16).padStart(6, "0")}` : "#99aab5";
  colors.push({ roleId: role.id, name: role.name, hex });
  updateGuildData(guildId, { colors });
  await message.channel.send({ embeds: [successEmbed(guildId, `تم إضافة اللون **${role.name}** برقم **${colors.length}**.`)] });
});
