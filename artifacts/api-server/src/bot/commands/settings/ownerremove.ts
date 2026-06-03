import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("ownerremove", async (message, args) => {
  const guildId = message.guild!.id;
  if (message.guild!.ownerId !== message.author.id) {
    return message.reply({ embeds: [errorEmbed(guildId, "هذا الأمر للمالك الأصلي فقط.")] });
  }
  const target = message.mentions.users.first() ?? (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "حدد المستخدم.")] });

  const gd = getGuildData(guildId);
  const owners = (gd.owners ?? []).filter(id => id !== target.id);
  updateGuildData(guildId, { owners });
  await message.channel.send({ embeds: [successEmbed(guildId, `تم إزالة **${target.username}** من المالكين المساعدين.`)] });
});
