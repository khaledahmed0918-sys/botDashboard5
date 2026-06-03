import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { createEmbed } from "../../utils/embed.js";

commands.set("listcut", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const shortcuts = gd.shortcuts ?? {};
  const realShortcuts = Object.entries(shortcuts).filter(([k]) => !k.startsWith("_"));

  if (!realShortcuts.length) {
    return message.reply({ embeds: [createEmbed(guildId, { title: "الاختصارات", description: "لا توجد اختصارات." })] });
  }

  const lines = realShortcuts.map(([k, v]) => `\`${k}\` → ${v}`).join("\n");
  await message.reply({ embeds: [createEmbed(guildId, {
    title: `الاختصارات (${realShortcuts.length})`,
    description: lines.slice(0, 4000),
  })] });
});
