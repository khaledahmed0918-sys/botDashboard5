import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("slowmode", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const seconds = parseInt(args[0] ?? "0");
  if (isNaN(seconds) || seconds < 0 || seconds > 21600) {
    return message.reply({ embeds: [errorEmbed(guildId, "اكتب عدداً بين 0 و 21600 ثانية.")] });
  }
  try {
    await (message.channel as any).setRateLimitPerUser(seconds);
    await message.reply({ embeds: [successEmbed(guildId, seconds === 0 ? "تم إيقاف السلو مود." : `تم تحديد السلو مود: **${seconds}** ثانية.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل تعيين السلو مود.")] });
  }
});
