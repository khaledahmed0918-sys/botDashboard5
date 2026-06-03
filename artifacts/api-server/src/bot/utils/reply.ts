import type { Message } from "discord.js";
import type { EmbedBuilder } from "discord.js";

// Workaround for TS narrowing: message.channel.send exists on all text-based channels
// but TS can't prove it for PartialGroupDMChannel. Use as any to bypass.
export async function send(message: Message, options: { embeds?: EmbedBuilder[]; content?: string; components?: unknown[]; files?: unknown[] }): Promise<void> {
  await (message.channel as any).send(options);
}

export async function reply(message: Message, options: { embeds?: EmbedBuilder[]; content?: string; components?: unknown[] }): Promise<void> {
  await message.reply(options as any);
}
