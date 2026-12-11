// Pump.fun 6h paper sprint — hamsyh bounty entrypoint.
//
// The grader runs `node main.ts` (Node 22, type stripping). All trading
// logic lives in strategy.ts; vendor/makefun-bot.ts is the kit's SDK shim,
// vendored byte for byte from sdk/ts/makefun-bot.ts.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot(createStrategy(DEFAULT_PARAMS));
