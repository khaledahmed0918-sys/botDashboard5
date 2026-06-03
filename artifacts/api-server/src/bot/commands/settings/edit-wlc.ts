import { PermissionFlagsBits } from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { successEmbed, errorEmbed, infoEmbed } from "../../utils/embed.js";

const VALID_KEYS = ["nameX", "nameY", "avatarX", "avatarY", "avatarSize", "nameSize", "nameColor"] as const;
type CoordKey = typeof VALID_KEYS[number];

commands.set("edit-wlc", async (message, args) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  const gd = getGuildData(guildId);
  const coords = {
    avatarX: 150, avatarY: 150, avatarSize: 120,
    nameX: 300, nameY: 130, nameSize: 36, nameColor: "#ffffff",
    ...(gd.welcomeImageCoords ?? {}),
  };

  // No args → show current coords
  if (!args[0]) {
    return message.reply({ embeds: [infoEmbed(guildId,
      `**📐 إحداثيات صورة الترحيب الحالية:**\n\n` +
      `🔵 **الأفتار:**\n` +
      `• X = \`${coords.avatarX}\`  |  Y = \`${coords.avatarY}\`  |  الحجم = \`${coords.avatarSize}px\`\n\n` +
      `🔤 **الاسم:**\n` +
      `• X = \`${coords.nameX}\`  |  Y = \`${coords.nameY}\`\n` +
      `• حجم الخط = \`${coords.nameSize}px\`  |  اللون = \`${coords.nameColor}\`\n\n` +
      `**الاستخدام:**\n` +
      `\`edit-wlc <الحقل> <القيمة>\`\n\n` +
      `**الحقول المتاحة:**\n` +
      `\`avatarX\` \`avatarY\` \`avatarSize\`\n` +
      `\`nameX\` \`nameY\` \`nameSize\` \`nameColor\`\n\n` +
      `**مثال:** \`edit-wlc nameX 400\` — \`edit-wlc nameColor #ffdd00\``
    )] });
  }

  const key = args[0] as CoordKey;
  if (!VALID_KEYS.includes(key)) {
    return message.reply({ embeds: [errorEmbed(guildId,
      `الحقل **${key}** غير صحيح.\nالحقول المتاحة: ${VALID_KEYS.map(k => `\`${k}\``).join(", ")}`
    )] });
  }

  const rawValue = args[1];
  if (!rawValue) {
    return message.reply({ embeds: [errorEmbed(guildId, "أدخل القيمة الجديدة.\nمثال: `edit-wlc nameX 350`")] });
  }

  if (key === "nameColor") {
    if (!/^#[0-9a-fA-F]{3,6}$/.test(rawValue)) {
      return message.reply({ embeds: [errorEmbed(guildId, "اللون يجب أن يكون بصيغة HEX مثل `#ffffff` أو `#ff0000`")] });
    }
    updateGuildData(guildId, { welcomeImageCoords: { ...coords, nameColor: rawValue } });
    return message.reply({ embeds: [successEmbed(guildId, `تم تحديث **${key}** إلى \`${rawValue}\` ✅`)] });
  }

  const num = parseInt(rawValue, 10);
  if (isNaN(num)) {
    return message.reply({ embeds: [errorEmbed(guildId, "القيمة يجب أن تكون رقماً صحيحاً.")] });
  }

  const limits: Record<CoordKey, [number, number]> = {
    avatarX: [0, 800], avatarY: [0, 300], avatarSize: [32, 250],
    nameX: [0, 800], nameY: [0, 300], nameSize: [10, 80], nameColor: [0, 0],
  };
  const [min, max] = limits[key];
  if (num < min || num > max) {
    return message.reply({ embeds: [errorEmbed(guildId, `القيمة يجب أن تكون بين **${min}** و **${max}**.`)] });
  }

  const updated = { ...coords, [key]: num };
  updateGuildData(guildId, { welcomeImageCoords: updated });

  await message.reply({ embeds: [successEmbed(guildId,
    `تم تحديث **${key}** إلى \`${num}\` ✅\n\n` +
    `الإحداثيات الجديدة:\n` +
    `أفتار: X=${updated.avatarX}, Y=${updated.avatarY}, حجم=${updated.avatarSize}px\n` +
    `اسم: X=${updated.nameX}, Y=${updated.nameY}, حجم=${updated.nameSize}px`
  )] });
});
