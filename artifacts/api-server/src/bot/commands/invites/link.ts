import { commands } from "../../client.js";
import { createEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("link", async (message) => {
  const guildId = message.guild!.id;
  try {
    const invites = await message.guild!.invites.fetch();
    const myInvite = invites.find(inv => inv.inviterId === message.author.id && !inv.maxUses);
    if (myInvite) {
      return message.reply({ embeds: [createEmbed(guildId, {
        title: "رابط دعوتك",
        description: `https://discord.gg/${myInvite.code}\n\nاستُخدم: **${myInvite.uses ?? 0}** مرة`,
      })] });
    }

    const newInv = await (message.channel as any).createInvite({ maxAge: 0, maxUses: 0, reason: `دعوة لـ ${message.author.username}` });
    await message.reply({ embeds: [createEmbed(guildId, {
      title: "رابط دعوتك الجديد",
      description: `https://discord.gg/${newInv.code}`,
    })] });
  } catch {
    await message.reply({ embeds: [errorEmbed(guildId, "فشل إنشاء رابط الدعوة.")] });
  }
});
