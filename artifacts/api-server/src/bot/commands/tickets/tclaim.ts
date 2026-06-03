import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { infoEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("tclaim", async (message) => {
  const guildId = message.guild!.id;
  if (!message.channel.name?.startsWith("ticket-")) {
    return message.reply({ embeds: [errorEmbed(guildId, "هذه القناة ليست تذكرة.")] });
  }
  await message.channel.send({ embeds: [infoEmbed(guildId, `✋ تم استلام التذكرة بواسطة **${message.author.username}**.`)] });
  const gd = getGuildData(guildId);
  const ts = { ...(gd.ticketSettings ?? {}) };
  const points = { ...(ts.claimPoints ?? {}), [message.author.id]: (ts.claimPoints?.[message.author.id] ?? 0) + 1 };
  updateGuildData(guildId, { ticketSettings: { ...ts, claimPoints: points } });
});
