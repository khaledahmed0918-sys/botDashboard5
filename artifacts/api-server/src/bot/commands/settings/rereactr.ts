import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("rereactr", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const messageId = args[0];
  if (!messageId) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: rereactr معرف_رسالة")] });

  const gd = getGuildData(guildId);
  const reactRoles = { ...(gd.reactRoles ?? {}) };
  delete reactRoles[messageId];
  updateGuildData(guildId, { reactRoles });
  await message.reply({ embeds: [successEmbed(guildId, `تم إزالة ربط الرتب من الرسالة \`${messageId}\`.`)] });
});
