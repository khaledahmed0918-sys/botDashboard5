import { commands } from "../../client.js";
import { createEmbed } from "../../utils/embed.js";
import { PermissionFlagsBits } from "discord.js";

commands.set("inadmi", async (message) => {
  const guildId = message.guild!.id;
  const admins = message.guild!.members.cache.filter(m =>
    !m.user.bot && (m.permissions.has(PermissionFlagsBits.Administrator) || m.permissions.has(PermissionFlagsBits.ModerateMembers))
  );

  const lines = admins.map(m => {
    const inVoice = m.voice.channel ? `🟢 \`${m.voice.channel.name}\`` : "🔴 خارج";
    return `**${m.user.username}** — ${inVoice}`;
  }).join("\n") || "لا يوجد";

  const inVoiceCount = admins.filter(m => !!m.voice.channel).size;
  const outCount = admins.size - inVoiceCount;

  await message.reply({ embeds: [createEmbed(guildId, {
    title: `المشرفون والأدمن (${admins.size})`,
    description: lines.slice(0, 4000),
    fields: [
      { name: "🟢 في صوتي", value: `${inVoiceCount}`, inline: true },
      { name: "🔴 خارج", value: `${outCount}`, inline: true },
    ],
  })] });
});
