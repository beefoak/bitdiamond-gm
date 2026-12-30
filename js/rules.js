'use strict';
// ================= What the game was like in each year =================
// Rates are league averages: runs per team game, AVG, HR/BB/K per PA, errors and steals per team game,
// batters faced per start, share of runs that are earned, doubles and triples as a share of hits.
const ENV = [
  // year  R/G   AVG   HR     BB    K     E    SB   BFs  ER%  2B/H  3B/H
  [1876, 5.90, .265, .0020, .015, .029, 6.2, .5, 60, .40, .125, .040],
  [1880, 4.69, .245, .0023, .027, .075, 4.8, .6, 58, .47, .150, .050],
  [1884, 5.30, .245, .0055, .043, .105, 4.4, .9, 56, .50, .145, .052],
  [1887, 6.10, .271, .0085, .066, .070, 3.7, 1.8, 54, .62, .145, .055],
  [1890, 5.70, .255, .0065, .084, .085, 3.4, 1.7, 52, .64, .135, .055],
  [1892, 5.10, .245, .0060, .083, .083, 3.0, 1.6, 50, .65, .130, .056],
  [1894, 7.38, .309, .0100, .088, .050, 2.9, 1.6, 48, .72, .160, .062],
  [1898, 4.96, .271, .0050, .073, .060, 2.4, 1.2, 42, .74, .130, .050],
  [1901, 4.95, .272, .0065, .068, .085, 2.2, 1.2, 40, .75, .140, .052],
  [1908, 3.38, .239, .0035, .066, .098, 1.7, 1.2, 38, .77, .130, .046],
  [1911, 4.50, .266, .0060, .086, .100, 1.8, 1.4, 35, .78, .150, .052],
  [1917, 3.59, .249, .0040, .076, .090, 1.5, .9, 34, .78, .145, .048],
  [1920, 4.36, .276, .0066, .076, .077, 1.4, .7, 33, .82, .160, .045],
  [1925, 5.13, .292, .0120, .084, .071, 1.3, .6, 32, .84, .180, .042],
  [1930, 5.55, .296, .0160, .081, .083, 1.2, .5, 31, .86, .190, .038],
  [1936, 5.19, .284, .0140, .087, .086, 1.1, .4, 31, .87, .185, .033],
  [1943, 3.91, .253, .0088, .087, .088, 1.0, .4, 32, .87, .160, .028],
  [1950, 4.85, .266, .0215, .103, .099, .9, .3, 30, .90, .160, .027],
  [1961, 4.53, .258, .0250, .091, .136, .88, .4, 28, .89, .150, .024],
  [1968, 3.42, .237, .0162, .076, .158, .85, .5, 29, .88, .145, .022],
  [1970, 4.34, .254, .0230, .092, .151, .85, .5, 28.5, .89, .150, .023],
  [1976, 3.99, .255, .0150, .084, .127, .85, .8, 29, .89, .155, .024],
  [1987, 4.72, .263, .0275, .089, .155, .78, .85, 26.5, .90, .175, .018],
  [1992, 4.12, .256, .0190, .085, .147, .72, .8, 26, .90, .175, .017],
  [2000, 5.14, .270, .0300, .096, .165, .68, .6, 26, .92, .195, .012],
  [2010, 4.38, .257, .0250, .085, .185, .62, .6, 25.5, .92, .200, .012],
  [2014, 4.07, .251, .0228, .076, .204, .60, .57, 25, .92, .195, .012],
  [2019, 4.83, .252, .0363, .085, .230, .59, .47, 22.5, .92, .205, .009],
  [2022, 4.28, .243, .0287, .082, .224, .53, .51, 22, .92, .195, .008],
  [2024, 4.39, .243, .0299, .082, .226, .52, .74, 21.5, .92, .195, .008],
];
const _env = {};
function envOf(y) {
  if (_env[y]) return _env[y];
  const [rg, av, hr, bb, k, e, sb, bfs, er, d2, d3] = lerpT(ENV, y);
  const hp = y < 1884 ? .001 : y < 1900 ? .008 : y < 1920 ? .007 : y < 1985 ? .0055 : y < 2000 ? .008 : .0105, sh = lerpT([[1893, .012], [1908, .034], [1920, .026], [1940, .015], [1970, .013], [2000, .008], [2022, .002]], y)[0];
  const ab = 1 - bb - hp - sh - .004, babip = (av * ab - hr) / (ab - hr - k);
  const x = { y, rg, av, hr, bb, k, e, sb, bfs, er, d2, d3, hp, sh, babip, sprd: lerpT([[1876, 1.3], [1900, 1.15], [1925, 1.1], [1960, 1], [2030, .95]], y)[0], pb: lerpT([[1876, .055], [1890, .03], [1910, .014], [1950, .009], [2024, .011]], y)[0], rest: y < 1880 ? 1 : y < 1893 ? 2 : y < 1970 ? 3 : 4, rbf: lerpT([[1910, 14], [1950, 9], [1980, 7], [2000, 4.8], [2024, 4.4]], y)[0], cs: lerpT([[1890, .3], [1920, .42], [1970, .36], [1990, .31], [2022, .25], [2023, .2]], y)[0], adv: lerpT(ADV, y)[0], lim: lerpT([[1876, 62], [1892, 54], [1904, 46], [1920, 40], [1940, 37.5], [1960, 34], [1975, 35], [1988, 30], [2000, 27.5], [2014, 26], [2020, 23], [2026, 22.5]], y)[0] };
  x.obp = (av * ab + bb + hp) / (1 - sh); x.slg = av * (1 + d2 + 2 * d3) + hr / ab * (3 - d2 - 2 * d3) * .98;
  return _env[y] = x;
}
// extra-base taking by runners, fitted so simulated runs match the table above (tests/era.test.js)
const ADV = [[1876, .43], [1880, .5], [1884, .8], [1887, .74], [1890, .88], [1894, .56], [1901, .74], [1908, .81], [1920, .77], [1930, .84], [1943, .8], [1950, .74], [1961, .67], [1968, .76], [1976, .75], [1987, .7], [1993, .6], [2000, .53], [2010, .53], [2019, .46], [2026, .57]];

