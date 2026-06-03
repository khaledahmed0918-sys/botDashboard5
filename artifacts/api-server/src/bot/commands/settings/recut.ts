import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("recut", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const shortcut = args[0];
  if (!shortcut) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: recut اسم_الاختصار")] });

  const gd = getGuildData(guildId);
  const shortcuts = { ...(gd.shortcuts ?? {}) };
  if (!shortcuts[shortcut]) return message.reply({ embeds: [errorEmbed(guildId, "الاختصار غير موجود.")] });

  delete shortcuts[shortcut];
  updateGuildData(guildId, { shortcuts });
  await message.reply({ embeds: [successEmbed(guildId, `تم حذف الاختصار \`${shortcut}\`.`)] });
});
