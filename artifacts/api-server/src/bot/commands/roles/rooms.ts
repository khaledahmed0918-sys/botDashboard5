import { commands } from "../../client.js";
import { createEmbed } from "../../utils/embed.js";
import { ChannelType } from "discord.js";

commands.set("rooms", async (message) => {
  const guildId = message.guild!.id;
  const voiceChannels = message.guild!.channels.cache.filter(c => c.type === ChannelType.GuildVoice);

  const lines = voiceChannels.map(ch => {
    if (!ch.isVoiceBased()) return null;
    const members = ch.members.map(m => m.user.username).join(", ") || "فارغ";
    const count = ch.members.size;
    return `**${ch.name}** (${count}) — ${members.slice(0, 100)}`;
  }).filter(Boolean);

  await message.reply({ embeds: [createEmbed(guildId, {
    title: `الرومات الصوتية (${voiceChannels.size})`,
    description: lines.join("\n").slice(0, 4000) || "لا توجد رومات.",
  })] });
});
