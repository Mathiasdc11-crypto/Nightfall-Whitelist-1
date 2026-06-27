/**
 * Slash command: /wl
 * Whitelists the user who runs the command.
 * Does NOT require Message Content Intent — works out of the box.
 */

import {
  type ChatInputCommandInteraction,
  type Guild,
  SlashCommandBuilder,
} from "discord.js";
import { config } from "../config";
import { logger } from "../../lib/logger";

export const wlCommand = new SlashCommandBuilder()
  .setName("wl")
  .setDescription("Get whitelisted to Nightfall RZ!");

export async function handleWlCommand(
  interaction: ChatInputCommandInteraction,
): Promise<void> {
  const guild: Guild | null = interaction.guild;
  if (!guild) {
    await interaction.reply({
      content: "This command can only be used inside a server.",
      ephemeral: true,
    });
    return;
  }

  // Restrict to the configured WL channel if one is set
  if (config.wlChannelId && interaction.channelId !== config.wlChannelId) {
    await interaction.reply({
      content: `❌ Please use this command in <#${config.wlChannelId}>.`,
      ephemeral: true,
    });
    return;
  }

  try {
    // Find or auto-create the Whitelisted role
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

    const member = await guild.members.fetch(interaction.user.id);

    if (member.roles.cache.has(role.id)) {
      await interaction.reply({
        content: "✅ You're already whitelisted!",
        ephemeral: true,
      });
      return;
    }

    await member.roles.add(role, "Whitelisted via /wl command");

    await interaction.reply(
      `🎉 <@${interaction.user.id}> You're officially whitelisted to Nightfall RZ!`,
    );

    logger.info(
      { userId: interaction.user.id, username: interaction.user.username },
      "User whitelisted via /wl slash command",
    );
  } catch (err) {
    logger.error({ err }, "Failed to process /wl command");
    await interaction.reply({
      content: "❌ Something went wrong. Please contact an admin.",
      ephemeral: true,
    });
  }
}
