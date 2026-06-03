import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("antigif", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const gd = getGuildData(guildId);
  const on = args[0]?.toLowerCase() === "on" ? true : args[0]?.toLowerCase() === "off" ? false : !(gd.antigif ?? false);
  updateGuildData(guildId, { antigif: on });
  await message.reply({ embeds: [successEmbed(guildId, `تم ${on ? "تفعيل" : "إيقاف"} الأنتي جيف.`)] });
});
