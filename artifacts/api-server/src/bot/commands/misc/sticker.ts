import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("sticker", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageEmojisAndStickers)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const attachment = message.attachments.first();
  if (!attachment) return message.reply({ embeds: [errorEmbed(guildId, "أرفق صورة لإنشاء ستيكر.")] });
  const name = args.join(" ") || "sticker";
  try {
    const sticker = await message.guild!.stickers.create({ file: attachment.url, name, tags: "👍" });
    await message.channel.send({ embeds: [successEmbed(guildId, `تم إنشاء ستيكر **${sticker.name}**.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل إنشاء الستيكر.")] });
  }
});
