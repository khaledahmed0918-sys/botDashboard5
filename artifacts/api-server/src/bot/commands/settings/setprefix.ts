import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("setprefix", async (message, args) => {
  const guildId = message.guild!.id;
  if (message.guild!.ownerId !== message.author.id && !message.member!.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply({ embeds: [errorEmbed(guildId, "هذا الأمر للمالك فقط.")] });
  }
  const prefix = args[0];
  if (!prefix) return message.reply({ embeds: [errorEmbed(guildId, "اكتب البريفيكس الجديد.")] });
  updateGuildData(guildId, { prefix });
  await message.reply({ embeds: [successEmbed(guildId, `تم تغيير البريفيكس إلى: \`${prefix}\``)] });
});
