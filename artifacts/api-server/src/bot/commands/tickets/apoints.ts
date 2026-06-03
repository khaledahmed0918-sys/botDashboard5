import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("apoints", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const target = message.mentions.users.first() ?? (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد المستخدم.")] });

  const amountStr = message.mentions.users.first() ? args[1] : args[1] ?? args[0];
  const amount = parseInt(amountStr ?? "");
  if (isNaN(amount)) return message.reply({ embeds: [errorEmbed(guildId, "اكتب عدداً.")] });

  const gd = getGuildData(guildId);
  const ts = { ...(gd.ticketSettings ?? {}) };
  const points = { ...(ts.claimPoints ?? {}), [target.id]: (ts.claimPoints?.[target.id] ?? 0) + amount };
  updateGuildData(guildId, { ticketSettings: { ...ts, claimPoints: points } });
  await message.channel.send({ embeds: [successEmbed(guildId, `تم إضافة **${amount}** نقطة لـ **${target.username}**.`)] });
});
