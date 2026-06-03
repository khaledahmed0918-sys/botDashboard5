import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getChannel } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("send", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageMessages)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const channelArg = args[0];
  const text = args.slice(1).join(" ");
  if (!channelArg || !text) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: send #قناة النص")] });

  const ch = await getChannel(message.guild!, channelArg);
  if (!ch) return message.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")] });

  await ch.send(text);
  await message.reply({ embeds: [successEmbed(guildId, `تم إرسال الرسالة إلى <#${ch.id}>.`)] });
});
