import {
  PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  ComponentType, EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle,
} from "discord.js";
import { commands } from "../../client.js";
import { getGuildData, updateGuildData } from "../../data.js";
import { errorEmbed, successEmbed, createEmbed } from "../../utils/embed.js";

function buildTsEmbed(guildId: string) {
  const gd = getGuildData(guildId);
  const ts = gd.ticketSettings ?? {};
  const cats = ts.categories?.map(c => `${c.emoji ?? "🎫"} ${c.name}`).join("\n") || "Not set";
  const ticketImage = ts.ticketImage ?? "Not set";
  const logChannel = ts.logChannelId ? `<#${ts.logChannelId}>` : "Not set";
  const receptionChannel = ts.receptionChannelId
    ? `<#${ts.receptionChannelId}>`
    : "Not set";

  return new EmbedBuilder()
    .setTitle("لوحة التحكم بإعدادات التكت")
    .setDescription(
      `مرحباً بك في لوحة التحكم الخاصة بإعدادات التكت. استخدم الأزرار أدناه للتحكم في الإعدادات المختلفة:\nاي استفسار او مساعدة قم بالتوجه الى الدعم الفني للمتجر`
    )
    .addFields(
      { name: "الكاتجوري :", value: cats, inline: false },
      { name: "الصورة المحددة :", value: typeof ticketImage === "string" && ticketImage !== "Not set" ? ticketImage : "Not set", inline: false },
      { name: "لوق حذف التيكت :", value: logChannel, inline: false },
      { name: "شات استلام التيكت :", value: receptionChannel, inline: false },
    )
    .setColor(0x5865f2)
    .setTimestamp();
}

function buildTsRows() {
  const r1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId("ts_set_category").setLabel("تحديد الكتاجوري").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("ts_set_image").setLabel("تحديد صورة التيكت").setStyle(ButtonStyle.Secondary),
  );
  const r2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId("ts_set_log").setLabel("تحديد لوق التيكت").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("ts_set_reception").setLabel("تحديد شات استلام التكت").setStyle(ButtonStyle.Secondary),
  );
  const r3 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId("ts_set_emojis").setLabel("تحديد ايموجيات الفئات").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("ts_set_receiver").setLabel("تحديد من يستلم التيكت").setStyle(ButtonStyle.Secondary),
  );
  const r4 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId("ts_add_category").setLabel("اضافه فئه جديدة").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId("ts_remove_category").setLabel("حذف فئة موجودة").setStyle(ButtonStyle.Danger),
  );
  const r5 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId("ts_set_topics").setLabel("تحديد مواضيع الفئات").setStyle(ButtonStyle.Primary),
  );
  return [r1, r2, r3, r4, r5];
}

