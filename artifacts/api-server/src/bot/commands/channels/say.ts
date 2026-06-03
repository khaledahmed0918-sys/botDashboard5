import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getChannel } from "../../utils/helpers.js";
import { errorEmbed } from "../../utils/embed.js";

commands.set("say", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageMessages)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const text = args.join(" ");
  if (!text) return message.reply({ embeds: [errorEmbed(guildId, "اكتب النص.")] });
  await message.delete().catch(() => null);
  await message.channel.send(text);
});
