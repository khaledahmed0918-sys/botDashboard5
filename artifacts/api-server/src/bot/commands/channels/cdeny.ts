import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getMember, getRole } from "../../utils/helpers.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";

const PERMS: Record<string, bigint> = {
  sendmessages: PermissionFlagsBits.SendMessages,
  viewchannel: PermissionFlagsBits.ViewChannel,
  attachfiles: PermissionFlagsBits.AttachFiles,
  embedlinks: PermissionFlagsBits.EmbedLinks,
  readhistory: PermissionFlagsBits.ReadMessageHistory,
  addreactions: PermissionFlagsBits.AddReactions,
  speak: PermissionFlagsBits.Speak,
  connect: PermissionFlagsBits.Connect,
  stream: PermissionFlagsBits.Stream,
};

commands.set("cdeny", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }
  const targetArg = args[0];
  const permArg = args[1]?.toLowerCase();
  if (!targetArg || !permArg) return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: cdeny @عضو/رتبة صلاحية")] });

  const perm = PERMS[permArg];
  if (!perm) return message.reply({ embeds: [errorEmbed(guildId, `صلاحية غير معروفة. المتاح: ${Object.keys(PERMS).join(", ")}`)] });

  const member = message.mentions.members?.first() ?? await getMember(message.guild!, targetArg);
  const role = !member ? (message.mentions.roles.first() ?? await getRole(message.guild!, targetArg)) : null;
  const target = member ?? role;
  if (!target) return message.reply({ embeds: [errorEmbed(guildId, "المستخدم/الرتبة غير موجود.")] });

  await (message.channel as any).permissionOverwrites.edit(target, { [permArg]: false });
  await message.reply({ embeds: [successEmbed(guildId, `تم منع **${permArg}** لـ **${"user" in target ? target.user.username : target.name}**.`)] });
});
