# The economy, and why

**Rule one: nobody has to pay.** The test player wins all 200 levels with coins from playing only. Money and ads save time or add looks.

## Two kinds of money
- **Coins** come from playing and make slingshots and Dani stronger. There is always something to buy: about one upgrade every two wins, never more than a few wins apart.
- **Gems** are rare: about 25 a day for playing, 7 to 15 more with ads. They pay for powers, standing up again, coin heaps and stone trails. The trails (800 gems in all) are the long goal, and each one adds 3% coins for ever.

The first version gave 54 to 72 gems a day while the smallest pack holds 80, so nobody had a reason to buy.

## Ads
- **Wanted ads** are the main source: double coins after a win, stand up after a loss, one more chest, one more power before a fight, gems. Each says what it gives and has a daily limit where it could be overused.
- **Forced ads**: only after a win, every third one, from level 9, never in the first three minutes, never within three minutes of another ad. Never after a loss: that is when people leave.

## Against getting tired
- After two losses at a level Dani helps: +10% power and wall, then +20%, up to +40%. After the fourth loss the level can be skipped with an ad.
- The first win of a day pays double. A free chest every 4 hours shows what is inside.
- No energy, no waiting to play, no random boxes for money, no false countdowns.

## What is sold
Starter chest (shown once, after the level 10 boss), double coins, no forced ads, the piggy bank (fills with every win, about 10 days until full) and gems.

`node tools/sim.js 0.6 4 > /tmp/sim.txt; node tools/economy.js /tmp/sim.txt` prints all of this again after a change of numbers. The purchase part of its income table is a guess until real players show it.
