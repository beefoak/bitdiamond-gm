'use strict';
// ================= Franchises =================
// Eras: [first season, last season, city, nickname, abbr, primary, secondary, league].
// Fictional clubs in real cities that follow the real order of foundings, folds, moves and league switches.
const NOW = 9999, N_MOD = 30;
const FRAN = [
  [[1903, NOW, 'New York', 'Empires', 'NYE', '#132448', '#c4ced3', 'AL'], [1901, 1902, 'Baltimore', 'Blackbirds', 'BLB', '#111111', '#e8762b', 'AL']],
  [[1901, NOW, 'Boston', 'Crimson Hose', 'BOS', '#a5202c', '#0c2340', 'AL']],
  [[1954, NOW, 'Baltimore', 'Blackbirds', 'BAL', '#df4601', '#111111', 'AL'], [1902, 1953, 'St. Louis', 'Brownies', 'SLB', '#5a3418', '#e06a1b', 'AL'], [1901, 1901, 'Milwaukee', 'Lagers', 'MLA', '#1c3f7c', '#e8c34a', 'AL']],
  [[1977, NOW, 'Toronto', 'Bluebirds', 'TOR', '#134a8e', '#e8291c', 'AL']],
  [[1998, NOW, 'Tampa Bay', 'Stingrays', 'TB', '#092c5c', '#8fbce6', 'AL']],
  [[1901, NOW, 'Chicago', 'Pale Hose', 'CPH', '#27251f', '#c4ced4', 'AL']],
  [[2022, NOW, 'Cleveland', 'Sentinels', 'CLE', '#0c2340', '#e31937', 'AL'], [1901, 2021, 'Cleveland', 'Blues', 'CLE', '#0c2340', '#e31937', 'AL']],
  [[1901, NOW, 'Detroit', 'Panthers', 'DET', '#0c2340', '#fa4616', 'AL']],
  [[1969, NOW, 'Kansas City', 'Crowns', 'KC', '#004687', '#bd9b60', 'AL']],
  [[1961, NOW, 'Minnesota', 'Loons', 'MIN', '#002b5c', '#d31145', 'AL'], [1901, 1960, 'Washington', 'Statesmen', 'WSH', '#14225a', '#ba122b', 'AL']],
  [[2013, NOW, 'Houston', 'Cosmos', 'HOU', '#002d62', '#eb6e1f', 'AL'], [1962, 2012, 'Houston', 'Cosmos', 'HOU', '#002d62', '#eb6e1f', 'NL']],
  [[2005, NOW, 'Los Angeles', 'Halos', 'LAH', '#ba0021', '#c4ced4', 'AL'], [1997, 2004, 'Anaheim', 'Halos', 'ANA', '#0d2b56', '#cfac7a', 'AL'], [1965, 1996, 'California', 'Halos', 'CAL', '#ba0021', '#003263', 'AL'], [1961, 1964, 'Los Angeles', 'Halos', 'LAH', '#003263', '#ba0021', 'AL']],
  [[2028, NOW, 'Las Vegas', 'Elephants', 'LV', '#003831', '#efb21e', 'AL'], [2025, 2027, 'Sacramento', 'Elephants', 'SAC', '#003831', '#efb21e', 'AL'], [1968, 2024, 'Oakland', 'Elephants', 'OAK', '#003831', '#efb21e', 'AL'], [1955, 1967, 'Kansas City', 'Elephants', 'KCE', '#0a3a7a', '#d8232a', 'AL'], [1901, 1954, 'Philadelphia', 'Elephants', 'PHE', '#1b3e90', '#f2f2f2', 'AL']],
  [[1977, NOW, 'Seattle', 'Navigators', 'SEA', '#0c2c56', '#2fa5a0', 'AL']],
  [[1972, NOW, 'Texas', 'Wranglers', 'TEX', '#003278', '#c0111f', 'AL'], [1961, 1971, 'Washington', 'Statesmen', 'WSH', '#14225a', '#ba122b', 'AL']],
  [[1966, NOW, 'Atlanta', 'Hammers', 'ATL', '#13274f', '#ce1141', 'NL'], [1953, 1965, 'Milwaukee', 'Beacons', 'MLB', '#13274f', '#ce1141', 'NL'], [1912, 1952, 'Boston', 'Beacons', 'BSB', '#13274f', '#ce1141', 'NL'], [1876, 1911, 'Boston', 'Red Hats', 'BSN', '#b0202e', '#f2f2f2', 'NL']],
  [[2012, NOW, 'Miami', 'Swordfish', 'MIA', '#00a3e0', '#ef3340', 'NL'], [1993, 2011, 'Florida', 'Swordfish', 'FLA', '#00808a', '#111111', 'NL']],
  [[1962, NOW, 'New York', 'Metros', 'NYM', '#002d72', '#ff5910', 'NL']],
  [[1883, NOW, 'Philadelphia', 'Liberties', 'PHI', '#c2202e', '#284898', 'NL']],
  [[2005, NOW, 'Washington', 'Federals', 'WAS', '#ab0003', '#14225a', 'NL'], [1969, 2004, 'Montreal', 'Voyageurs', 'MON', '#003087', '#e4002b', 'NL']],
  [[1903, NOW, 'Chicago', 'Bruins', 'CHI', '#0e3386', '#cc3433', 'NL'], [1890, 1902, 'Chicago', 'Strays', 'CHI', '#24407a', '#f2f2f2', 'NL'], [1876, 1889, 'Chicago', 'White Legs', 'CHI', '#1f3a6e', '#f2f2f2', 'NL']],
  [[1890, NOW, 'Cincinnati', 'Crimsons', 'CIN', '#c6011f', '#111111', 'NL'], [1882, 1889, 'Cincinnati', 'Crimsons', 'CIN', '#c6011f', '#f2f2f2', 'AA']],
  [[1998, NOW, 'Milwaukee', 'Brewmasters', 'MIL', '#12284b', '#ffc52f', 'NL'], [1970, 1997, 'Milwaukee', 'Brewmasters', 'MIL', '#12284b', '#ffc52f', 'AL'], [1969, 1969, 'Seattle', 'Skippers', 'SES', '#0a4a9b', '#ffc52f', 'AL']],
  [[1891, NOW, 'Pittsburgh', 'Buccaneers', 'PIT', '#27251f', '#fdb827', 'NL'], [1887, 1890, 'Pittsburgh', 'Alleghenies', 'PIT', '#1d3c6e', '#f2f2f2', 'NL'], [1882, 1886, 'Pittsburgh', 'Alleghenies', 'PIT', '#1d3c6e', '#f2f2f2', 'AA']],
  [[1900, NOW, 'St. Louis', 'Redbirds', 'STL', '#c41e3a', '#fedb00', 'NL'], [1892, 1899, 'St. Louis', 'Brown Caps', 'STL', '#5a3418', '#e9dcc0', 'NL'], [1882, 1891, 'St. Louis', 'Brown Caps', 'STL', '#5a3418', '#e9dcc0', 'AA']],
  [[1998, NOW, 'Arizona', 'Sidewinders', 'ARI', '#a71930', '#30ced8', 'NL']],
  [[1993, NOW, 'Colorado', 'Summits', 'COL', '#33006f', '#c4ced4', 'NL']],
  [[1958, NOW, 'Los Angeles', 'Trolleys', 'LAT', '#005a9c', '#ef3e42', 'NL'], [1911, 1957, 'Brooklyn', 'Trolleys', 'BKN', '#005a9c', '#f2f2f2', 'NL'], [1890, 1910, 'Brooklyn', 'Grooms', 'BKN', '#1c3f7c', '#c9b27a', 'NL'], [1884, 1889, 'Brooklyn', 'Grooms', 'BKN', '#1c3f7c', '#c9b27a', 'AA']],
  [[1969, NOW, 'San Diego', 'Friars', 'SD', '#4a3425', '#ffc425', 'NL']],
  [[1958, NOW, 'San Francisco', 'Titans', 'SF', '#27251f', '#fd5a1e', 'NL'], [1883, 1957, 'New York', 'Titans', 'NYT', '#27251f', '#fd5a1e', 'NL']],
  // ---- clubs that did not last ----
  [[1876, 1877, 'St. Louis', 'Mound City', 'SLM', '#6b4423', '#e9dcc0', 'NL']], [[1876, 1877, 'Hartford', 'Navy Blues', 'HAR', '#1a2a55', '#b7c4e0', 'NL']], [[1876, 1877, 'Louisville', 'Silvers', 'LVS', '#6d7278', '#f2f2f2', 'NL']],
  [[1876, 1876, 'New York', 'Mutuals', 'NYU', '#2c5d34', '#f2f2f2', 'NL']], [[1876, 1876, 'Philadelphia', 'Quakers', 'PHQ', '#2b3f8a', '#f2f2f2', 'NL']], [[1876, 1880, 'Cincinnati', 'Red Legs', 'CNR', '#b3202c', '#f2f2f2', 'NL']],
  [[1878, 1885, 'Providence', 'Slates', 'PRO', '#5d6770', '#c9d3da', 'NL']], [[1878, 1878, 'Indianapolis', 'Racers', 'INR', '#24407a', '#d9b44a', 'NL']], [[1878, 1878, 'Milwaukee', 'Creams', 'MLC', '#8a7443', '#f2ead2', 'NL']],
  [[1879, 1885, 'Buffalo', 'Bisons', 'BUF', '#274b8f', '#d5a021', 'NL']], [[1879, 1884, 'Cleveland', 'Lakers', 'CLK', '#2f6fb0', '#f2f2f2', 'NL']], [[1879, 1879, 'Syracuse', 'Salts', 'SYR', '#c65a1a', '#f2f2f2', 'NL']], [[1879, 1882, 'Troy', 'Collars', 'TRO', '#2c6b4f', '#f2f2f2', 'NL']], [[1880, 1882, 'Worcester', 'Rubies', 'WOR', '#8c1c3a', '#f2f2f2', 'NL']],
  [[1881, 1888, 'Detroit', 'Wolves', 'DTW', '#5b2333', '#e2c044', 'NL']], [[1885, 1886, 'St. Louis', 'Maroons', 'SLN', '#6a1a2b', '#f2f2f2', 'NL']], [[1886, 1886, 'Kansas City', 'Cowhands', 'KCC', '#7a5230', '#e8d8b0', 'NL']], [[1886, 1889, 'Washington', 'Delegates', 'WAD', '#23365f', '#c8102e', 'NL']], [[1887, 1889, 'Indianapolis', 'Hoosiers', 'IND', '#9a1f2e', '#f0d9a0', 'NL']],
  [[1889, 1899, 'Cleveland', 'Scorpions', 'CLS', '#1f2a44', '#c04a2b', 'NL'], [1887, 1888, 'Cleveland', 'Scorpions', 'CLS', '#1f2a44', '#c04a2b', 'AA']],
  [[1892, 1899, 'Louisville', 'Colonels', 'LOU', '#7a1f2b', '#d9c27a', 'NL'], [1882, 1891, 'Louisville', 'Colonels', 'LOU', '#7a1f2b', '#d9c27a', 'AA']], [[1892, 1899, 'Baltimore', 'Terrapins', 'BLO', '#d9771e', '#111111', 'NL'], [1882, 1891, 'Baltimore', 'Terrapins', 'BLO', '#d9771e', '#111111', 'AA']],
  [[1882, 1890, 'Philadelphia', 'Mechanics', 'PHM', '#1b3e90', '#f2f2f2', 'AA']], [[1883, 1887, 'New York', 'Gothams', 'NYG', '#2d6a4f', '#f2f2f2', 'AA']], [[1883, 1884, 'Columbus', 'Buckeyes', 'CBB', '#8c2f39', '#f2f2f2', 'AA']], [[1884, 1884, 'Toledo', 'Blue Jackets', 'TLB', '#275d9c', '#f2f2f2', 'AA']], [[1884, 1884, 'Indianapolis', 'Capitals', 'INC', '#31572c', '#ecf39e', 'AA']], [[1884, 1884, 'Washington', 'Monuments', 'WAM', '#4a5568', '#f2f2f2', 'AA']],
  [[1888, 1889, 'Kansas City', 'Drovers', 'KCD', '#7a5230', '#f1c27d', 'AA']], [[1889, 1891, 'Columbus', 'Solons', 'CBS', '#3b2f63', '#f2f2f2', 'AA']], [[1890, 1890, 'Toledo', 'Millers', 'TLM', '#6b705c', '#ffe8d6', 'AA']], [[1890, 1890, 'Rochester', 'Flour City', 'ROC', '#8d99ae', '#edf2f4', 'AA']], [[1890, 1890, 'Syracuse', 'Stars', 'SYS', '#d9772b', '#1d3557', 'AA']],
  [[1891, 1891, 'Boston', 'Commons', 'BSC', '#a4161a', '#f2f2f2', 'AA']], [[1891, 1891, 'Milwaukee', 'Brewers Nine', 'MLN', '#b08d3c', '#1b1b1b', 'AA']], [[1892, 1899, 'Washington', 'Senators Nine', 'WAN', '#1d3461', '#e8ebf0', 'NL'], [1891, 1891, 'Washington', 'Senators Nine', 'WAN', '#1d3461', '#e8ebf0', 'AA']], [[1891, 1891, 'Philadelphia', 'New Mechanics', 'PHN', '#1b3e90', '#e8c34a', 'AA']],
  // ---- Negro Leagues, 1920-1948 ----
  [[1937, 1948, 'Chicago', 'Giant Americans', 'CGA', '#7b1e2b', '#f2f2f2', 'NAL'], [1920, 1936, 'Chicago', 'Giant Americans', 'CGA', '#7b1e2b', '#f2f2f2', 'NNL']], [[1937, 1948, 'Kansas City', 'Regents', 'KCR', '#a11d2b', '#f0e6c8', 'NAL'], [1920, 1936, 'Kansas City', 'Regents', 'KCR', '#a11d2b', '#f0e6c8', 'NNL']],
  [[1920, 1931, 'Indianapolis', 'Alphabets', 'IAB', '#1f4e79', '#f2f2f2', 'NNL']], [[1920, 1931, 'St. Louis', 'Comets', 'SLC', '#c28e0e', '#1b1b1b', 'NNL']], [[1920, 1931, 'Detroit', 'Norths', 'DTN', '#2b2d42', '#ef233c', 'NNL']], [[1920, 1932, 'Cincinnati', 'Cubanos', 'CNC', '#0b6e4f', '#f2f2f2', 'NNL']],
  [[1937, 1948, 'Memphis', 'Red Caps', 'MEM', '#b3202c', '#f2f2f2', 'NAL'], [1924, 1936, 'Memphis', 'Red Caps', 'MEM', '#b3202c', '#f2f2f2', 'NNL']], [[1937, 1948, 'Birmingham', 'Barons', 'BIR', '#1b1b1b', '#c0a062', 'NAL'], [1924, 1936, 'Birmingham', 'Barons', 'BIR', '#1b1b1b', '#c0a062', 'NNL']],
  [[1929, 1948, 'Homestead', 'Graycoats', 'HOM', '#5d6770', '#1d3557', 'NNL']], [[1932, 1938, 'Pittsburgh', 'Crawlers', 'PTC', '#8c1c13', '#f2f2f2', 'NNL']], [[1929, 1948, 'Baltimore', 'Elites', 'BLE', '#2a4d9b', '#e8c34a', 'NNL'], [1923, 1928, 'Baltimore', 'Elites', 'BLE', '#2a4d9b', '#e8c34a', 'ECL']], [[1933, 1948, 'Newark', 'Falcons', 'NWK', '#1d3557', '#d62828', 'NNL']], [[1933, 1948, 'Philadelphia', 'Comets', 'PHC', '#7a1f5c', '#f2f2f2', 'NNL']],
  [[1932, 1948, 'New York', 'Cubanos', 'NYQ', '#006d5b', '#e63946', 'NNL'], [1923, 1928, 'New York', 'Cubanos', 'NYQ', '#006d5b', '#e63946', 'ECL']], [[1923, 1928, 'Darby', 'Daisies', 'DBY', '#274690', '#f2f2f2', 'ECL']], [[1923, 1928, 'Atlantic City', 'Boardwalkers', 'ACB', '#386fa4', '#f2d0a4', 'ECL']],
  [[1937, 1948, 'Cleveland', 'Buckeye Stars', 'CLB', '#9d0208', '#ffd166', 'NAL']], [[1937, 1948, 'Indianapolis', 'Jesters', 'IJE', '#3a5a40', '#ffb703', 'NAL']],
].map((e, i) => e.map(x => x.slice()).sort((a, b) => a[0] - b[0]));
const E = { from: 0, to: 1, city: 2, name: 3, abbr: 4, c1: 5, c2: 6, lg: 7 };
// market size: attendance and wealth
const MARKET = { 'New York': 1.35, Brooklyn: 1.12, 'Los Angeles': 1.3, Chicago: 1.18, Philadelphia: 1.05, Boston: 1.12, 'San Francisco': 1.08, Detroit: .98, 'St. Louis': 1, Toronto: 1.05, Texas: 1.05, Houston: 1.05, Atlanta: 1.05, Cleveland: .92, Pittsburgh: .88, Cincinnati: .88, Milwaukee: .85, 'Kansas City': .84, Oakland: .83, 'Tampa Bay': .8, Miami: .82, Minnesota: .93, Montreal: .85, Washington: .97, Seattle: .98, 'San Diego': .97, Colorado: .95, Arizona: .93, Baltimore: .94, Louisville: .8, Providence: .78, Buffalo: .78 };
const market = (city) => MARKET[city] || .88;
const DIV = { // league -> division lists by franchise id
  69: { AL: { East: [2, 1, 6, 7, 0, 14, 22, 3], West: [11, 5, 8, 9, 12, 13] }, NL: { East: [20, 19, 17, 18, 23, 24, 16], West: [15, 21, 10, 27, 28, 29, 26] } },
  94: { AL: { East: [0, 1, 2, 3, 4], Central: [5, 6, 8, 9, 7], West: [11, 12, 13, 14, 10] }, NL: { East: [15, 16, 17, 18, 19], Central: [20, 21, 22, 23, 24, 10], West: [25, 26, 27, 28, 29] } },
};
function eraAt(L, f, y) { const es = L.eras[f]; if (!es) return null; for (const e of es) if (y >= e[0] && y <= e[1]) return e; return null; }
function lastEra(L, f, y) { const es = L.eras[f]; let r = es[0]; for (const e of es) if (e[0] <= y) r = e; return r || FRAN[f][0]; }
function ident(L, f, y) { const e = eraAt(L, f, y) || lastEra(L, f, y); return { city: e[2], name: e[3], abbr: e[4], c1: e[5], c2: e[6], lg: e[7] }; }
const clubName = (L, f, y) => { const i = ident(L, f, y === undefined ? L.year : y); return i.city + ' ' + i.name; };
function activeAt(L, y) { const o = []; for (let f = 0; f < L.eras.length; f++) if (L.eras[f] && eraAt(L, f, y)) o.push(f); return o; }
function copyEras() { return FRAN.map(e => e.map(x => x.slice())); }
// freeze today's clubs forever
function freezeEras(L, y) { L.eras = L.eras.map((es) => { const k = es.filter(e => e[0] <= y); const c = k.find(e => y <= e[1]); if (c) c[1] = NOW; return k; }); }
function divisions(L, y, lg, ids) {
  if (y < 1969 || isNeg(lg)) return { '': ids };
  const D = DIV[y < 1994 ? 69 : 94][lg]; if (!D) return { '': ids };
  const out = {}; for (const d in D) out[d] = [];
  for (const f of ids) { let d = null; for (const k in D) if (D[k].includes(f)) d = k;
    if (y < 1994 && f === 14 && y >= 1972) d = 'West'; if (y < 1994 && f === 22 && y < 1972) d = 'West'; if (y >= 1994 && y < 1998 && f === 7) d = 'East'; if (y >= 1994 && f === 22 && lg === 'AL') d = 'Central'; if (y >= 1994 && y < 2013 && f === 10) d = 'Central'; if (d && !out[d]) d = null;
    if (!d) d = Object.keys(out).sort((a, b) => out[a].length - out[b].length)[0]; out[d].push(f); }
  return out;
}
function leaguesAt(L, y) { const o = {}; for (const f of activeAt(L, y)) { const g = eraAt(L, f, y)[7]; (o[g] = o[g] || []).push(f); } return o; }
const LG_ORDER = ['NL', 'AL', 'AA', 'NNL', 'ECL', 'NAL'];
const lgSort = (o) => LG_ORDER.filter(k => o[k]);
