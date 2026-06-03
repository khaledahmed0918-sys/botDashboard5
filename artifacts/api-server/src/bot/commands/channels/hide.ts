import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getChannel } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("hide", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const ch = args[0] ? await getChannel(message.guild!, args[0]) : message.channel;
  if (!ch) return message.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")] });

  try {
    await (ch as any).permissionOverwrites.edit(message.guild!.roles.everyone, { ViewChannel: false });
    await message.reply({ embeds: [successEmbed(guildId, `🙈 تم إخفاء <#${ch.id}>.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل إخفاء القناة.")] });
  }
});
