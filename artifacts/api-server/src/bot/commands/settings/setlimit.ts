import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { createEmbed, successEmbed, errorEmbed } from "../../utils/embed.js";

const VALID_TYPES = [
  "roleDelete", "roleCreate", "channelDelete", "channelCreate",
  "voiceChannelDelete", "voiceChannelCreate", "MemberBanAdd", "MemberKick",
  "guildUpdate", "MemberRoleUpdate", "MemberUpdate", "RoleUpdate", "ChannelUpdate",
] as const;

commands.set("setlimit", async (message, args) => {
  const guildId = message.guild!.id;
  if (message.guild!.ownerId !== message.author.id && !message.member!.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply({ embeds: [errorEmbed(guildId, "هذا الأمر للمالك فقط.")] });
  }

  if (!args[0]) {
    const gd = getGuildData(guildId);
    const limits = gd.actionLimits ?? {};
    const lines = VALID_TYPES.map(t => {
      const l = limits[t];
      return `**${t}**: ${l ? `حد ${l.limit} في 10 دقائق` : "غير محدد"}`;
    });
    return message.reply({ embeds: [createEmbed(guildId, {
      title: "⚙️ حدود الإجراءات",
      description: lines.join("\n"),
    })] });
  }

  const type = args[0] as typeof VALID_TYPES[number];
  const limit = parseInt(args[1] ?? "");

  if (!VALID_TYPES.includes(type)) {
    return message.reply({ embeds: [errorEmbed(guildId, `نوع غير صالح.\nالأنواع المتاحة:\n${VALID_TYPES.join(", ")}`)] });
  }
  if (isNaN(limit) || limit < 1) {
    return message.reply({ embeds: [errorEmbed(guildId, "الاستخدام: setlimit نوع_الحدث الحد\nمثال: setlimit roleDelete 3")] });
  }

  const gd = getGuildData(guildId);
  const actionLimits = { ...(gd.actionLimits ?? {}), [type]: { limit, current: 0, resetAt: null } };
  updateGuildData(guildId, { actionLimits });
  await message.reply({ embeds: [successEmbed(guildId, `تم تحديد الحد: **${type}** → أقصى ${limit} في 10 دقائق.`)] });
});
