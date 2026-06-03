import { commands } from "../../client.js";
import { getRole, formatDate, colorToHex } from "../../utils/helpers.js";
import { createEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("inrole", async (message, args) => {
  const guildId = message.guild!.id;
  const target = message.mentions.roles.first() ?? (args[0] ? await getRole(message.guild!, args.join(" ")) : null);
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "لم يتم العثور على الرتبة.")] });

  const members = target.members.map(m => m.user.username).slice(0, 20).join(", ") || "لا يوجد";
  const iconUrl = target.iconURL();

  await message.reply({ embeds: [createEmbed(guildId, {
    title: `معلومات رتبة ${target.name}`,
    thumbnail: iconUrl ?? undefined,
    fields: [
      { name: "🆔 الآيدي", value: target.id, inline: true },
      { name: "🎨 اللون", value: colorToHex(target.color), inline: true },
      { name: "📊 الموضع", value: `${target.position}`, inline: true },
      { name: "👥 الأعضاء", value: `${target.members.size}`, inline: true },
      { name: "📅 تاريخ الإنشاء", value: formatDate(target.createdAt), inline: true },
      { name: "👁️ يظهر", value: target.hoist ? "نعم" : "لا", inline: true },
      { name: "📣 قابل للمنشن", value: target.mentionable ? "نعم" : "لا", inline: true },
      { name: "🤖 مدار", value: target.managed ? "نعم" : "لا", inline: true },
      { name: `👥 أعضاء (أول 20)`, value: members, inline: false },
    ],
  })] });
});
