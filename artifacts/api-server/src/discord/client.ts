/**
 * Discord client setup.
 * Creates the Client, registers all event handlers, and exports startBot().
 */

import { Client, Events, GatewayIntentBits, type Interaction } from "discord.js";
import { config } from "./config";
import { handleGuildMemberAdd } from "./events/guildMemberAdd";
import { handleMessageCreate } from "./events/messageCreate";
import { handleWlCommand } from "./commands/wl";
import { registerSlashCommands } from "./registerCommands";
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
  // Register slash commands as soon as the bot is ready
  registerSlashCommands(c.user.id).catch((err) => {
    logger.error({ err }, "Failed to register slash commands on ready");
  });
});

// ── Slash commands ────────────────────────────────────────────────────────────
client.on(Events.InteractionCreate, async (interaction: Interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "wl") {
    await handleWlCommand(interaction).catch((err) => {
      logger.error({ err }, "Unhandled error in /wl command");
    });
  }
});

// ── New member joined ─────────────────────────────────────────────────────────
client.on(Events.GuildMemberAdd, (member) => {
  handleGuildMemberAdd(member).catch((err) => {
    logger.error({ err }, "Unhandled error in guildMemberAdd");
  });
});

// ── Message received (requires Message Content Intent in Discord portal) ───────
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
  if (!config.welcomeChannelId) {
    logger.warn("WELCOME_CHANNEL_ID not set — welcome messages will not be sent");
  }

  client.login(config.token).catch((err) => {
    logger.error({ err }, "Discord bot failed to login");
  });
}
