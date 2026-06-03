import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("lock", async (message) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  try {
    await (message.channel as any).permissionOverwrites.edit(message.guild!.roles.everyone, { SendMessages: false });
    await message.channel.send({ embeds: [successEmbed(guildId, `🔒 تم إغلاق <#${message.channel.id}>.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل إغلاق القناة.")] });
  }
});
