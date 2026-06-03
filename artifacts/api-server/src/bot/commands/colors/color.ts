import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("color", async (message, args) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  if (!gd.colorSystemEnabled) return message.reply({ embeds: [errorEmbed(guildId, "نظام الألوان غير مفعل.")] });

  const input = args.join(" ").trim();
  if (!input) return message.reply({ embeds: [errorEmbed(guildId, "اكتب رقم اللون أو اسمه. مثال: `color 1` أو `color أزرق`")] });

  const colors = gd.colors ?? [];
  if (!colors.length) return message.reply({ embeds: [errorEmbed(guildId, "لا توجد ألوان مضافة في هذا السيرفر.")] });

  let entry = colors.find(c => c.name.toLowerCase() === input.toLowerCase());

  if (!entry) {
    const num = parseInt(input, 10);
    if (!isNaN(num) && num >= 1 && num <= colors.length) {
      entry = colors[num - 1];
    }
  }

  if (!entry) {
    const list = colors.map((c, i) => `**${i + 1}.** ${c.name}`).join("\n");
    return message.reply({ embeds: [errorEmbed(guildId, `اللون **${input}** غير موجود.\n\n**الألوان المتاحة:**\n${list}`)] });
  }

  const role = message.guild!.roles.cache.get(entry.roleId)
    ?? message.guild!.roles.cache.find(r => r.name.toLowerCase() === entry!.name.toLowerCase());
  if (!role) return message.reply({ embeds: [errorEmbed(guildId, "الرتبة غير موجودة في السيرفر.")] });

  const member = message.member!;
  const colorRoleIds = new Set(colors.map(c => c.roleId));
  const toRemove = member.roles.cache.filter(r => colorRoleIds.has(r.id));
  for (const [, r] of toRemove) await member.roles.remove(r).catch(() => null);
  await member.roles.add(role);
  await message.channel.send({ embeds: [successEmbed(guildId, `تم تغيير لونك إلى **${entry.name}** 🎨`)] });
});
