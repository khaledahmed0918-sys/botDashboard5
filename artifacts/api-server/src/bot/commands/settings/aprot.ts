import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { getMember } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("aprot", async (message, args) => {
  const guildId = message.guild!.id;
  if (message.guild!.ownerId !== message.author.id && !message.member!.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply({ embeds: [errorEmbed(guildId, "هذا الأمر للمالك فقط.")] });
  }
  const target = message.mentions.users.first() ?? (args[0] ? await message.client.users.fetch(args[0].replace(/[<@!>]/g, "")).catch(() => null) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد المستخدم.")] });

  const gd = getGuildData(guildId);
  const exempt = [...(gd.protectionExempt ?? [])];
  if (!exempt.includes(target.id)) {
    exempt.push(target.id);
    updateGuildData(guildId, { protectionExempt: exempt });
    await message.reply({ embeds: [successEmbed(guildId, `تم إضافة **${target.username}** لقائمة استثناء الحماية.`)] });
  } else {
    await message.reply({ embeds: [errorEmbed(guildId, "المستخدم موجود بالفعل في قائمة الاستثناء.")] });
  }
});
