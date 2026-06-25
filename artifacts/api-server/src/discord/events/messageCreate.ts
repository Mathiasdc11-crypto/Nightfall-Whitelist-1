/**
 * Event: messageCreate
 * Listens for "WL" in the configured whitelist channel.
 *
 * Actions:
 *  1. React with ✅
 *  2. Send a confirmation message mentioning the user
 *  3. Grant the "Whitelisted" role (auto-creates it if missing)
 */

import { ChannelType, type Message } from "discord.js";
import { config } from "../config";
import { logger } from "../../lib/logger";

export async function handleMessageCreate(message: Message): Promise<void> {
  // Ignore bots, wrong channels, and anything that isn't exactly "WL"
  if (message.author.bot) return;
  if (message.channelId !== config.wlChannelId) return;
  if (message.content.trim().toUpperCase() !== "WL") return;

  const guild = message.guild;
  if (!guild) return;

  try {
    // Find or create the Whitelisted role
    let role = guild.roles.cache.find(
      (r) => r.name === config.whitelistedRoleName,
    );
    if (!role) {
      role = await guild.roles.create({
        name: config.whitelistedRoleName,
        reason: "Auto-created for Nightfall RZ whitelist",
      });
      logger.info({ roleId: role.id }, "Created Whitelisted role");
    }

    const member = await guild.members.fetch(message.author.id);

    // 1. React ✅
    await message.react("✅");

    // 2. Send confirmation (only in text-based guild channels)
    if (
      message.channel.type === ChannelType.GuildText ||
      message.channel.type === ChannelType.GuildAnnouncement ||
      message.channel.type === ChannelType.PublicThread ||
      message.channel.type === ChannelType.PrivateThread
    ) {
      await message.channel.send(
        `🎉 <@${message.author.id}> You're officially whitelisted to Nightfall RZ!`,
      );
    }

    // 3. Assign role
    await member.roles.add(role, "Whitelisted via WL command");

    logger.info(
      { userId: message.author.id, username: message.author.username },
      "User whitelisted",
    );
  } catch (err) {
    logger.error({ err }, "Failed to process WL command");
  }
}
