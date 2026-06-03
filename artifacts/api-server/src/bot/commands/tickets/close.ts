import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { errorEmbed } from "../../utils/embed.js";
import { closeTicket } from "../../events/guildEvents.js";
import { TextChannel } from "discord.js";

commands.set("close", async (message) => {
  const guildId = message.guild!.id;
  if (!message.channel.name?.startsWith("ticket-")) {
    return message.reply({ embeds: [errorEmbed(guildId, "هذه القناة ليست تذكرة.")] });
  }

  const gd = getGuildData(guildId);
  const ts = gd.ticketSettings ?? {};
  const canClose =
    (ts.staffRoleId && message.member!.roles.cache.has(ts.staffRoleId)) ||
    message.member!.permissions.has(8n) ||
    gd.owners?.includes(message.author.id);

  if (!canClose) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية إغلاق هذه التذكرة.")] });
  }

  await closeTicket(message.channel as TextChannel, message.author.tag, guildId);
});
