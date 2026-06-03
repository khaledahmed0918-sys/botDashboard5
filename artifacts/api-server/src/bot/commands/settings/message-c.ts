import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

commands.set("message-c", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const msg = args.join(" ");
  if (!msg) return message.reply({ embeds: [errorEmbed(guildId, "اكتب رسالة الترحيب.\nالمتغيرات: {user} {username} {server} {count}")] });
  updateGuildData(guildId, { welcomeMessage: msg });
  await message.reply({ embeds: [successEmbed(guildId, `تم تحديد رسالة الترحيب:\n${msg}`)] });
});
