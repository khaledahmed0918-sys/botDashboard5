import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("word", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const w = args.join(" ").toLowerCase();
  if (!w) return message.reply({ embeds: [errorEmbed(guildId, "اكتب الكلمة المحظورة.")] });

  const gd = getGuildData(guildId);
  const words = [...(gd.bannedWords ?? [])];
  if (words.includes(w)) {
    words.splice(words.indexOf(w), 1);
    updateGuildData(guildId, { bannedWords: words });
    return message.reply({ embeds: [successEmbed(guildId, `تم إزالة الكلمة المحظورة: **${w}**.`)] });
  }
  words.push(w);
  updateGuildData(guildId, { bannedWords: words });
  await message.reply({ embeds: [successEmbed(guildId, `تم إضافة الكلمة المحظورة: **${w}**.`)] });
});