// ================= Rules of the league =================
function gamesIn(y, lg) {
  if (lg === 'NNL' || lg === 'ECL' || lg === 'NAL') return 72;
  const s = { 1918: 126, 1919: 140, 1972: 155, 1981: 108, 1994: 114, 1995: 144, 2020: 60 }; if (s[y]) return s[y];
  if (y < 1879) return 60; if (y < 1883) return 84; if (y === 1883) return 98; if (y < 1886) return 112; if (y < 1888) return 126; if (y < 1892) return 136;
  if (y === 1892) return 154; if (y < 1898) return 132; if (y < 1900) return 154; if (y < 1904) return 140; if (y < 1961 || (y === 1961 && lg === 'NL')) return 154; return 162;
}
const _rules = {};
function rulesOf(y) {
  if (_rules[y]) return _rules[y];
  const r = {
    y, roster: y < 1885 ? 12 : y < 1893 ? 14 : y < 1901 ? 16 : y < 1908 ? 18 : y < 1914 ? 22 : y < 2020 ? 25 : 26,
    rot: y < 1879 ? 1 : y < 1886 ? 2 : y < 1893 ? 3 : y < 1970 ? 4 : 5, pen: y < 1893 ? 1 : y < 1908 ? 1 : y < 1930 ? 4 : y < 1960 ? 5 : y < 1990 ? 5 : y < 2005 ? 6 : y < 2015 ? 7 : 8,
    dh: (lg) => y >= 2022 || y === 2020 || (y >= 1973 && lg === 'AL'),
    reserve: y < 1879 ? 0 : y < 1883 ? 5 : y < 1886 ? 11 : y < 1889 ? 14 : 99, freeAgency: y >= 1976, arbitration: y >= 1974, minorDraft: y >= 1903, rule5: y >= 1921, forty: y >= 1921, options: y >= 1921 ? 3 : 99,
    farm: y >= 1920, buyFarm: y >= 1920 && y < 1963, draft: y >= 1965, draftRounds: y < 2012 ? 20 : y < 2021 ? 20 : 20, lottery: y >= 2023, pool: y >= 2012, intl: y >= 1965, intlPool: y >= 2013, qo: y >= 2012, comp: y >= 1976,
    tax: (y >= 1997 && y <= 1999) || y >= 2003, ntc: y >= 1976, defer: y >= 1976, interleague: y >= 1997, waivers: y >= 1905, deadline: y >= 1923, scoutsPaid: y >= 1893, cross: y >= 1950, tracking: y >= 2015, analytics: y >= 1999, shift: y >= 1946 && y < 2023, ghost: y >= 2020,
    integrated: y >= 1946, allStar: y >= 1933 && y !== 1945 && y !== 2020, radio: y >= 1921, tv: y >= 1948, night: y >= 1935, numbers: y >= 1929, tactics: true,
  };
  return _rules[y] = r;
}
const ruleYear = (L) => L.opts && L.opts.frozen ? Math.min(L.year, L.opts.frozen) : L.year;
const rules = (L) => rulesOf(ruleYear(L)), env = (L) => envOf(ruleYear(L));
// Postseason: teams per league and best-of for each round; the last entry is the championship.
const TITLE = 'October Classic';
function postFmt(y) {
  if (y < 1884 || y === 1891 || y === 1892 || y === 1893 || (y > 1897 && y < 1903) || y === 1904 || y === 1994) return null;
  if (y <= 1890) return { per: 1, bo: [7], name: "World's Championship Series" };
  if (y <= 1897) return { per: 2, bo: [7], one: 1, name: 'Championship Cup' };
  if (y < 1969) return { per: 1, bo: [y === 1903 || (y >= 1919 && y <= 1921) ? 9 : 7], name: TITLE };
  if (y < 1995) return { per: 2, bo: [y < 1985 ? 5 : 7, 7], name: TITLE };
  if (y < 2012) return { per: 4, bo: [5, 7, 7], name: TITLE };
  if (y === 2020) return { per: 8, bo: [3, 5, 7, 7], name: TITLE };
  if (y < 2022) return { per: 5, bo: [1, 5, 7, 7], byes: 3, name: TITLE };
  return { per: 6, bo: [3, 5, 7, 7], byes: 2, name: TITLE };
}
function roundNames(f) { const n = f.bo.length; return n === 1 ? [f.name] : n === 2 ? ['League Championship', f.name] : n === 3 ? ['Division Series', 'League Championship', f.name] : ['Wild Card', 'Division Series', 'League Championship', f.name]; }
const LEAGUES = { NL: 'National League', AL: 'American League', AA: 'American Association', NNL: 'Negro National League', ECL: 'Eastern Colored League', NAL: 'Negro American League' };
const isNeg = (lg) => lg === 'NNL' || lg === 'ECL' || lg === 'NAL';
function negTitle(y) { return (y >= 1924 && y <= 1927) || (y >= 1942 && y <= 1948); }

