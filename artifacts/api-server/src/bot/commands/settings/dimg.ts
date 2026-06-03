import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { getChannel } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("dimg", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  const channelArg = args[0];
  if (!channelArg) {
    return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: dimg #قناة")] });
  }

  const channel = message.mentions.channels.first() ?? await getChannel(message.guild!, channelArg);
  if (!channel) return message.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")] });

  const gd = getGuildData(guildId);
  const autoLines = { ...(gd.autoLines ?? {}) };
  if (!autoLines[channel.id]) {
    return message.reply({ embeds: [errorEmbed(guildId, "لا توجد صورة تلقائية في هذه القناة.")] });
  }
  delete autoLines[channel.id];
  updateGuildData(guildId, { autoLines });
  await message.reply({ embeds: [successEmbed(guildId, `تم إزالة الصورة التلقائية من <#${channel.id}> ✅`)] });
});
