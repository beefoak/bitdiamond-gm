# BitDiamond GM

A browser game about running a baseball club in any year from 1876 to 2027, and as far past that as you like. Pixel graphics, plain HTML, CSS and JavaScript, no build step and no accounts.

## Play

**[Play it in your browser](https://beefoak.github.io/bitdiamond-gm/)**

To run it on your own machine, serve the folder and open it:

    python -m http.server 8000

Then go to http://localhost:8000. Saves live in the browser (three slots). Export a save to a file from Settings & names to keep a copy or move it to another machine.

## What is in it

- **Any starting year.** The league, clubs, schedule, rules, rosters and money fit the year. History before your start is simulated, so the record book is full on day one.
- **Your club, your names.** Clubs stand in for real ones. Change any name, short name or colors at the start or later.
- **Farm system.** Working agreements, owned farm clubs, development plans, options, the 40-man list and Rule 5, each from the year it existed.
- **Positions and development.** Move any player to a new main position or teach him a second one. His tools decide how good he can be there, and drills and games teach him the rest. The Development page tracks everyone's progress month by month.
- **Lineups.** Your manager sets them until you change something; then the batting order, positions, rotation and bullpen are yours, against righties and lefties.
- **Scouting.** Scouts have eyes for hitters, pitchers or makeup, home regions and assignments. You see ranges, not true ratings, and they narrow with more looks.
- **Prospect profiles.** Tool grades now and at peak, risk, background, written reports, and a look back at how the reports turned out.
- **Front office.** Contracts, trades, waivers, free agency, arbitration, the amateur draft and luxury tax arrive when they did in real life.
- **Player bonuses.** Optional, per player and per year: awards, titles, club winning percentage, milestones by position, and league or franchise records. Your staff writes modest ones if you never touch them. Turn that off in Settings.
- **Games.** Watch at 1x to 40x or highlights only, and call steals, bunts, pinch hitters and pitching changes.
- **Sortable tables.** Click any column heading to sort players by it; click again to reverse.
- **Help.** Questions and answers on every part of the game, and a glossary, with search. Point at a column heading to see what it means.
- **History.** Season and career records, awards, a Hall of Fame you vote for, franchise histories and your own career.

Two options at the start: *Timeline* (clubs and rules change as they did, or stay frozen at your year) and *Integration* (as it happened, or one player pool from the start). In the historical setting the Negro Leagues of 1920 to 1948 are major leagues you can play in, and their records count in full.

## Tests

Node only, nothing to install.

    node tests/front.test.js            # fog, bonuses, era tools, saves, thin rosters
    node tests/position.test.js         # position changes, learning, hand-set lineups
    node tests/history.test.js 3        # generated history, by seed
    node tests/era.test.js 1968,2000    # run scoring and averages against the real year
    node tests/season.test.js 1927 1    # full seasons from a start year
    node tests/strays.test.js 1889 1902 AA   # clubs whose league closes
    node tests/soak.test.js 1876 2030   # one long automatic save (about ten minutes)

`tests/walk.js`, `era_walk.js`, `ui_flow.js`, `watch.js` and `sort_help.js` are loaded into the running page and check every screen, a full year, the editing flows, a watched game, and sorting and Help. `ui_flow.js` overwrites the second and third save slots.

All players are fictional. Not affiliated with any professional league.