// ================= Money (dollars of the day) =================
const ECON = [ // year, average salary, minimum, average club revenue, tax line
  [1876, 1500, 500, 32000, 0], [1890, 2300, 800, 90000, 0], [1901, 2500, 900, 130000, 0], [1910, 3100, 1000, 230000, 0], [1920, 5000, 1500, 480000, 0], [1930, 7500, 2200, 850000, 0], [1935, 6000, 2000, 620000, 0], [1946, 11300, 5000, 1700000, 0], [1960, 16000, 6000, 3700000, 0], [1970, 29300, 12000, 7600000, 0],
  [1976, 51500, 19000, 11500000, 0], [1980, 143800, 30000, 17500000, 0], [1985, 371000, 60000, 28000000, 0], [1990, 579000, 100000, 53000000, 0], [1996, 1.1e6, 109000, 63e6, 48e6], [2000, 1.9e6, 200000, 112e6, 110e6], [2005, 2.5e6, 316000, 158e6, 128e6], [2010, 3.0e6, 400000, 205e6, 170e6], [2015, 3.95e6, 507500, 280e6, 189e6], [2020, 4.4e6, 563500, 335e6, 208e6], [2026, 5.3e6, 780000, 425e6, 244e6],
];
const _econ = {};
function econOf(y) {
  if (_econ[y]) return _econ[y];
  let v; if (y > 2026) { const g = Math.pow(1.03, y - 2026); v = lerpT(ECON, 2026).map(x => x * g); } else { v = lerpT(ECON.map(r => [r[0], ...r.slice(1).map(x => Math.log(x || 1))]), y).map(Math.exp); }
  return _econ[y] = { avg: v[0], min: v[1], rev: v[2], tax: y >= 1997 ? v[3] : 0, bonus: v[0] * (y < 1947 ? .15 : y < 1965 ? 1.6 : y < 1990 ? 1.1 : 1.35) };
}
const econ = (L) => { const y = L.year, ry = ruleYear(L); return econOf(ry); };

