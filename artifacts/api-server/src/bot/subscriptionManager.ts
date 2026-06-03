import { Client, GatewayIntentBits } from "discord.js";
import { getSubscriptionsData, updateSubscription, getGuildData } from "./data.js";
import { logger } from "../lib/logger.js";
import { setupColorChannel } from "./events/guildEvents.js";

const botClients = new Map<string, Client>();

const INTENTS = [
  GatewayIntentBits.Guilds,
  GatewayIntentBits.GuildMembers,
  GatewayIntentBits.GuildBans,
  GatewayIntentBits.GuildMessages,
  GatewayIntentBits.GuildMessageReactions,
  GatewayIntentBits.GuildVoiceStates,
  GatewayIntentBits.GuildInvites,
  GatewayIntentBits.MessageContent,
];

async function startSubBot(subId: string, token: string): Promise<boolean> {
  const existing = botClients.get(subId);
  if (existing) {
    try { existing.destroy(); } catch { /* ignore */ }
    botClients.delete(subId);
  }
  const bot = new Client({ intents: INTENTS });
  try {
    await bot.login(token);
    botClients.set(subId, bot);
    logger.info({ subId }, "Subscription bot connected");

    // Restore color channel loops for all guilds this bot is in
    bot.once("ready", () => {
      for (const [guildId] of bot.guilds.cache) {
        try {
          const gd = getGuildData(guildId);
          if (gd.colorSystemEnabled && gd.colorChannelId) {
            setupColorChannel(guildId, gd.colorChannelId, bot);
          }
        } catch { /* ignore */ }
      }
    });

    return true;
  } catch (err) {
    logger.warn({ subId, err }, "Subscription bot login failed");
    try { bot.destroy(); } catch { /* ignore */ }
    return false;
  }
}

export async function initSubscriptionBots(): Promise<void> {
  const data = getSubscriptionsData();
  const active = data.subscriptions.filter(s => s.active && s.botToken);
  if (active.length) logger.info(`Starting ${active.length} subscription bots`);
  for (const sub of active) {
    if (sub.botToken) await startSubBot(sub.id, sub.botToken);
  }
}

export function getSubscriptionClient(subId: string): Client | null {
  return botClients.get(subId) ?? null;
}

export function getClientByGuildAndUser(userId: string, guildId: string): Client | null {
  const data = getSubscriptionsData();
  const now = new Date();
  const userSubs = data.subscriptions.filter(
    s => s.ownerId === userId && s.active && new Date(s.endDate) > now
  );
  for (const sub of userSubs) {
    const client = botClients.get(sub.id);
    if (client?.guilds.cache.has(guildId)) return client;
  }
  return null;
}

export function isTokenInUse(token: string, excludeSubId?: string): boolean {
  const data = getSubscriptionsData();
  return data.subscriptions.some(s => s.botToken === token && s.id !== excludeSubId);
}

export async function setSubscriptionBotToken(
  subId: string,
  token: string
): Promise<{ ok: boolean; error?: string }> {
  if (isTokenInUse(token, subId)) {
    return { ok: false, error: "هذا التوكن مستخدم في اشتراك آخر" };
  }
  const ok = await startSubBot(subId, token);
  if (!ok) return { ok: false, error: "التوكن غير صالح أو منتهي الصلاحية" };
  updateSubscription(subId, { botToken: token });
  return { ok: true };
}

export function getUserSubGuilds(userId: string): Array<{
  subscriptionId: string;
  guilds: Array<{ id: string; name: string; icon: string | null; memberCount: number; ownerId: string }>;
}> {
  const data = getSubscriptionsData();
  const now = new Date();
  const userSubs = data.subscriptions.filter(
    s => s.ownerId === userId && s.active && new Date(s.endDate) > now
  );
  const result: ReturnType<typeof getUserSubGuilds> = [];
  for (const sub of userSubs) {
    const client = botClients.get(sub.id);
    if (!client) continue;
    result.push({
      subscriptionId: sub.id,
      guilds: client.guilds.cache.map(g => ({
        id: g.id, name: g.name, icon: g.icon,
        memberCount: g.memberCount, ownerId: g.ownerId,
      })),
    });
  }
  return result;
}

export async function restartSubBotForGuild(userId: string, guildId: string): Promise<boolean> {
  const data = getSubscriptionsData();
  const now = new Date();
  const sub = data.subscriptions.find(
    s => s.ownerId === userId && s.active && new Date(s.endDate) > now && s.botToken &&
    botClients.get(s.id)?.guilds.cache.has(guildId)
  );
  if (!sub?.botToken) return false;
  return startSubBot(sub.id, sub.botToken);
}

/** Returns the ownerId (Discord user ID) of the subscription that owns this guild, or null */
export function getSubscriptionOwnerForGuild(guildId: string): string | null {
  for (const [subId, bot] of botClients.entries()) {
    if (bot.guilds.cache.has(guildId)) {
      const data = getSubscriptionsData();
      const sub = data.subscriptions.find(s => s.id === subId);
      return sub?.ownerId ?? null;
    }
  }
  return null;
}

export function getSubBotStatus(subId: string): {
  connected: boolean; guilds: number; username?: string; ping?: number;
  userId?: string; avatar?: string | null; banner?: string | null;
} {
  const client = botClients.get(subId);
  if (!client?.user) return { connected: false, guilds: 0 };
  return {
    connected: true,
    guilds: client.guilds.cache.size,
    username: client.user.username,
    ping: client.ws.ping,
    userId: client.user.id,
    avatar: client.user.avatar ?? null,
    banner: (client.user as any).banner ?? null,
  };
}
