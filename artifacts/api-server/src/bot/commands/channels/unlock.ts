import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("unlock", async (message) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  try {
    await (message.channel as any).permissionOverwrites.edit(message.guild!.roles.everyone, { SendMessages: null });
    await message.channel.send({ embeds: [successEmbed(guildId, `🔓 تم فتح <#${message.channel.id}>.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل فتح القناة.")] });
  }
});
