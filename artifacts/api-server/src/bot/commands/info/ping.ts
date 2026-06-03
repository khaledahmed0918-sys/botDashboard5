import { commands } from "../../client.js";
import { createEmbed } from "../../utils/embed.js";

commands.set("ping", async (message) => {
  const guildId = message.guild!.id;
  const sent = await message.reply({ embeds: [createEmbed(guildId, { title: "🏓 Ping...", description: "جاري القياس..." })] });
  const latency = sent.createdTimestamp - message.createdTimestamp;
  const ws = message.client.ws.ping;
  await sent.edit({ embeds: [createEmbed(guildId, {
    title: "🏓 Pong!",
    fields: [
      { name: "⏱️ استجابة البوت", value: `${latency}ms`, inline: true },
      { name: "💓 WebSocket", value: `${ws}ms`, inline: true },
    ],
  })] });
});
