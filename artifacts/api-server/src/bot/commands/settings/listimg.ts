import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { createEmbed, infoEmbed } from "../../utils/embed.js";

commands.set("listimg", async (message) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [createEmbed(guildId, { title: "خطأ", description: "ليس لديك صلاحية." })] });
  }
  const gd = getGuildData(guildId);
  const autoLines = gd.autoLines ?? {};
  const entries = Object.entries(autoLines);
  if (!entries.length) {
    return message.reply({ embeds: [infoEmbed(guildId, "لا توجد صور تلقائية مضافة.")] });
  }
  const lines = entries.map(([id, url]) => `<#${id}> — [رابط](${url})`).join("\n");
  await message.reply({ embeds: [createEmbed(guildId, { title: "📷 الصور التلقائية", description: lines })] });
});
