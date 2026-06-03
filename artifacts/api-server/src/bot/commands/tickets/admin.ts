import {
  PermissionFlagsBits, ActionRowBuilder,
  StringSelectMenuBuilder, ComponentType,
  ButtonBuilder, ButtonStyle,
  ChannelType,
} from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { generateId } from "../../utils/helpers.js";
import { createEmbed, successEmbed, errorEmbed } from "../../utils/embed.js";
import { logToChannel } from "../../utils/logChannel.js";

const BTN_STYLE: Record<string, ButtonStyle> = {
  Primary: ButtonStyle.Primary,
  Secondary: ButtonStyle.Secondary,
  Success: ButtonStyle.Success,
  Danger: ButtonStyle.Danger,
};

commands.set("admin", async (message) => {
  const guildId = message.guild!.id;
  const gd = getGuildData(guildId);
  const ts = gd.ticketSettings ?? {};

  // One-ticket-per-user check
  const existingChannelId = ts.openTickets?.[message.author.id];
  if (existingChannelId) {
    const existingCh = message.guild!.channels.cache.get(existingChannelId);
    if (existingCh) {
      return message.reply({ embeds: [errorEmbed(guildId, `لديك تذكرة مفتوحة بالفعل: <#${existingChannelId}>`)] });
    }
    // Stale entry — clean it up
    const cleanOpen = { ...(ts.openTickets ?? {}) };
    delete cleanOpen[message.author.id];
    updateGuildData(guildId, { ticketSettings: { ...ts, openTickets: cleanOpen } });
  }

  if (ts.blockedUsers?.includes(message.author.id)) {
    return message.reply({ embeds: [errorEmbed(guildId, "أنت محظور من إنشاء تذاكر.")] });
  }

  // Build categories list (structured preferred, fallback to legacy string array, then defaults)
  const structuredCats = ts.categories?.length ? ts.categories : null;
  const legacyCats = ts.ticketCategories?.length
    ? ts.ticketCategories.map(n => ({ id: generateId().slice(0, 6), name: n, emoji: "🎫" }))
    : null;
  const allCats = structuredCats ?? legacyCats ?? [
    { id: "g1", name: "دعم عام",    emoji: "🎫" },
    { id: "g2", name: "شكاوى",     emoji: "📩" },
    { id: "g3", name: "اقتراحات",  emoji: "💡" },
    { id: "g4", name: "أخرى",      emoji: "📋" },
  ];

  let selectedCat: typeof allCats[0] | null = null;

  if (ts.openStyle === "buttons") {
    const rows: ActionRowBuilder<ButtonBuilder>[] = [];
    let cur: ButtonBuilder[] = [];
    for (const cat of allCats.slice(0, 25)) {
      if (cur.length === 5) { rows.push(new ActionRowBuilder<ButtonBuilder>().addComponents(...cur)); cur = []; }
      if (rows.length >= 5) break;
      const btn = new ButtonBuilder()
        .setCustomId(`pick:${cat.id}`)
        .setLabel(cat.name.slice(0, 80))
        .setStyle(ButtonStyle.Secondary);
      if (cat.emoji) { try { btn.setEmoji(cat.emoji); } catch { /* skip */ } }
      cur.push(btn);
    }
    if (cur.length > 0) rows.push(new ActionRowBuilder<ButtonBuilder>().addComponents(...cur));

    const msg = await message.reply({
      embeds: [createEmbed(guildId, { title: "📩 فتح تذكرة جديدة", description: "اختر نوع التذكرة:" })],
      components: rows,
    });
    try {
      const i = await msg.awaitMessageComponent({ componentType: ComponentType.Button, time: 60000, filter: i => i.user.id === message.author.id });
      selectedCat = allCats.find(c => `pick:${c.id}` === i.customId) ?? null;
      await i.update({ embeds: [createEmbed(guildId, { title: "⏳ جاري الإنشاء..." })], components: [] });
    } catch {
      await msg.edit({ embeds: [errorEmbed(guildId, "انتهى الوقت أو حدث خطأ.")], components: [] });
      return;
    }
  } else {
    const select = new StringSelectMenuBuilder()
      .setCustomId("ticket_type_select")
      .setPlaceholder("اختر نوع التذكرة")
      .addOptions(allCats.slice(0, 25).map(cat => {
        const o: any = { label: cat.name.slice(0, 100), value: cat.id };
        if (cat.emoji) { try { o.emoji = cat.emoji; } catch { /* skip */ } }
        return o;
      }));

    const msg = await message.reply({
      embeds: [createEmbed(guildId, { title: "📩 فتح تذكرة جديدة", description: "اختر نوع التذكرة من القائمة:" })],
      components: [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(select)],
    });
    try {
      const i = await msg.awaitMessageComponent({ componentType: ComponentType.StringSelect, time: 60000, filter: i => i.user.id === message.author.id });
      selectedCat = allCats.find(c => c.id === i.values[0]) ?? null;
      await i.update({ embeds: [createEmbed(guildId, { title: "⏳ جاري الإنشاء..." })], components: [] });
    } catch {
      await msg.edit({ embeds: [errorEmbed(guildId, "انتهى الوقت أو حدث خطأ.")], components: [] });
      return;
    }
  }

  if (!selectedCat) return;

  const perms: any[] = [
    { id: message.guild!.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: message.author.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
    { id: message.client.user!.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] },
  ];
  if (ts.staffRoleId) {
    perms.push({ id: ts.staffRoleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
  }

  const safeName = selectedCat.name.slice(0, 12).toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "").replace(/-+/g, "-");
  const ticketName = `ticket-${safeName}-${generateId().slice(0, 4)}`;
  const topic = ts.categoryTopics?.[selectedCat.name] ?? `تذكرة [${selectedCat.name}] لـ ${message.author.tag}`;

  const ticket = await message.guild!.channels.create({
    name: ticketName,
    type: ChannelType.GuildText,
    parent: ts.categoryId ?? undefined,
    permissionOverwrites: perms,
    topic,
  });

  // Track open ticket for one-per-user enforcement
  updateGuildData(guildId, {
    ticketSettings: { ...ts, openTickets: { ...(ts.openTickets ?? {}), [message.author.id]: ticket.id } }
  });

  const closeBtn = new ButtonBuilder()
    .setCustomId(`ticket_close:${guildId}:${ticket.id}`)
    .setLabel(ts.closeButtonLabel ?? "🔒 إغلاق")
    .setStyle(BTN_STYLE[ts.closeButtonColor ?? "Danger"] ?? ButtonStyle.Danger);

  const claimBtn = new ButtonBuilder()
    .setCustomId(`ticket_claim:${guildId}:${ticket.id}`)
    .setLabel(ts.claimButtonLabel ?? "✋ استلام")
    .setStyle(BTN_STYLE[ts.claimButtonColor ?? "Primary"] ?? ButtonStyle.Primary);

  const btnRow = new ActionRowBuilder<ButtonBuilder>().addComponents(claimBtn, closeBtn);

  const openTitle = ts.openedEmbedTitle ?? `تذكرة — ${selectedCat.emoji ?? "🎫"} ${selectedCat.name}`;
  const openDesc = ts.openedEmbedDescription ?? "مرحباً! اشرح مشكلتك وسيتواصل معك فريق الدعم قريباً.";
  const ping = `${message.author}${ts.staffRoleId ? ` <@&${ts.staffRoleId}>` : ""}`;

  if (ts.messageStyle === "plain") {
    await ticket.send({ content: `${ping}\n**${openTitle}**\n${openDesc}`, components: [btnRow] });
  } else {
    await ticket.send({
      content: ping,
      embeds: [createEmbed(guildId, {
        title: openTitle,
        description: openDesc,
        fields: [
          { name: "العضو", value: `<@${message.author.id}>`, inline: true },
          { name: "الفئة", value: `${selectedCat.emoji ?? "🎫"} ${selectedCat.name}`, inline: true },
        ],
        timestamp: true,
      })],
      components: [btnRow],
    });
  }

  if (ts.logChannelId) {
    const logCh = message.guild!.channels.cache.get(ts.logChannelId);
    if (logCh?.isTextBased()) {
      await logCh.send({ embeds: [createEmbed(guildId, {
        title: "🎫 تذكرة جديدة أُنشئت",
        fields: [
          { name: "العضو", value: `${message.author.tag} (${message.author.id})`, inline: true },
          { name: "الفئة", value: `${selectedCat.emoji ?? "🎫"} ${selectedCat.name}`, inline: true },
          { name: "القناة", value: `<#${ticket.id}>`, inline: true },
        ],
        color: 0x5865f2,
        timestamp: true,
      })] }).catch(() => null);
    }
  }
  logToChannel(guildId, "tickets", createEmbed(guildId, {
    title: "🎫 تذكرة جديدة",
    fields: [
      { name: "العضو", value: `${message.author.tag} (${message.author.id})`, inline: true },
      { name: "الفئة", value: `${selectedCat.emoji ?? "🎫"} ${selectedCat.name}`, inline: true },
      { name: "القناة", value: `<#${ticket.id}>`, inline: true },
    ],
    color: 0x5865f2,
    timestamp: true,
  })).catch(() => null);

  await message.reply({ embeds: [successEmbed(guildId, `✅ تم إنشاء تذكرتك! <#${ticket.id}>`)] });
});
