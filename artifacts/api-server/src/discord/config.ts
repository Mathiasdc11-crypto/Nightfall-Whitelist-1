/**
 * Central configuration for the Nightfall RZ Discord bot.
 * All configurable values are read from environment variables.
 *
 * Environment variables (set in Replit Secrets / .env):
 *   DISCORD_BOT_TOKEN    — your bot token from the Discord Developer Portal
 *   WL_CHANNEL_ID        — channel ID where users type "WL" to get whitelisted
 *   WELCOME_CHANNEL_ID   — channel ID where the welcome embed is sent on member join
 *   NIGHTFALL_ROLE_ID    — role ID for the default "Nightfall RZ" member role
 *   THUMBNAIL_URL        — (optional) direct image URL for the welcome embed thumbnail;
 *                          leave unset to use the guild's own server icon automatically
 */

export const config = {
  token: process.env["DISCORD_BOT_TOKEN"] ?? "",

  // Channel where users type "WL" to be whitelisted
  wlChannelId: process.env["WL_CHANNEL_ID"] ?? "",

  // Channel where the welcome embed is posted when a new member joins
  welcomeChannelId: process.env["WELCOME_CHANNEL_ID"] ?? "",

  // Role ID for the default "Nightfall RZ" member role granted on join
  nightfallRoleId: process.env["NIGHTFALL_ROLE_ID"] ?? "",

  // Optional logo URL for the welcome embed thumbnail
  thumbnailUrl: process.env["THUMBNAIL_URL"] ?? null,

  // Embed accent color — Dark Purple
  embedColor: 0x6a0dad as const,

  // Name used when auto-creating the Whitelisted role if it doesn't exist
  whitelistedRoleName: "Whitelisted",
} as const;
