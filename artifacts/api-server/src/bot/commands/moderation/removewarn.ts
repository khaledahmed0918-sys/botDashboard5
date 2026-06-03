import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildModLog, saveGuildModLog } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("removewarn", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ModerateMembers)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  const warnId = args[0];
  if (!warnId) return message.reply({ embeds: [errorEmbed(guildId, "حدد معرف التحذير.")] });

  const modLog = getGuildModLog(guildId);
  const idx = modLog.warnings.findIndex(w => w.id === warnId);
  if (idx === -1) return message.reply({ embeds: [errorEmbed(guildId, "لم يتم العثور على التحذير.")] });

  const warn = modLog.warnings[idx];
  modLog.warnings.splice(idx, 1);
  saveGuildModLog(guildId, modLog);
  await message.reply({ embeds: [successEmbed(guildId, `تم حذف تحذير **${warn.username}** (${warnId}).`)] });
});
