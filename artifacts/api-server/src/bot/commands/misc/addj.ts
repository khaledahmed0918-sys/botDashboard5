import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("addj", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageEmojisAndStickers)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const emojiId = args[0];
  const emojiName = args[1] ?? `emoji_${emojiId}`;
  if (!emojiId) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: addj معرف_الإيموجي [اسم]")] });

  const animated = emojiId.startsWith("a_") || args[2] === "animated";
  const ext = animated ? "gif" : "png";
  const url = `https://cdn.discordapp.com/emojis/${emojiId}.${ext}`;

  try {
    const emoji = await message.guild!.emojis.create({ attachment: url, name: emojiName });
    await message.reply({ embeds: [successEmbed(guildId, `تم إضافة الإيموجي **${emoji.name}** <:${emoji.name}:${emoji.id}>`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل إضافة الإيموجي — تأكد من المعرف.")] });
  }
});
