import { Bot } from "grammy";

export interface BotConfig {
  token: string;
  apiBaseUrl: string;
  webAppUrl: string;
}

export function createBot(config: BotConfig): Bot {
  const bot = new Bot(config.token);

  bot.command("start", async (ctx) => {
    await ctx.reply(
      "Welcome to Argus.\n\nPick a mandate, deposit, watch agents compete — every move attested by hardware.",
      {
        reply_markup: {
          inline_keyboard: [
            [
              { text: "Open Argus Lite", web_app: { url: config.webAppUrl } },
            ],
          ],
        },
      },
    );
  });

  bot.command("attest", async (ctx) => {
    const arg = ctx.match.trim();
    if (!arg) {
      await ctx.reply("Usage: /attest <decision_id>");
      return;
    }
    await ctx.reply(`Looking up attestation ${arg}...`);
  });

  return bot;
}
