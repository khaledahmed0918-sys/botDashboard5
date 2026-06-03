import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("dlpoints", async (message) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const gd = getGuildData(guildId);
  const ts = { ...(gd.ticketSettings ?? {}), claimPoints: {} };
  updateGuildData(guildId, { ticketSettings: ts });
  await message.channel.send({ embeds: [successEmbed(guildId, "تم حذف جميع نقاط التذاكر.")] });
});
