import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getMember, fetchRepliedMessage } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("vkick", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.MoveMembers)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  let target = message.mentions.members?.first();
  if (!target) {
    const replied = await fetchRepliedMessage(message);
    if (replied) target = await getMember(message.guild!, replied.author.id);
  }
  if (!target && args[0]) target = await getMember(message.guild!, args[0]);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });
  if (!target.voice.channel) return message.reply({ embeds: [errorEmbed(guildId, "العضو ليس في روم صوتي.")] });

  await target.voice.setChannel(null);
  await message.reply({ embeds: [successEmbed(guildId, `تم طرد **${target.user.username}** من الروم الصوتي.`)] });
});
