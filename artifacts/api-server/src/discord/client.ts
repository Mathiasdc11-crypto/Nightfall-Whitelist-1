/**
 * Discord client setup.
 * Creates the Client, registers all event handlers, and exports startBot().
 */

import { Client, Events, GatewayIntentBits } from "discord.js";
import { config } from "./config";
import { handleGuildMemberAdd } from "./events/guildMemberAdd";
import { handleMessageCreate } from "./events/messageCreate";
import { logger } from "../lib/logger";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

// ── Ready ─────────────────────────────────────────────────────────────────────
client.once(Events.ClientReady, (c) => {
  logger.info({ tag: c.user.tag }, "Discord bot logged in");
});

// ── New member joined ─────────────────────────────────────────────────────────
client.on(Events.GuildMemberAdd, (member) => {
  handleGuildMemberAdd(member).catch((err) => {
    logger.error({ err }, "Unhandled error in guildMemberAdd");
  });
});

// ── Message received ──────────────────────────────────────────────────────────
client.on(Events.MessageCreate, (message) => {
  handleMessageCreate(message).catch((err) => {
    logger.error({ err }, "Unhandled error in messageCreate");
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
export function startBot(): void {
  if (!config.token) {
    logger.warn("DISCORD_BOT_TOKEN not set — Discord bot will not start");
    return;
  }
  if (!config.wlChannelId) {
    logger.warn("WL_CHANNEL_ID not set — WL whitelisting will not work");
  }
  if (!config.welcomeChannelId) {
    logger.warn("WELCOME_CHANNEL_ID not set — welcome messages will not be sent");
  }

  client.login(config.token).catch((err) => {
    logger.error({ err }, "Discord bot failed to login");
  });
}
