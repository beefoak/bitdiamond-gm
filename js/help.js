// Help: questions and answers by topic, and a glossary. The glossary also supplies the hints on table headings.
// In the text, {tab|words} becomes a link to that page when a game is open.
const HELP = [
  ['start', 'Getting started', [
    ['What do I do in this game?', 'You are the general manager of a baseball club. You find, sign, develop and trade players, hire coaches and scouts, and look after the money and the ballpark. Win enough to keep the owner happy and you keep your job. There is no end date.'],
    ['How do I start a game?', 'Choose an empty save, pick any year from 1876 to 2027, then pick a club. Seasons before your start are simulated first, so the record book already has names in it.'],
    ['What do the two start options mean?', '<b>Timeline</b>: clubs and rules can change as they did in real life, or stay frozen as they were in your starting year. <b>Integration</b>: the color line can fall in 1947 as it did, or one player pool can be open to everyone from the start.'],
    ['What happens during a year?', 'Spring training, the season, the amateur draft (from 1965, during the season), the postseason, then winter: first your own contracts, then the open market, then spring again. The large button at the top always moves you to the next step.'],
    ['What must I do myself?', 'Very little. Your staff can handle the lineup, roster repairs, farm moves, scouting, contracts, bonuses, signings and draft picks. Switch each job on or off in {settings|Settings & names}.'],
    ['What should I look at first?', 'Check {roster|Roster} for injuries and weak spots, {lineup|Lineup & pitching} for who plays, and {money|Money} for what you can spend. Then give your scouts work in {scouting|Scouting}.'],
    ['What do the numbers at the top mean?', 'Your record, the date, the cash in the bank, how keen the fans are (0 to 100) and how much the owner trusts you (0 to 100).'],
    ['How do I sort a table?', 'Click any column heading. The first click puts the best or the first in the alphabet on top, the second click reverses it, and the third returns to the usual order. Empty cells stay at the bottom. Ranges such as 40-50 sort by their middle. Long lists show only the top part, but sorting looks at every player. The rotation, the batting order and side-by-side comparisons do not sort, because their order matters.'],
    ['What does the star next to a player do?', 'It puts the player on your watch list, so you can find him again.'],
  ]],
  ['ratings', 'Players and ratings', [
    ['How does the 20 to 80 scale work?', '50 is an average major leaguer. 60 is clearly good, 70 is a star and 80 is as good as it gets. 40 is a fringe player and 20 is the bottom.'],
    ['What are Now and Peak?', '<b>Now</b> is how good a player is today at his main position. <b>Peak</b> is how good he could become. Peak is an estimate, not a promise.'],
    ['Why do I see a range instead of a number?', 'Your scouts are not sure. More looks by better scouts narrow the range. Your own established major leaguers and other well-known players show one number.'],
    ['What are the hitter tools?', '<b>Contact</b>: hits on balls in play. <b>Power</b>: home runs and extra bases. <b>Eye</b>: walks. <b>Avoid K</b>: fewer strikeouts. <b>Speed</b>: steals and extra bases. <b>Fielding</b>, <b>Arm</b> and <b>Catching</b>: defense. <b>Bunting</b>: moving runners over.'],
    ['What are the pitcher tools?', '<b>Velocity</b> and the quality of his pitches bring strikeouts. <b>Movement</b> keeps the ball in the park. <b>Control</b> limits walks. <b>Stamina</b> is how long he lasts. <b>Hold runners</b> slows base stealers.'],
    ['Which pitches are there?', 'FB fastball, CB curveball, CH changeup, SI sinker, SL slider (from 1935), FS splitter (from 1975), CT cutter (from 1990), SW sweeper (from 2019), SC screwball, KN knuckleball, and SB spitball (1902 to 1920).'],
    ['Does it matter who bats left or right?', 'Yes. Most hitters do better against pitchers who throw with the other hand. Switch hitters always have that edge. That is why you can set one lineup against righties and another against lefties.'],
    ['What does mood do?', 'Winning, and some managers, lift it. Losing lowers it. An unhappy player asks for more to re-sign with you. A happy one may take less.'],
    ['How do injuries work?', 'The Health column shows the injury and the days left. IL means he is on the injured list. A better clubhouse speeds healing, and a better playing field prevents some injuries.'],
  ]],
  ['positions', 'Positions and lineups', [
    ['How do I change a player\'s position?', 'Open his profile, or go to {develop|Development}, and choose a new main position. You can also have him learn a second position while he keeps his first.'],
    ['What makes a player good at a position?', 'His tools and how well he knows it. Defense counts most at catcher and shortstop, then second base and center field, then third base. It counts little at first base and in left or right field, and not at all for a designated hitter.'],
    ['What do Natural, Comfortable, Gets by, Learning and New to it mean?', 'How well he knows the position, from best to worst. The less he knows, the more his fielding there suffers.'],
    ['How long does learning take?', 'Drills count every two weeks during the season, winter work helps, and playing games there teaches him too. Minor leaguers learn faster than major leaguers. First base is quickest to learn. Catcher and shortstop take longest.'],
    ['How do I set my lineup?', 'Go to {lineup|Lineup & pitching}. Change the order, the positions, the starters, the rotation and the bullpen. Your manager stops changing it once you do. To hand it back, tick the lineup box again.'],
    ['What are the bullpen roles?', 'The closer finishes close wins, the setup man pitches just before him, and middle relievers cover the rest.'],
    ['How many starters do I need?', 'It depends on the year. Clubs used one or two in the 1870s and 1880s, three from 1886, four from 1893 and five from 1970. Tired starters pitch worse.'],
  ]],
  ['develop', 'Development and the farm', [
    ['How do players get better?', 'Most improve until about 27, or 28 for catchers. They hold steady until 30 or 31 and then decline. Coaches, training rooms, farm spending, work ethic and the right level of play all help.'],
    ['What does Skill work do?', 'It points a player\'s practice at one tool, which then grows a little faster. Set it in {develop|Development} or on his profile.'],
    ['What does the Change column show?', 'How his rating has moved since the year began, so you can see who is rising and who is slipping.'],
    ['What are the minor league levels?', 'The names change with the years. Today, from the top: AAA, AA, A+, A, ROK (rookie) and DSL (summer league). From 1920 to 1945 they were AA, A, B, C and D. Before 1920 there was only OUT, the outside clubs.'],
    ['When can I own farm clubs?', 'You can buy them from 1920 to 1962. From 1963 every club has a full set. Before you have your own, you can loan up to ten players to other clubs.'],
    ['When should I promote a prospect?', 'When he is beating his level. A level that is too hard or too easy slows him down. Your farm director can decide for you.'],
    ['What is the 40-man list?', 'The players you protect. From 1921, a minor leaguer who has been in the system for some years and is not on it can be taken by another club in the Rule 5 draft.'],
    ['What are options?', 'A player on the 40-man list can go to the minors in three different seasons. After that he must pass through waivers first, and another club can claim him. Players with five or more years in the majors can refuse to go in the free-agency era.'],
  ]],
  ['scouting', 'Scouting and prospects', [
    ['How do I use scouts?', 'Hire them in {scouting|Scouting} and give each one an assignment: a region, a club or a type of player. They file reports as the days pass.'],
    ['What makes a good scout?', 'Each has separate grades for hitters, pitchers, tools and makeup. He knows his home region best. Some lean high or low, which you can learn by checking how his old reports turned out.'],
    ['How many scouts can I have?', 'It grows with the years, from one in the early days to twelve today.'],
    ['Why did a report change?', 'Players change, and each new look adds information. Old reports also go stale, and then the range widens.'],
    ['What is risk?', 'How far a prospect is from what he could be. Young, raw, often injured or little-seen players carry more risk.'],
    ['What is ETA?', 'The year your scouts expect him to reach the majors.'],
    ['What is the look back at old reports?', 'After four years, a scout\'s forecast is compared with how the player turned out. It tells you which scouts to trust.'],
  ]],
  ['signing', 'Draft, signings and the market', [
    ['How do I sign amateurs?', 'Before 1965, sign anyone your scouts have found, if you can afford him and beat the other clubs. From 1965, American amateurs enter a draft and international players sign directly. Go to {amateurs|Draft & signings}.'],
    ['How does the draft order work?', 'The worst records pick first. From 2023 a lottery sets the first few picks.'],
    ['What is a bonus pool?', 'A limit on what you can spend on draft picks (from 2012) and international players (from 2013).'],
    ['How does free agency work?', 'From 1976, a player whose contract ends after six years of major-league service can sign with anyone. The winter market runs in weeks. Make an offer, then move on to the next week to hear the answer.'],
    ['What was the reserve clause?', 'Before free agency a club kept its players for as long as it wanted. In 1879 clubs could reserve five men, later eleven, then fourteen, and from 1889 all of them.'],
    ['What is a qualifying offer?', 'From 2012, a one-year offer to your own departing free agent. If he refuses it and signs elsewhere, you get an extra draft pick.'],
    ['What are waivers?', 'From 1905, other clubs get a chance to claim a player before you can send him down or let him go.'],
    ['What is the Rule 5 draft?', 'From 1921, each winter clubs can take unprotected minor leaguers from each other. A player you take must stay on your major-league roster, or he goes back.'],
  ]],
  ['trades', 'Trades', [
    ['How do I make a trade?', 'Go to {trade|Trades}, pick a club and choose players on both sides. The meter shows how the other club sees the deal.'],
    ['What do CRITICAL, NEED, OK, GOOD and STRONG mean?', 'How badly a club needs help at a position, from most to least. They pay more for what they need.'],
    ['Why can\'t I trade now?', 'There are no trades during the postseason. From 1923 there is also a deadline during the season. {rules|Rules this year} shows the date.'],
    ['Why can\'t I trade this player?', 'He may have a no-trade clause in his contract. These exist from 1976.'],
    ['Can I add cash?', 'Yes, but from 1976 there is a limit on it.'],
  ]],
  ['contracts', 'Contracts and bonuses', [
    ['When do I renew contracts?', 'In winter, before the market opens. {contracts|Contracts & bonuses} lists everyone whose deal is up, what he asks and his mood.'],
    ['What is arbitration?', 'From 1974, a player with three to six years of service who is still under your control gets a salary based on what similar players earn.'],
    ['What is service time?', 'The years a player has spent in the majors. It decides arbitration, free agency and whether he can refuse the minors.'],
    ['How do player bonuses work?', 'They are optional. Add up to eight to a contract, for the season or at renewal: awards, titles, club winning percentage, milestones that fit his position, and league or franchise records. You pay only if he earns them. Players value a bonus they expect to reach.'],
    ['What if I never set bonuses?', 'Your staff writes modest ones on Opening Day. Anything you set yourself is left alone. Switch it off in {settings|Settings & names}.'],
    ['What happens when I release a player?', 'He leaves. In the free-agency era you still owe the rest of his contract.'],
    ['What is deferred money?', 'From 1976, part of a salary can be paid in later years. It frees cash now and costs you later.'],
  ]],
  ['money', 'Money, ballpark and your job', [
    ['Where does money come from?', 'Tickets, food, souvenirs and, later, radio and television. Winning brings fans, and fans bring all of it.'],
    ['How should I set prices?', 'Higher prices earn more per fan but keep some people away and can sour them. A winning club can charge more.'],
    ['What do ballpark upgrades do?', '<b>Seating</b> holds more people. <b>Concessions</b> earn more per fan. <b>Clubhouse</b> helps mood and healing. <b>Playing field</b> means fewer injuries and better defense. <b>Training rooms</b> help players grow. Each goes from level 1 to 5 and costs money to keep up.'],
    ['Does the ballpark change the game?', 'Yes. Its size makes hits and home runs easier or harder for both sides.'],
    ['Why did my bank balance shrink in winter?', 'The owner takes most of the cash above about half a year\'s income. Spend it on the club before then if you can use it.'],
    ['What is the luxury tax?', 'A charge on very large payrolls, from 1997 to 1999 and again from 2003. {rules|Rules this year} shows the limit.'],
    ['How can I be fired?', 'If the owner\'s trust falls very low after a season, or if the club falls too far into debt. Winning more than your payroll suggests raises trust, and so do pennants.'],
    ['What happens after I am fired?', 'Other clubs offer you work. Your career record goes with you.'],
  ]],
  ['staff', 'Coaches and tactics', [
    ['Which coaches are there?', 'A manager in every year, a pitching coach from 1912, and a hitting coach and farm director from 1950.'],
    ['What do manager styles mean?', '<b>Small ball</b> runs and bunts more. <b>Big inning</b> waits for the long ball. <b>Trusts his starters</b> leaves them in longer. <b>Quick hook</b> goes to the bullpen early. <b>By the book</b> has no strong leanings.'],
    ['What are coach traits?', 'Extra strengths or flaws, such as Teacher, Motivator, Tactician, Steady hand, Loves veterans or Hothead. Under a Hothead, losses hurt mood more.'],
    ['What does it cost to replace a coach?', 'Half of his yearly pay, on top of the new coach\'s salary.'],
  ]],
  ['games', 'Playing and watching games', [
    ['Can I watch my games?', 'Tick "Watch my games" at the top, then play the day. Choose a speed, show highlights only, or stop before each batter.'],
    ['What orders can I give?', 'At bat: steal, stay put, bunt, hit and run, pinch hit and pinch run. In the field: infield in, walk him, a new pitcher and, from 1946 to 2022, the shift.'],
    ['How do I skip ahead?', 'Use WEEK, MONTH, TO DEADLINE or TO SEASON END. STOP halts it.'],
    ['Why is scoring so low, or so high?', 'Every year has its own style of play. The dead-ball years have few home runs, while the 1930s and the years around 2000 have many.'],
    ['When is there a designated hitter?', 'In the American League from 1973. Everywhere in 2020, and from 2022 on.'],
    ['What is the runner on second in extra innings?', 'From 2020, each half-inning after the ninth starts with a runner on second base, so games end sooner.'],
  ]],
  ['history', 'Leagues, awards and history', [
    ['What does a player need to win an award?', 'Mostly WAR, helped by a winning club for MVP. Titles go to the league leaders, and the batting and ERA titles need enough playing time. Most awards are decided when the season ends. All-Stars are named in midseason.'],
    ['Which awards exist, and when?', 'MVP (1911 to 1914, 1922 to 1929 and from 1931), All-Stars (from 1933), Rookie of the Year (from 1947), the Ace Award for the best pitcher (from 1956) and the Golden Mitt for fielding (from 1957). In other years the best player and pitcher are named in hindsight.'],
    ['How does the Hall of Fame work?', 'It opens in 1936. After that, players are on the ballot from five years after they retire. Back up to ten names each year. Writers decide most of it, but your vote moves close calls.'],
    ['Are the Negro Leagues included?', 'Yes. In the historical setting their seasons from 1920 to 1948 are major-league seasons, you can run one of their clubs, and their records count in full.'],
    ['Why was there no postseason this year?', 'Some years had none, such as 1904 and 1994. {rules|Rules this year} shows the format.'],
    ['Are the players real?', 'No. Every player is made up. Clubs stand in for real ones, and you can rename them.'],
    ['Where do I find the rules for my year?', '{rules|Rules this year} lists them, with the changes coming soon.'],
  ]],
  ['saves', 'Saves and settings', [
    ['How do I save?', 'The game saves by itself, in this browser on this device. There are three saves.'],
    ['How do I move a save or keep a copy?', 'Use EXPORT TO A FILE in {settings|Settings & names}, then IMPORT A SAVE on the title screen. Keep a copy if the save matters to you, because clearing browser data deletes saves.'],
    ['Can I rename clubs?', 'Yes, names and colors, at any time in {settings|Settings & names}. Change them from this season on or for the club\'s whole history.'],
    ['How do I delete a save?', 'Use DELETE on the title screen. It cannot be undone.'],
  ]],
];
const TERMS = [ // term, meaning, other table headings it explains
  ['#', 'Place in this list.'], ['20-80 scale', 'How scouts grade. 50 is an average major leaguer, 80 is the best.'], ['40-man list', 'Players a club protects from the Rule 5 draft.'],
  ['2B', 'Doubles, as a statistic. Second base, as a position.'], ['3B', 'Triples, as a statistic. Third base, as a position.'],
  ['AB', 'At-bats: trips to the plate without walks, hit batters and sacrifices.'], ['Affiliate', 'A minor league club that works for a major league club.'], ['Arbitration', 'A way to set pay for players with three to six years of service.'], ['Asking', 'What he wants to sign.'], ['AVG', 'Batting average: hits divided by at-bats. .300 is very good.'],
  ['B/T', 'The hand he bats and throws with. S means he bats both ways.', ['Bats']], ['BB', 'Walks. For a pitcher, walks allowed.'], ['Bullpen', 'The relief pitchers.'], ['C', 'Catcher.'], ['CF', 'Center field.'], ['CG', 'Complete games: the starter pitched the whole game.'], ['Change', 'How his rating has moved since the year began.'], ['Closer', 'The reliever who finishes close wins.'],
  ['DH', 'Designated hitter: bats in place of the pitcher and does not field.'], ['Dead money', 'Salary still owed to players who are gone.'], ['ER', 'Earned runs: runs that are not the result of errors.'], ['ERA', 'Earned run average: earned runs allowed per nine innings. Lower is better.'], ['ERA+', 'ERA compared with the league. 100 is average and higher is better.'], ['ETA', 'The year he is expected to reach the majors.'],
  ['For level', 'Whether he is young, typical or old for his level.'], ['Free agent', 'A player who can sign with any club.'], ['G', 'Games played.'], ['GB', 'Games behind the leader.'], ['GS', 'Games started by a pitcher.'], ['H', 'Hits. For a pitcher, hits allowed.'], ['Hit and run', 'The runner goes with the pitch and the batter swings.'], ['HR', 'Home runs. For a pitcher, home runs allowed.'],
  ['IL', 'Injured list. The player does not count against the roster.'], ['IP', 'Innings pitched. .1 and .2 mean one and two outs.'], ['K', 'Strikeouts.'], ['L', 'Losses.'], ['LF', 'Left field.'], ['Lean', 'Whether a scout tends to grade high or low.'], ['Level', 'Where he plays now. MAJ is the major leagues.'], ['Looks', 'How many times your scouts have seen him.'],
  ['Makeup', 'Character: work ethic and how he handles pressure.'], ['Mood', 'How happy he is with your club.'], ['No-trade clause', 'The player cannot be traded.'], ['Now', 'How good he is today, on the 20-80 scale.'], ['OBP', 'On-base percentage: how often he reaches base. .350 is good.'], ['OPS', 'On-base percentage plus slugging. .800 is good.'], ['OPS+', 'OPS compared with the league. 100 is average and higher is better.'], ['Options', 'Seasons in which a player can go to the minors without passing waivers.'],
  ['PA', 'Plate appearances: every trip to the plate.'], ['Payroll', 'All the salaries you pay in a year.'], ['Pct', 'Winning percentage: wins divided by games.'], ['Peak', 'How good he could become, on the 20-80 scale.'], ['Pennant', 'A league championship.'], ['Pos', 'His main position.'], ['Qualified', 'Enough playing time to count for averages and titles.'],
  ['R', 'Runs scored. For a pitcher, runs allowed.'], ['RBI', 'Runs batted in.', ['BI']], ['Reserve clause', 'The old rule that let clubs keep players for as long as they wanted.'], ['RF', 'Right field.'], ['Risk', 'How uncertain his future is.'], ['Rivals', 'Other clubs that want him.'], ['Rotation', 'The starting pitchers, in turn.'], ['RP', 'Relief pitcher.'], ['Rule 5 draft', 'A winter draft of unprotected minor leaguers.'],
  ['SB', 'Stolen bases. Among pitches, a spitball.'], ['Service time', 'Years spent in the majors.'], ['SHO', 'Shutouts: complete games without a run allowed.'], ['Shift', 'Moving infielders to the side where the batter usually hits.'], ['SLG', 'Slugging: total bases divided by at-bats. .450 is good.'], ['SP', 'Starting pitcher.'], ['SS', 'Shortstop.'], ['SV', 'Saves: finishing a close win.'],
  ['Tools', 'The separate skills that make up a player.'], ['W', 'Wins.'], ['Waivers', 'Other clubs may claim the player.'], ['WAR', 'Wins above replacement: how many more wins he brought than an easily found substitute. 2 is a regular, 5 a star, 8 an MVP season.', ['WAR here', 'Career WAR']], ['WHIP', 'Walks and hits allowed per inning. Lower is better.'], ['Wild card', 'A postseason place for a club that did not win its division.'], ['W-L', 'Wins and losses.'], ['1B', 'First base.'],
].sort((a, b) => a[0].localeCompare(b[0]));
const _tm = new Map(); for (const [t, d, also] of TERMS) for (const k of [t, ...(also || [])]) _tm.set(k, d);
const termOf = (l) => _tm.get(l) || '';
const HELP_TAB = { home: 'start', roster: 'ratings', compare: 'ratings', player: 'ratings', lineup: 'positions', develop: 'develop', farm: 'develop', staff: 'staff', scouting: 'scouting', prospects: 'scouting', amateurs: 'signing', market: 'signing', trade: 'trades', contracts: 'contracts', money: 'money', park: 'money', jobs: 'money', settings: 'saves', standings: 'history', schedule: 'games', post: 'games', stats: 'terms', news: 'history', rules: 'history', seasons: 'history', records: 'history', hall: 'history', franchises: 'history', gm: 'history' };
const helpFor = () => G && G.phase !== 'pick' ? HELP_TAB[UI.tab] || 'start' : 'start';
const helpText = (t) => t.replace(/\{(\w+)\|([^}]+)\}/g, (m, k, w) => G && G.phase !== 'pick' && !(G.phase === 'jobs' && OFFICE_TABS.has(k)) ? `<a class="gold" data-act="tab" data-tab="${k}">${w}</a>` : `<b>${w}</b>`);
function helpBody(k) {
  const q = UI.hq || '', one = (s, t, h) => `<section data-hs="${s}" ${!q && s !== k ? 'hidden' : ''}><h3 class="px gold">${t.toUpperCase()}</h3>${h}</section>`;
  return `<div id="help" class="help" data-k="${k}"><div class="help-top"><input type="search" data-input="help" value="${esc(q)}" placeholder="Search questions and terms" aria-label="Search help"></div><div class="filters">${[...HELP.map(s => [s[0], s[1]]), ['terms', 'Terms']].map(([s, t]) => `<button class="chip ${!q && s === k ? 'on' : ''}" data-act="helpSec" data-v="${s}">${esc(t)}</button>`).join('')}</div>${HELP.map(([s, t, qs]) => one(s, t, qs.map(([a, b]) => `<details><summary>${a}</summary><p>${helpText(b)}</p></details>`).join(''))).join('')}${one('terms', 'Terms', `<dl>${TERMS.map(([t, d]) => `<div class="term"><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`)}<p class="none" id="helpNone" hidden>Nothing matches. Try a shorter word.</p></div>`;
}
function helpFilter() { // hides what does not match; an empty box goes back to the chosen topic
  const el = document.querySelector('#help'); if (!el) return; const ws = (UI.hq || '').toLowerCase().split(/\s+/).filter(Boolean), k = el.dataset.k; let n = 0;
  for (const s of el.querySelectorAll('section')) { let m = 0; for (const x of s.querySelectorAll('details,.term')) { const t = x.textContent.toLowerCase(), hit = ws.every(w => t.includes(w)); x.hidden = !hit; if (hit) m++; } s.hidden = ws.length ? !m : s.dataset.hs !== k; if (ws.length) n += m; }
  el.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', !ws.length && c.dataset.v === k)); el.querySelector('#helpNone').hidden = !ws.length || n > 0;
}
VIEWS.help = () => panel('HELP', helpBody(UI.hs || 'start'));
