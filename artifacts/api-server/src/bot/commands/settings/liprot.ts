import { commands } from "../../client.js";
import { getGuildData } from "../../data.js";
import { createEmbed } from "../../utils/embed.js";

commands.set("liprot", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const exempt = gd.protectionExempt ?? [];
  const list = exempt.length ? exempt.map(id => `<@${id}>`).join(", ") : "لا يوجد";
  await message.reply({ embeds: [createEmbed(guildId, {
    title: "قائمة استثناء الحماية",
    description: list,
  })] });
});