// ================= What changes, for the news =================
const MILES = {
  1879: 'Clubs may now reserve five players each. Everyone else is free to sign anywhere every winter.', 1882: 'A rival major league, the American Association, opens for business.', 1883: 'The reserve list grows to eleven men per club.', 1884: 'Overhand pitching is legal, and the two league champions will meet in a series. A rebel league is raiding rosters.', 1889: 'Four balls now make a walk. Reserve clauses bind every player to his club.', 1890: 'The players have formed their own league. Expect defections and bidding wars.', 1892: 'The Association has collapsed. Four of its clubs join a twelve-club National League.', 1893: 'The pitching distance moves back to sixty feet, six inches. Hitters are delighted.', 1894: 'First and second place will meet for a championship cup.',
  1900: 'The National League drops four clubs.', 1901: 'The American League declares itself a major league and is signing away stars.', 1903: 'Peace between the leagues: the champions will meet each October. Clubs may draft players from the minors.', 1904: 'The National League champion refuses to play this fall: there will be no October Classic.', 1911: 'A livelier, cork-centered ball is in play.', 1914: 'A rebel Federal League is offering big money to your players.', 1920: 'The spitball is banned, clean balls stay in play, and home runs are coming. Clubs may now own minor-league teams. The Negro National League begins play.', 1921: 'A 40-man limit, three options per player and the Rule 5 draft take effect. Radio begins carrying games.', 1923: 'A June trading deadline is in force.',
  1933: 'The leagues will play an All-Star Game at midsummer.', 1935: 'Night baseball begins.', 1942: 'Many players are leaving for military service.', 1946: 'The war is over and players are home. Clubs are signing Black players for the first time, to play in the majors next season.', 1947: 'The major leagues are integrated. Large signing bonuses now force young players onto the big-league roster.', 1949: 'The Negro Leagues no longer operate as major leagues.', 1953: 'Cities without a club are bidding for one. Expect clubs to start moving after fifty quiet years.', 1961: 'The American League expands to ten clubs and 162 games.', 1962: 'The National League expands to ten clubs.', 1963: 'The minors are reorganized: every club has a full set of affiliates.', 1965: 'The first amateur draft will be held. Bidding for high-school players is over.', 1969: 'Four new clubs, two divisions per league, a playoff round and a lower mound.', 1973: 'The American League adopts the designated hitter.', 1974: 'Players with three years of service can take salary disputes to arbitration.', 1976: 'The reserve clause is dead. Players with six years of service may become free agents.', 1977: 'Two more clubs join the American League.',
  1981: 'Labor trouble will shorten this season.', 1985: 'League championship series are now best of seven.', 1993: 'Colorado and Florida join the National League.', 1994: 'Three divisions per league. A strike looms and may wipe out October.', 1995: 'Wild cards and a Division Series begin.', 1997: 'Interleague play and a luxury tax begin.', 1998: 'Arizona and Tampa Bay join. Thirty clubs.', 2003: 'A new luxury tax line takes effect.', 2012: 'A second wild card is added. Draft and signing bonuses now come from fixed pools, and clubs can make qualifying offers.', 2013: 'Houston moves to the American League: fifteen clubs in each.', 2015: 'Ball- and player-tracking data are available in every park.', 2020: 'A sixty-game season with expanded playoffs. Rosters grow to 26.', 2021: 'The minors are cut back to four full-season levels and the complexes.', 2022: 'The designated hitter is universal and twelve clubs reach October.', 2023: 'A pitch clock, bigger bases, no more infield shifts, and a draft lottery.',
};
function eraCard(y) {
  if (y < 1893) return ['Pioneer days', 'You are part manager, part bookkeeper. One or two pitchers throw nearly every inning, gloves are thin, and players come from town teams and independent clubs. Watch the gate receipts: clubs go broke.'];
  if (y < 1920) return ['Dead ball', 'Runs are scarce, speed wins, and the reserve clause keeps players yours. Hire scouts to comb the minors, and buy or sell players for cash.'];
  if (y < 1947) return ['Farm builders', 'The home run has arrived. Buy minor-league clubs before your rivals do and grow your own talent. War will empty rosters in the 1940s.'];
  if (y < 1965) return ['Bonus babies', 'Integration widens the talent pool, clubs move west, and amateurs sign with the highest bidder. A strong scouting staff is everything.'];
  if (y < 1976) return ['Draft era', 'Amateurs now come through a draft. Divisions, the designated hitter and arbitration change how you build a club.'];
  if (y < 1994) return ['Free agency', 'Stars can leave after six years. Salaries climb every winter, and stealing bases is in fashion.'];
  if (y < 2015) return ['Wild card and power', 'Offense booms, Latin American academies matter, and big payrolls meet the luxury tax.'];
  return ['Data age', 'Strikeouts, openers, tracking data, bonus pools and service time. Every roster move has fine print.'];
}
