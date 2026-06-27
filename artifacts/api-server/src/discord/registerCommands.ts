/**
 * Registers slash commands with Discord's API.
 * Called once on bot startup — Discord caches them globally.
 */

import { REST, Routes } from "discord.js";
import { wlCommand } from "./commands/wl";
import { config } from "./config";
import { logger } from "../lib/logger";

export async function registerSlashCommands(clientId: string): Promise<void> {
  const rest = new REST().setToken(config.token);

  const commands = [wlCommand.toJSON()];

  try {
    logger.info("Registering slash commands with Discord...");
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    logger.info({ count: commands.length }, "Slash commands registered");
  } catch (err) {
    logger.error({ err }, "Failed to register slash commands");
  }
}
