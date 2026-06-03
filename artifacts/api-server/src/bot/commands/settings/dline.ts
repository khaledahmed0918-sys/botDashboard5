import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("dline", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const emoji = args[0];
  if (!emoji) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: dline ايموجي")] });

  const gd = getGuildData(guildId);
  const autoReactEmojis = (gd.autoReactEmojis ?? []).filter(e => e !== emoji);
  updateGuildData(guildId, { autoReactEmojis });
  await message.reply({ embeds: [successEmbed(guildId, `تم إزالة ايموجي: ${emoji}`)] });
});
