/**
 * Event: guildMemberAdd
 * Fires when a new member joins the Discord server.
 *
 * Actions:
 *  1. Sends a welcome embed to the configured welcome channel.
 *  2. Grants the new member the "Nightfall RZ" default role.
 */

import { EmbedBuilder, type GuildMember, type TextChannel } from "discord.js";
import { config } from "../config";
import { logger } from "../../lib/logger";

export async function handleGuildMemberAdd(member: GuildMember): Promise<void> {
  const { guild } = member;

  // ── 1. Grant the Nightfall RZ default role ─────────────────────────────────
  if (config.nightfallRoleId) {
    const role = guild.roles.cache.get(config.nightfallRoleId);
    if (!role) {
      logger.error(
        { roleId: config.nightfallRoleId, guildId: guild.id },
        "Nightfall RZ role not found — check NIGHTFALL_ROLE_ID",
      );
    } else {
      try {
        await member.roles.add(role, "Default Nightfall RZ member role");
        logger.info(
          { userId: member.id, username: member.user.username, roleId: role.id },
          "Granted Nightfall RZ role to new member",
        );
      } catch (err) {
        logger.error({ err, userId: member.id }, "Failed to grant Nightfall RZ role");
      }
    }
  }

  // ── 2. Send the welcome embed ───────────────────────────────────────────────
  if (!config.welcomeChannelId) {
    logger.warn("WELCOME_CHANNEL_ID not set — skipping welcome message");
    return;
  }

  const channel = guild.channels.cache.get(config.welcomeChannelId) as
    | TextChannel
    | undefined;

  if (!channel) {
    logger.error(
      { channelId: config.welcomeChannelId },
      "Welcome channel not found — check WELCOME_CHANNEL_ID",
    );
    return;
  }

  // Use THUMBNAIL_URL if set, otherwise fall back to the guild's server icon
  const thumbnail =
    config.thumbnailUrl ?? guild.iconURL({ size: 256 }) ?? null;

  const embed = new EmbedBuilder()
    .setTitle("🌙 Welcome to Nightfall RZ")
    .setColor(config.embedColor)
    .setDescription(
      [
        `✅ Welcome, <@${member.id}>, to **Nightfall RZ**!\n`,
        "We're excited to have you join our community.\n",
        "📜 Please read the rules.",
        "🎮 Enjoy the server.",
        "💬 Join the conversation and have fun.",
        "🚗 We hope you enjoy your experience!",
      ].join("\n"),
    )
    .setFooter({ text: "Nightfall RZ • Welcome to the Community" })
    .setTimestamp();

  if (thumbnail) {
    embed.setThumbnail(thumbnail);
  }

  try {
    await channel.send({ content: `<@${member.id}>`, embeds: [embed] });
    logger.info(
      { userId: member.id, username: member.user.username },
      "Welcome embed sent",
    );
  } catch (err) {
    logger.error({ err, userId: member.id }, "Failed to send welcome embed");
  }
}
