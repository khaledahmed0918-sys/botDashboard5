import { PermissionFlagsBits, ChannelType } from "discord.js";
import { commands } from "../../client.js";
import { getMember, fetchRepliedMessage } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("move", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.MoveMembers)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  let target = message.mentions.members?.first();
  if (!target) {
    const replied = await fetchRepliedMessage(message);
    if (replied) target = await getMember(message.guild!, replied.author.id);
  }
  const argStart = message.mentions.members?.first() ? 1 : 0;
  if (!target && args[0]) target = await getMember(message.guild!, args[0]);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });

  if (!target.voice.channel) return message.reply({ embeds: [errorEmbed(guildId, "العضو ليس في روم صوتي.")] });

  const channelArg = args[argStart] || args[1];
  if (!channelArg) return message.reply({ embeds: [errorEmbed(guildId, "حدد الروم الصوتي.")] });

  const cleaned = channelArg.replace(/[<#>]/g, "");
  const vc = message.guild!.channels.cache.get(cleaned) ??
    message.guild!.channels.cache.find(c => c.name.toLowerCase() === channelArg.toLowerCase() && c.type === ChannelType.GuildVoice);

  if (!vc || (vc.type !== ChannelType.GuildVoice && vc.type !== ChannelType.GuildStageVoice)) {
    return message.reply({ embeds: [errorEmbed(guildId, "الروم الصوتي غير موجود.")] });
  }

  try {
    await target.voice.setChannel(vc as any);
    await message.reply({ embeds: [successEmbed(guildId, `تم نقل **${target.user.username}** إلى **${vc.name}**.`)] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل النقل.")] });
  }
});
