import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { getChannel } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("drect", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const channel = message.mentions.channels.first() ??
    (args[0] ? await getChannel(message.guild!, args[0]) : message.channel as any);
  if (!channel) return message.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")] });

  const gd = getGuildData(guildId);
  const reactChannels = (gd.autoReactChannels ?? []).filter(id => id !== channel.id);
  updateGuildData(guildId, { autoReactChannels: reactChannels });
  await message.reply({ embeds: [successEmbed(guildId, `تم إزالة <#${channel.id}> من قنوات الردود التلقائية.`)] });
});
