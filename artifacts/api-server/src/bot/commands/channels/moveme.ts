import { PermissionFlagsBits, ChannelType } from "discord.js";
import { commands } from "../../client.js";
import { errorEmbed, successEmbed } from "../../utils/embed.js";

commands.set("moveme", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.voice.channel) {
    return message.reply({ embeds: [errorEmbed(guildId, "أنت لست في روم صوتي.")] });
  }
  if (!args[0]) return message.reply({ embeds: [errorEmbed(guildId, "حدد الروم المراد الانتقال إليه.")] });

  const cleaned = args[0].replace(/[<#>]/g, "");
  const vc = message.guild!.channels.cache.get(cleaned) ??
    message.guild!.channels.cache.find(c => c.name.toLowerCase() === args[0].toLowerCase() && c.type === ChannelType.GuildVoice);

  if (!vc || (vc.type !== ChannelType.GuildVoice && vc.type !== ChannelType.GuildStageVoice)) {
    return message.reply({ embeds: [errorEmbed(guildId, "الروم غير موجود.")] });
  }

  try {
    await message.member!.voice.setChannel(vc as any);
    await message.reply({ embeds: [successEmbed(guildId, `تم نقلك إلى **${vc.name}**.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل النقل.")] });
  }
});
