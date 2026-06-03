import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("dsimg", async (message) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  updateGuildData(guildId, { autoLines: {} });
  await message.reply({ embeds: [successEmbed(guildId, "تم حذف جميع الصور التلقائية من كل القنوات ✅")] });
});
