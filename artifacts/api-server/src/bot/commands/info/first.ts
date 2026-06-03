import { commands } from "../../client.js";
import { getChannel } from "../../utils/helpers.js";
import { createEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("first", async (message, args) => {
  const guildId = message.guild!.id;
  const ch = args[0] ? await getChannel(message.guild!, args[0]) : message.channel;
  if (!ch) return message.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")] });

  try {
    const msgs = await ch.messages.fetch({ limit: 1, after: "0" });
    const first = msgs.first();
    if (!first) return message.reply({ embeds: [errorEmbed(guildId, "لا توجد رسائل في هذه القناة.")] });

    await message.reply({ embeds: [createEmbed(guildId, {
      title: `أول رسالة في #${ch.name}`,
      description: `[انتقل للرسالة](${first.url})\n\n${first.content?.slice(0, 500) || "*لا يوجد نص*"}`,
      fields: [
        { name: "✍️ المرسل", value: first.author.username, inline: true },
        { name: "📅 التاريخ", value: new Date(first.createdTimestamp).toLocaleString("ar-SA"), inline: true },
      ],
    })] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل جلب الرسائل.")] });
  }
});
