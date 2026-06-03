import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("toggleco", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const on = args[0]?.toLowerCase() === "on";
  updateGuildData(guildId, { colorSystemEnabled: on });
  await message.channel.send({ embeds: [successEmbed(guildId, `تم ${on ? "تفعيل" : "إيقاف"} نظام الألوان.`)] });
});
