import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("img-wlc", async (message) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const attachment = message.attachments.first();
  if (!attachment) return message.reply({ embeds: [errorEmbed(guildId, "أرفق صورة الترحيب.")] });

  updateGuildData(guildId, { welcomeImageUrl: attachment.url, welcomeImageEnabled: true });
  await message.reply({ embeds: [successEmbed(guildId, `تم تحديد صورة الترحيب.`)] });
});
