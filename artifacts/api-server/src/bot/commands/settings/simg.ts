import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { getChannel } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("simg", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  const channelArg = args[0];
  const imageUrl = args[1];

  if (!channelArg || !imageUrl) {
    return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: simg #قناة رابط_الصورة")] });
  }

  const isValidUrl = /^https?:\/\/.+\.(png|jpg|jpeg|gif|webp)(\?.*)?$/i.test(imageUrl);
  if (!isValidUrl) {
    return message.reply({ embeds: [errorEmbed(guildId, "الرابط غير صالح. يجب أن يكون رابط صورة مباشر (png/jpg/gif/webp).")] });
  }

  const channel = message.mentions.channels.first() ?? await getChannel(message.guild!, channelArg);
  if (!channel) return message.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")] });

  const gd = getGuildData(guildId);
  const autoLines = { ...(gd.autoLines ?? {}), [channel.id]: imageUrl };
  updateGuildData(guildId, { autoLines });
  await message.reply({ embeds: [successEmbed(guildId, `تم تعيين صورة تلقائية في <#${channel.id}> ✅`)] });
});
