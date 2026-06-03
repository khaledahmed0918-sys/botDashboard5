import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("sline", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const emoji = args[0];
  if (!emoji) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: sline ايموجي")] });

  const gd = getGuildData(guildId);
  const autoReactEmojis = [...(gd.autoReactEmojis ?? [])];
  if (!autoReactEmojis.includes(emoji)) {
    autoReactEmojis.push(emoji);
    updateGuildData(guildId, { autoReactEmojis });
    await message.reply({ embeds: [successEmbed(guildId, `تم إضافة ايموجي الرد التلقائي: ${emoji}`)] });
  } else {
    await message.reply({ embeds: [errorEmbed(guildId, "الايموجي موجود بالفعل.")] });
  }
});
