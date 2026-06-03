import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { getMember } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("igcolor", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const target = message.mentions.members?.first() ?? (args[0] ? await getMember(message.guild!, args[0]) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد العضو.")] });

  const gd = getGuildData(guildId);
  const exempt = [...(gd.colorExempt ?? [])];
  if (exempt.includes(target.id)) {
    updateGuildData(guildId, { colorExempt: exempt.filter(id => id !== target.id) });
    return message.channel.send({ embeds: [successEmbed(guildId, `تم إزالة **${target.user.username}** من تجاهل الألوان.`)] });
  }
  exempt.push(target.id);
  updateGuildData(guildId, { colorExempt: exempt });
  await message.channel.send({ embeds: [successEmbed(guildId, `تم إضافة **${target.user.username}** لتجاهل الألوان.`)] });
});
