import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("togpro", async (message, args) => {
  const guildId = message.guild!.id;
  if (message.guild!.ownerId !== message.author.id && !message.member!.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply({ embeds: [errorEmbed(guildId, "هذا الأمر للمالك فقط.")] });
  }
  const gd = getGuildData(guildId);
  const on = args[0]?.toLowerCase() === "on" ? true : args[0]?.toLowerCase() === "off" ? false : !(gd.toggleProtection ?? false);
  updateGuildData(guildId, { toggleProtection: on });
  await message.reply({ embeds: [successEmbed(guildId, `تم ${on ? "تفعيل" : "إيقاف"} نظام الحماية الكامل.`)] });
});