commands.set("tsettings", async (message) => {
  const guildId = message.guild!.id;
  if (!message.member!.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return message.reply({ embeds: [errorEmbed(guildId, "ليس لديك صلاحية.")] });
  }

  const embed = buildTsEmbed(guildId);
  const rows = buildTsRows();
  const msg = await message.reply({ embeds: [embed], components: rows });

  const collector = msg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 300000,
    filter: i => i.user.id === message.author.id,
  });

  collector.on("collect", async (interaction) => {
    const id = interaction.customId;
    const gd = getGuildData(guildId);
    const ts = gd.ticketSettings ?? {};

    if (id === "ts_set_category") {
      const modal = new ModalBuilder().setCustomId("ts_modal_category").setTitle("تحديد الكاتيجوري");
      modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("category_id").setLabel("ايدي الكاتيجوري (Category ID)").setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder("123456789012345678"),
      ));
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const catId = submit.fields.getTextInputValue("category_id").trim();
      const channel = message.guild!.channels.cache.get(catId);
      if (!channel) {
        await submit.reply({ embeds: [errorEmbed(guildId, "الكاتيجوري غير موجودة.")], ephemeral: true });
        return;
      }
      updateGuildData(guildId, { ticketSettings: { ...ts, categoryId: catId } });
      await submit.reply({ embeds: [successEmbed(guildId, `تم تحديد الكاتيجوري: **${channel.name}**`)], ephemeral: true });
    }

    else if (id === "ts_set_image") {
      const modal = new ModalBuilder().setCustomId("ts_modal_image").setTitle("تحديد صورة التيكت");
      modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("image_url").setLabel("رابط الصورة (URL)").setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder("https://example.com/ticket.png"),
      ));
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const imageUrl = submit.fields.getTextInputValue("image_url").trim();
      updateGuildData(guildId, { ticketSettings: { ...ts, ticketImage: imageUrl } });
      await submit.reply({ embeds: [successEmbed(guildId, "تم تحديد صورة التيكت.")], ephemeral: true });
    }

    else if (id === "ts_set_log") {
      const modal = new ModalBuilder().setCustomId("ts_modal_log").setTitle("تحديد لوق التيكت");
      modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("log_channel_id").setLabel("ايدي قناة اللوق").setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder("123456789012345678"),
      ));
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const chId = submit.fields.getTextInputValue("log_channel_id").trim();
      if (!message.guild!.channels.cache.has(chId)) {
        await submit.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")], ephemeral: true });
        return;
      }
      updateGuildData(guildId, { ticketSettings: { ...ts, logChannelId: chId } });
      await submit.reply({ embeds: [successEmbed(guildId, `تم تحديد قناة اللوق: <#${chId}>`)], ephemeral: true });
    }

    else if (id === "ts_set_reception") {
      const modal = new ModalBuilder().setCustomId("ts_modal_reception").setTitle("تحديد شات استلام التكت");
      modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("reception_id").setLabel("ايدي الشات").setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder("123456789012345678"),
      ));
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const chId = submit.fields.getTextInputValue("reception_id").trim();
      if (!message.guild!.channels.cache.has(chId)) {
        await submit.reply({ embeds: [errorEmbed(guildId, "القناة غير موجودة.")], ephemeral: true });
        return;
      }
      updateGuildData(guildId, { ticketSettings: { ...ts, receptionChannelId: chId } });
      await submit.reply({ embeds: [successEmbed(guildId, `تم تحديد شات الاستلام: <#${chId}>`)], ephemeral: true });
    }

    else if (id === "ts_set_emojis") {
      const modal = new ModalBuilder().setCustomId("ts_modal_emojis").setTitle("تحديد ايموجيات الفئات");
      modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("emojis_text").setLabel("اسم الفئة | الايموجي (سطر لكل فئة)").setStyle(TextInputStyle.Paragraph).setRequired(true).setPlaceholder("دعم | 🎫\nشكاوى | 📩"),
      ));
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const text = submit.fields.getTextInputValue("emojis_text");
      const entries = text.split("\n").map(l => {
        const [name, emoji] = l.split("|").map(s => s.trim());
        return { name: name ?? "", emoji: emoji ?? "🎫" };
      }).filter(e => e.name);
      const currentCats = ts.categories ?? [];
      const updatedCats = currentCats.map(cat => {
        const entry = entries.find(e => e.name === cat.name);
        return entry ? { ...cat, emoji: entry.emoji } : cat;
      });
      updateGuildData(guildId, { ticketSettings: { ...ts, categories: updatedCats } });
      await submit.reply({ embeds: [successEmbed(guildId, "تم تحديث ايموجيات الفئات.")], ephemeral: true });
    }

    else if (id === "ts_set_receiver") {
      const modal = new ModalBuilder().setCustomId("ts_modal_receiver").setTitle("تحديد من يستلم التيكت");
      modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("staff_role_id").setLabel("ايدي رتبة الدعم (Staff Role ID)").setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder("123456789012345678"),
      ));
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const roleId = submit.fields.getTextInputValue("staff_role_id").trim();
      if (!message.guild!.roles.cache.has(roleId)) {
        await submit.reply({ embeds: [errorEmbed(guildId, "الرتبة غير موجودة.")], ephemeral: true });
        return;
      }
      updateGuildData(guildId, { ticketSettings: { ...ts, staffRoleId: roleId } });
      await submit.reply({ embeds: [successEmbed(guildId, `تم تحديد رتبة الاستلام: <@&${roleId}>`)], ephemeral: true });
    }

    else if (id === "ts_add_category") {
      const modal = new ModalBuilder().setCustomId("ts_modal_add_cat").setTitle("إضافة فئة جديدة");
      modal.addComponents(
        new ActionRowBuilder<TextInputBuilder>().addComponents(
          new TextInputBuilder().setCustomId("cat_name").setLabel("اسم الفئة").setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder("مثال: دعم فني"),
        ),
        new ActionRowBuilder<TextInputBuilder>().addComponents(
          new TextInputBuilder().setCustomId("cat_emoji").setLabel("الايموجي (اختياري)").setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder("🎫"),
        ),
      );
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const catName = submit.fields.getTextInputValue("cat_name").trim();
      const catEmoji = submit.fields.getTextInputValue("cat_emoji").trim() || "🎫";
      const cats = [...(ts.categories ?? [])];
      if (cats.find(c => c.name === catName)) {
        await submit.reply({ embeds: [errorEmbed(guildId, "هذه الفئة موجودة بالفعل.")], ephemeral: true });
        return;
      }
      const newId = Math.random().toString(36).slice(2, 8);
      cats.push({ id: newId, name: catName, emoji: catEmoji });
      updateGuildData(guildId, { ticketSettings: { ...ts, categories: cats } });
      await submit.reply({ embeds: [successEmbed(guildId, `تم إضافة الفئة **${catEmoji} ${catName}**`)], ephemeral: true });
    }

    else if (id === "ts_remove_category") {
      const modal = new ModalBuilder().setCustomId("ts_modal_remove_cat").setTitle("حذف فئة موجودة");
      modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("cat_name_remove").setLabel("اسم الفئة للحذف").setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder("اسم الفئة..."),
      ));
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const catName = submit.fields.getTextInputValue("cat_name_remove").trim();
      const cats = (ts.categories ?? []).filter(c => c.name !== catName);
      if (cats.length === (ts.categories ?? []).length) {
        await submit.reply({ embeds: [errorEmbed(guildId, "الفئة غير موجودة.")], ephemeral: true });
        return;
      }
      updateGuildData(guildId, { ticketSettings: { ...ts, categories: cats } });
      await submit.reply({ embeds: [successEmbed(guildId, `تم حذف الفئة **${catName}**`)], ephemeral: true });
    }

    else if (id === "ts_set_topics") {
      const modal = new ModalBuilder().setCustomId("ts_modal_topics").setTitle("تحديد مواضيع الفئات");
      modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("topics_text").setLabel("اسم الفئة | الموضوع (سطر لكل فئة)").setStyle(TextInputStyle.Paragraph).setRequired(true).setPlaceholder("دعم | مواضيع الدعم الفني\nشكاوى | تقديم الشكاوى"),
      ));
      await interaction.showModal(modal);
      const submit = await interaction.awaitModalSubmit({ time: 120000 }).catch(() => null);
      if (!submit) return;
      const text = submit.fields.getTextInputValue("topics_text");
      const topics: Record<string, string> = {};
      for (const line of text.split("\n")) {
        const [name, topic] = line.split("|").map(s => s.trim());
        if (name && topic) topics[name] = topic;
      }
      updateGuildData(guildId, { ticketSettings: { ...ts, categoryTopics: topics } });
      await submit.reply({ embeds: [successEmbed(guildId, "تم تحديث مواضيع الفئات.")], ephemeral: true });
    }

    const updatedEmbed = buildTsEmbed(guildId);
    await msg.edit({ embeds: [updatedEmbed], components: buildTsRows() }).catch(() => null);
  });

  collector.on("end", () => {
    msg.edit({ components: [] }).catch(() => null);
  });
});
