import {
  Client,
  GatewayIntentBits,
  Events,
  ChannelType,
  type Message,
  type Guild,
  type GuildMember,
} from "discord.js";
import { logger } from "./lib/logger";

const WL_CHANNEL_ID = process.env["WL_CHANNEL_ID"] ?? "";
const DISCORD_BOT_TOKEN = process.env["DISCORD_BOT_TOKEN"] ?? "";
const WHITELISTED_ROLE_NAME = "Whitelisted";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

client.once(Events.ClientReady, (c) => {
  logger.info({ tag: c.user.tag }, "Discord bot logged in");
});

client.on(Events.MessageCreate, async (message: Message) => {
  if (message.author.bot) return;
  if (message.channelId !== WL_CHANNEL_ID) return;
  if (message.content.trim().toUpperCase() !== "WL") return;

  const guild: Guild | null = message.guild;
  if (!guild) return;

  try {
    let role = guild.roles.cache.find((r) => r.name === WHITELISTED_ROLE_NAME);
    if (!role) {
      role = await guild.roles.create({
        name: WHITELISTED_ROLE_NAME,
        reason: "Auto-created for Nightfall RZ whitelist",
      });
      logger.info({ roleId: role.id }, "Created Whitelisted role");
    }

    const member: GuildMember = await guild.members.fetch(message.author.id);

    await message.react("✅");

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

    await member.roles.add(role, "Whitelisted via WL command");

    logger.info(
      { userId: message.author.id, username: message.author.username },
      "User whitelisted",
    );
  } catch (err) {
    logger.error({ err }, "Failed to process WL command");
  }
});

export function startBot(): void {
  if (!DISCORD_BOT_TOKEN) {
    logger.warn("DISCORD_BOT_TOKEN not set — Discord bot will not start");
    return;
  }
  if (!WL_CHANNEL_ID) {
    logger.warn("WL_CHANNEL_ID not set — Discord bot will not start");
    return;
  }

  client.login(DISCORD_BOT_TOKEN).catch((err) => {
    logger.error({ err }, "Discord bot failed to login");
  });
}
