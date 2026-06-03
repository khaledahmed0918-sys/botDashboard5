import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("dl-wlc", async (message) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  updateGuildData(guildId, { welcomeImageUrl: undefined, welcomeImageEnabled: false, welcomeImageCoords: undefined });
  await message.reply({ embeds: [successEmbed(guildId, "تم حذف إعدادات صورة الترحيب.")] });
});
