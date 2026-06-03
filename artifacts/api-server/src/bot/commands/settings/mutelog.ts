import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { updateGuildData } from "../../data.js";
import { getChannel } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("mutelog", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const channel = message.mentions.channels.first() ??
    (args[0] ? await getChannel(message.guild!, args[0]) : message.channel as any);
  if (!channel) return message.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")] });

  updateGuildData(guildId, { muteLogChannelId: channel.id });
  await message.channel.send({ embeds: [successEmbed(guildId, `تم تحديد <#${channel.id}> كقناة لوق الميوت.`)] });
});
