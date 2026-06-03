import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("antispam", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const gd = getGuildData(guildId);
  const current = gd.antispam ?? false;
  const on = args[0]?.toLowerCase() === "on" ? true : args[0]?.toLowerCase() === "off" ? false : !current;
  updateGuildData(guildId, { antispam: on });
  await message.reply({ embeds: [successEmbed(guildId, `تم ${on ? "تفعيل" : "إيقاف"} الأنتي سبام.`)] });
});
