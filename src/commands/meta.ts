import type { Command } from '../bot/context.ts';
import {
  helpEmbed, infoEmbed, userEmbed, leaderboardEmbed, parseLeaderboardType, LEADERBOARD_TYPES,
} from '../ui/embeds.ts';

const help: Command = {
  name: 'help',
  description: 'shows all commands',
  aliases: ['h', '?'],
  rateLimitMs: 10_000,
  run: async (ctx) => {
    // Imported lazily to avoid a cycle: registry -> meta -> registry.
    const { helpEntries } = await import('./registry.ts');
    await ctx.send({ embeds: helpEmbed(ctx.prefix, helpEntries()) });
  },
};

const info: Command = {
  name: 'info',
  description: 'shows the current number and target number',
  aliases: ['i', 'ls'],
  rateLimitMs: 2_500,
  run: async (ctx) => {
    const { embeds, files } = infoEmbed(ctx.store);
    await ctx.send({ embeds, files });
  },
};

const user: Command = {
  name: 'user',
  description: 'shows your statistics',
  aliases: ['u', 'stats'],
  run: async (ctx) => {
    const record = ctx.store.ensureUser(ctx.userId);
    const name = ctx.message.member?.displayName ?? ctx.message.author.username;
    await ctx.send({ embeds: userEmbed(record, name) });
  },
};

const leaderboard: Command = {
  name: 'leaderboard',
  description: `show leaderboard (\`leaderboard [${LEADERBOARD_TYPES.join('|')}]\`)`,
  rateLimitMs: 10_000,
  run: async (ctx) => {
    const rawType = ctx.args[0];
    const type = parseLeaderboardType(rawType);
    if (!type) {
      await ctx.reply(
        `Unknown leaderboard type \`${rawType ?? ''}\`. Valid types: ${LEADERBOARD_TYPES.map((t) => `\`${t}\``).join(', ')}.`,
      );
      return;
    }
    await ctx.send({ embeds: leaderboardEmbed(ctx.store, type) });
  },
};

const ping: Command = {
  name: 'ping',
  description: 'Pong!',
  run: async (ctx) => {
    await ctx.message.react('☑');
  },
};

export const metaCommands: readonly Command[] = [help, info, user, leaderboard, ping];
