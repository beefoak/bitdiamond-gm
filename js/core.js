'use strict';
// ================= RNG / helpers =================
const R = (() => {
  let s = (Date.now() ^ 0x9e3779b9) >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare = null;
  const o = {
    seed: (n) => { s = n >>> 0; spare = null; }, next: rnd,
    rand: (a = 0, b = 1) => a + rnd() * (b - a),
    int: (a, b) => Math.floor(a + rnd() * (b - a + 1)),
    gauss: (m = 0, sd = 1) => { if (spare !== null) { const v = spare; spare = null; return m + sd * v; } let u = 0; while (!u) u = rnd(); const v = rnd(), k = Math.sqrt(-2 * Math.log(u)); spare = k * Math.sin(2 * Math.PI * v); return m + sd * k * Math.cos(2 * Math.PI * v); },
    pick: (arr) => arr[Math.floor(rnd() * arr.length)],
    chance: (p) => rnd() < p,
    weighted: (items, wfn) => { let tot = 0; const ws = items.map(i => { const w = Math.max(0, wfn(i)); tot += w; return w; }); let r = rnd() * tot; for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; } return items[items.length - 1]; },
    shuffle: (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
    poisson: (lam) => { if (lam <= 0) return 0; if (lam > 30) return Math.max(0, Math.round(o.gauss(lam, Math.sqrt(lam)))); const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; },
    binom: (n, p) => { if (n <= 0 || p <= 0) return 0; if (p >= 1) return n; if (n < 12) { let k = 0; for (let i = 0; i < n; i++) if (rnd() < p) k++; return k; } const v = n * p * (1 - p); return clamp(v > 6 ? Math.round(o.gauss(n * p, Math.sqrt(v))) : o.poisson(n * p), 0, n); },
  };
  return o;
})();
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function sum(arr, f) { let s = 0; for (const x of arr) s += f ? f(x) : x; return s; }
function lerpT(tbl, y) { if (y <= tbl[0][0]) return tbl[0].slice(1); for (let i = 1; i < tbl.length; i++) if (y <= tbl[i][0]) { const a = tbl[i - 1], b = tbl[i], f = (y - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * f); } return tbl[tbl.length - 1].slice(1); }
function money(v) { const n = v < 0 ? '-' : ''; v = Math.abs(v); return n + (v >= 1e9 ? '$' + (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? '$' + (v / 1e6).toFixed(v >= 1e8 ? 0 : 1) + 'M' : v >= 1e5 ? '$' + Math.round(v / 1e3) + 'K' : '$' + Math.round(v).toLocaleString('en-US')); }
function hashStr(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function nice(v) { if (v <= 0) return 0; const m = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / m) * m; }

// ================= Positions / ratings (20-80, 50 = average big leaguer) =================
const POS = ['C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'DH', 'SP', 'RP'];
const FIELD = ['C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];
const POS_NAMES = { C: 'Catcher', '1B': 'First base', '2B': 'Second base', '3B': 'Third base', SS: 'Shortstop', LF: 'Left field', CF: 'Center field', RF: 'Right field', DH: 'Designated hitter', SP: 'Starting pitcher', RP: 'Relief pitcher', P: 'Pitcher' };
const isP = (p) => p.pos === 'SP' || p.pos === 'RP';
const HIT_T = ['con', 'pow', 'eye', 'kav', 'spd', 'fld', 'arm', 'cat', 'bnt'];
const PIT_T = ['vel', 'mov', 'ctl', 'sta', 'hld'];
const TOOL = { con: 'Contact', pow: 'Power', eye: 'Eye', kav: 'Avoid K', spd: 'Speed', fld: 'Fielding', arm: 'Arm', cat: 'Catching', bnt: 'Bunting', vel: 'Velocity', mov: 'Movement', ctl: 'Control', sta: 'Stamina', hld: 'Hold runners' };
// pitch types: name, first year, last year
const PITCH = { FB: ['Fastball', 1876, 9999], CB: ['Curveball', 1876, 9999], CH: ['Changeup', 1876, 9999], SI: ['Sinker', 1884, 9999], SB: ['Spitball', 1902, 1920], SC: ['Screwball', 1900, 1999], KN: ['Knuckleball', 1908, 9999], SL: ['Slider', 1935, 9999], FS: ['Splitter', 1975, 9999], CT: ['Cutter', 1990, 9999], SW: ['Sweeper', 2019, 9999] };
const SH = { C: -6, '1B': 6, '2B': -3, '3B': 0, SS: -5, LF: 3, CF: 0, RF: 4, DH: 7 };
const WO = { C: .62, '1B': .95, '2B': .76, '3B': .8, SS: .66, LF: .92, CF: .76, RF: .92, DH: 1 };
const WD = { C: .5, '1B': .15, '2B': .38, '3B': .32, SS: .5, LF: .18, CF: .38, RF: .2, DH: 0 };
function offR(a) { return .36 * a.con + .32 * a.pow + .2 * a.eye + .12 * a.kav; }
function rawDef(a, pos) {
  switch (pos) { case 'C': return .7 * a.cat + .3 * a.arm; case '1B': return .8 * a.fld + .2 * a.spd; case '2B': return .75 * a.fld + .25 * a.spd; case '3B': return .7 * a.fld + .3 * a.arm; case 'SS': return .6 * a.fld + .2 * a.arm + .2 * a.spd; case 'LF': return .5 * a.fld + .4 * a.spd + .1 * a.arm; case 'CF': return .5 * a.fld + .5 * a.spd; case 'RF': return .4 * a.fld + .3 * a.arm + .3 * a.spd; }
  return 50;
}
// how well he knows a position, 0-1. Learned positions live in p.px; close relatives come partly free.
// p.np is set only while a player is still learning a new main position.
const NEAR = { '1B': { LF: .6, '3B': .8, C: .5, RF: .5, DH: .7 }, '2B': { SS: .95, '3B': .75 }, '3B': { SS: .85, '2B': .7, '1B': .5 }, SS: { '2B': .65, '3B': .5 }, LF: { CF: 1, RF: .95, '1B': .4 }, CF: { LF: .55, RF: .65 }, RF: { CF: .95, LF: .85 } };
function fam(p, pos) { if (pos === 'DH') return 1; const own = p.np || 1; if (pos === p.pos) return own; let f = (p.px && p.px[pos]) || 0; const n = NEAR[pos]; if (n && n[p.pos]) f = Math.max(f, n[p.pos] * own); return Math.max(f, pos === 'C' ? 0 : .25); }
function defAt(p, pos) { if (pos === 'DH') return 50; return rawDef(p.a, pos) - (1 - fam(p, pos)) * 32; }
function repR(pt, k) { const v = pt.map(x => x[k]).sort((a, b) => b - a); return v.length > 2 ? v[0] * .5 + v[1] * .3 + v[2] * .2 : v.length > 1 ? v[0] * .6 + v[1] * .4 - 2 : (v[0] || 40) - 4; }
function stuff(p) { return .5 * p.a.vel + .5 * repR(p.pt, 1); }
function hitOvr(a, pos, def) { return 50 + (offR(a) - 50 - SH[pos]) * WO[pos] + ((def === undefined ? rawDef(a, pos) : def) - 50) * WD[pos] + (a.spd - 50) * .06; }
function pitOvr(a, pt, k, pos) { return .36 * (.5 * a.vel + .5 * repR(pt, k)) + .3 * a.mov + .34 * a.ctl + (pos === 'SP' ? (a.sta - 50) * .08 : 0); }
function ovrAt(p, pos) { if (isP(p)) return pos === 'SP' && p.pos === 'RP' ? p.ovr - 8 - Math.max(0, 45 - p.a.sta) * .3 : p.ovr; return hitOvr(p.a, pos, defAt(p, pos)); }
function setOvr(p) {
  if (isP(p)) { p.ovr = Math.round(pitOvr(p.a, p.pt, 1, p.pos)); p.pot = Math.max(p.ovr, Math.round(pitOvr(p.p, p.pt, 2, p.pos))); }
  else { p.ovr = Math.round(hitOvr(p.a, p.pos, defAt(p, p.pos))); p.pot = Math.max(p.ovr, Math.round(hitOvr(p.p, p.pos))); }
}
// ---------- changing and learning positions ----------
const LEARN_K = { C: .6, SS: .75, CF: .85, '2B': .9, '3B': .95, LF: 1.15, RF: 1.15, '1B': 1.25 };
const posChoices = (L, p) => isP(p) ? ['SP', 'RP'] : L.clubs[p.tid] && rules(L).dh(L.clubs[p.tid].lg) || p.pos === 'DH' ? [...FIELD, 'DH'] : FIELD;
function learnRate(p, pos) { return (LEARN_K[pos] || 1) * (p.age < 24 ? 1.15 : p.age > 30 ? .8 : 1) * (.6 + p.mk.ch * .008); }
// one dose of work at a position; returns true when he has mastered it
function learn(p, pos, k) { const f = fam(p, pos); if (isP(p) || pos === 'DH' || f >= 1) return false; let n = Math.round((f + k * learnRate(p, pos) * (1.05 - f)) * 1000) / 1000; const done = n >= .97; if (done) n = 1; if (pos === p.pos) { if (done) delete p.np; else p.np = n; setOvr(p); } else { p.px = p.px || {}; p.px[pos] = n; } if (done && p.plan && p.plan.pos === pos) p.plan.pos = null; return done; }
// make another position his main one. What he already knows is kept; what he does not know must be learned.
function setPos(L, p, pos) {
  if (pos === p.pos) return 'He already plays there.'; if (!posChoices(L, p).includes(pos)) return isP(p) ? 'Pitchers can only start or relieve.' : 'He cannot play there.'; const was = p.pos;
  if (!isP(p)) { const k = {}; for (const q of FIELD) { const f = fam(p, q); if (f > .25) k[q] = Math.round(f * 1000) / 1000; } const f = pos === 'DH' ? 1 : Math.max(.1, k[pos] || (pos === 'C' ? .1 : .25)); delete k[pos]; p.px = k; p.pos = pos; if (f < .97) p.np = f; else delete p.np; if (p.plan && p.plan.pos === pos) p.plan.pos = null; } else { p.pos = pos; p.role = pos === 'SP' ? 'SP' : 'MR'; }
  setOvr(p); for (const r of (L.rep && L.rep[p.id]) || []) { const e = gradeOvr(p, r.g); r.o = e[0]; r.f = e[1]; } (p.log = p.log || []).push([L.year, `Moved from ${was} to ${pos}`]); const c = L.clubs[p.tid]; if (c) { if (isP(p) && c.rot) { c.rot = c.rot.filter(i => i !== p.id); } c._d = 1; c._lu = null; } return null;
}
function r20(v) { return clamp(Math.round(v), 20, 80); }

// ================= Names, birthplaces =================
const FIRST = [
  [1890, 'Abner Albert Alfred Amos Andrew Anson Archie Arthur August Bernard Bert Charles Charlie Clarence Claude Cornelius Daniel David Dennis Ed Edgar Edward Elmer Ernest Eugene Ezra Frank Fred George Gus Harry Henry Herman Hiram Hugh Jack Jacob James Jeremiah Jesse Jim John Joseph Levi Lewis Louis Martin Matthew Michael Morris Ned Oliver Oscar Otto Patrick Peter Philip Robert Roger Sam Samuel Silas Theodore Thomas Tim Tom Walter Will William Willie'],
  [1918, 'Al Alvin Arnold Ben Bill Bob Carl Casey Cecil Charlie Chester Clarence Claude Clyde Curt Dave Dick Earl Ed Eddie Elmer Emil Ernie Floyd Frank Fred Gene George Glenn Grover Guy Hal Harold Harry Harvey Heinie Herb Homer Howard Hugh Irv Jack Jake Jim Jimmy Joe Johnny Ken Larry Lee Leo Lester Lloyd Lou Luke Marty Max Mel Mickey Milt Norm Ossie Paul Pete Ralph Ray Red Roy Rube Rudy Russ Sam Sid Stan Steve Ted Tom Tony Vern Vic Wally Walt Wes Willard Zeke'],
  [1948, 'Al Andy Art Bill Billy Bob Bobby Brooks Bruce Buddy Carl Chuck Clay Curt Dale Dave Dean Del Denny Dick Don Donn Duane Earl Ed Eddie Ernie Frank Fred Gary Gene George Gil Glen Gordy Hal Hank Harmon Harry Jack Jerry Jim Jimmy Joe John Johnny Ken Larry Lee Leon Lou Mack Marv Mel Mickey Mike Milt Norm Pete Phil Ralph Ray Rich Roger Ron Roy Russ Sam Sandy Smoky Stan Steve Ted Tom Tommie Vern Vic Wally Walt Wes Whitey Willie Woody'],
  [1975, 'Alan Andy Barry Ben Bill Bob Brad Brett Brian Bruce Bryan Carl Chris Chuck Craig Dale Dan Danny Darrell Darren Dave David Dean Dennis Don Doug Duane Dwight Eric Frank Fred Gary George Glenn Greg Jack Jay Jeff Jerry Jim Joe John Keith Ken Kent Kevin Kirk Kurt Lance Larry Lee Leon Lonnie Mark Marty Matt Mike Mitch Nick Paul Pete Phil Randy Ray Rich Rick Rob Robin Rod Ron Scott Shane Sid Steve Ted Terry Tim Todd Tom Tony Trevor Vince Wade Walt Willie'],
  [1995, 'Aaron Adam Alex Andre Andrew Austin Ben Blake Brad Brandon Brent Brett Brian Bryce Cameron Carter Casey Chad Chase Chris Clayton Cody Cole Colby Corey Craig Curtis Dallas Daniel Darren David Derek Devin Drew Dustin Dylan Eric Evan Garrett Gavin Grant Hunter Ian Jacob Jake James Jared Jason Jeremy Jesse Joey Jon Jordan Josh Justin Kevin Kyle Logan Lucas Marcus Matt Max Michael Mitch Nate Nathan Nick Patrick Phil Preston Reid Ryan Sean Shane Spencer Stephen Taylor Travis Trevor Tyler Tyson Zach'],
  [9999, 'Adrian Aidan Asher Ashton Beau Blaze Bobby Braden Brady Brayden Brock Bryson Caden Cade Caleb Cam Carson Chase Cole Colson Colton Connor Cooper Dax Dillon Drake Easton Eli Elijah Ethan Gage Garrett Gavin Grayson Gunnar Hayden Henry Hudson Isaac Jace Jack Jackson Jaden Jalen Jaxon Jett Jonah Kade Kaden Kellen Kyler Landon Levi Liam Luke Mason Micah Nolan Owen Parker Peyton Reese Riley Rowan Sawyer Seth Theo Tanner Trey Tristan Tucker Tyler Walker Wyatt Xavier Zane'],
].map(([y, s]) => [y, s.split(' ')]);
const LAST = "Abbott Adair Albright Alston Ames Archer Atwood Avery Bagley Bancroft Barlow Barnes Barrett Bassett Baxter Beckett Bell Benton Bishop Blackwell Boone Bostwick Bowers Bradley Brandt Brennan Briggs Brock Bryant Buckley Burke Burnham Byrne Cahill Calloway Cannon Carmody Carr Carver Casey Chandler Chapman Clancy Clark Cobbs Coleman Collins Conroy Cooley Corcoran Cortland Craig Crane Crosby Cullen Curran Dalton Daly Davenport Dawson Delaney Dempsey Dillard Dixon Donovan Dorsey Dougherty Doyle Drake Driscoll Dunbar Dunlap Easton Eckert Edwards Ellis Emmett Engle Everett Fallon Farrell Faulkner Finch Fitzgerald Flanagan Fletcher Flynn Foley Foster Fowler Fuller Gaffney Gallagher Garrison Gentry Gibbs Gilmore Glass Goodwin Grady Graves Greer Griffith Grimes Haas Hackett Haley Hammond Hanlon Harding Hargrove Harlan Harris Hartman Hastings Hawkins Hayes Heffernan Henning Herzog Hickman Higgins Hobbs Hodge Hoffman Hogan Holloway Hooper Howell Huff Hurley Ingram Irwin Jarvis Jennings Jessup Johnson Jones Kane Kearney Keller Kelso Kemp Kendall Kessler Kirby Knox Koch Kramer Lambert Landis Lang Larkin Lawler Leary Lockhart Logan Lowry Lynch Mack Madden Maguire Mahoney Malloy Manning Marsh Mason McBride McCall McCoy McDermott McGraw McKee McNally Mercer Merrill Metcalf Miller Monroe Mooney Moran Mullins Murdock Nash Nealon Nolan Norris Oakley O'Brien O'Dell O'Hara O'Leary Osborne Overton Pace Parrish Payne Pearson Pierce Pike Poole Porter Powell Prescott Purcell Quigley Quinn Radford Rafferty Ramsey Randall Reardon Redmond Reilly Rhodes Rickert Riggs Riordan Roach Roth Rowe Rucker Russell Rutledge Sadler Sanders Sawyer Schaefer Schmidt Schultz Sexton Shaw Sheridan Shields Simmons Slade Sloan Smith Snyder Spangler Stafford Stanton Steele Stoddard Sullivan Sutter Swann Sweeney Talbot Tanner Tate Taylor Teague Thatcher Thornton Tierney Todd Townsend Tucker Turner Tyler Vance Vaughn Wade Wagner Walker Wallace Walsh Ward Warner Weaver Webb Weiss Welch Weston Whitaker Whitfield Wilcox Wilkes Willard Williams Winslow Wolfe Woodruff Wright Yancey Yates York Zimmer".split(' ');
const LAST2 = "Bianchi Bruno Caruso Conti DeLuca DiNapoli Esposito Ferraro Gallo Lombardi Marino Moretti Palermo Ricci Rizzoli Romano Rossi Santoro Vitale Dombrowski Jablonski Kaminski Kowalski Lewandowski Majewski Nowicki Piotrowski Sadowski Wisniewski Zielinski Dvorak Horvath Kovacs Novak Petrovich Papadakis Anderson Bergstrom Carlson Lindgren Nilsson Swanson".split(' ');
const LAT_F = "Adalberto Adolfo Alejandro Alexis Alfredo Andres Angel Antonio Armando Bartolo Carlos Cesar Cristian Diego Eduardo Elier Emilio Enrique Ernesto Esteban Eugenio Felix Fernando Francisco Franklin Freddy Gerardo Gilberto Gustavo Hector Hernan Ignacio Ismael Ivan Jairo Javier Jesus Jorge Jose Juan Julio Leonel Luis Manuel Marcos Mario Mateo Miguel Moises Nelson Omar Orlando Oscar Pablo Pedro Rafael Ramon Raul Ricardo Roberto Rolando Ruben Salvador Santiago Sergio Tomas Vicente Victor Wilfredo Wilmer Yadiel Yordan".split(' ');
const LAT_L = "Acevedo Acosta Aguilar Almonte Alvarado Aponte Arias Avila Baez Barrios Batista Bautista Beltre Benitez Bonilla Caballero Cabrera Calderon Camacho Campos Cardenas Carrasco Castillo Cespedes Cordero Cordova Correa Cruz De La Rosa Delgado Diaz Dominguez Duran Encarnacion Escobar Espinal Estrada Familia Feliz Fernandez Figueroa Flores Fuentes Garcia Gomez Gonzalez Guerrero Guillen Gutierrez Guzman Heredia Hernandez Herrera Infante Jimenez Lara Liriano Lopez Lugo Machado Marte Martinez Medina Mejia Mendoza Mercado Molina Montero Morales Moreno Nunez Ortega Pacheco Padilla Paredes Pena Peralta Perez Pineda Polanco Quintero Ramirez Ramos Reyes Rincon Rios Rivera Rodriguez Rojas Rosario Ruiz Salazar Sanchez Santana Santos Segura Severino Silva Soriano Sosa Soto Suarez Tejada Torres Urena Valdez Vargas Vasquez Velasquez Villanueva Ynoa Zambrano".replace('De La Rosa', 'De_La_Rosa').split(' ').map(s => s.replace(/_/g, ' '));
const JP_F = 'Akira Daisuke Haruki Hayato Hideki Hiroshi Kazuo Keita Kenji Kenta Koji Makoto Masahiro Naoki Ryo Satoshi Shingo Shota Takashi Takumi Tetsuya Yoshi Yu Yuki Yusuke'.split(' '), JP_L = 'Aoyama Fujimoto Fukuda Hasegawa Hayashi Inoue Ishikawa Kimura Kobayashi Kondo Maeda Matsuda Mori Murata Nakamura Nishimura Ogawa Okada Saito Sakamoto Sasaki Takahashi Tanabe Watanabe Yamada Yoshimura'.split(' ');
const KR_F = 'Byung-ho Chan-woo Dae-sung Hyun-jin Jae-won Ji-hoon Jin-young Joon-ho Min-jae Sang-min Seung-ho Sung-min Tae-hyun Woo-jin'.split(' '), KR_L = 'Bae Choi Han Jang Jung Kang Kim Lee Lim Oh Park Seo Yoon'.split(' ');
const NICK = 'Lefty Red Dutch Doc Kid Babe Buck Deacon Chief Rube Pop Heinie Bugs Dizzy Smiley Foxy Germany Hooks Jumbo King Moose Pep Peanuts Rabbit Rip Schoolboy Silent Skeeter Slats Sleepy Spike Stubby Tiny Toots Wildfire Bubba Catfish Goose Oil-Can Pudge Skip Mudcat Duke Boog'.split(' ');
const TOWNS = {
  NE: 'Boston MA|Worcester MA|Providence RI|Hartford CT|New Haven CT|Brooklyn NY|Troy NY|Buffalo NY|Rochester NY|Syracuse NY|Newark NJ|Trenton NJ|Philadelphia PA|Reading PA|Scranton PA|Altoona PA|Pittsburgh PA|Baltimore MD|Portland ME|Manchester NH|Burlington VT|Wilmington DE',
  SO: 'Atlanta GA|Macon GA|Savannah GA|Birmingham AL|Mobile AL|Memphis TN|Nashville TN|Knoxville TN|New Orleans LA|Shreveport LA|Jackson MS|Little Rock AR|Charlotte NC|Durham NC|Greenville SC|Richmond VA|Norfolk VA|Louisville KY|Tampa FL|Jacksonville FL|Miami FL|Orlando FL|Houston TX|Dallas TX|San Antonio TX|Waco TX|Tulsa OK|Oklahoma City OK',
  MW: 'Chicago IL|Peoria IL|Rockford IL|Springfield IL|Detroit MI|Grand Rapids MI|Flint MI|Cleveland OH|Toledo OH|Akron OH|Dayton OH|Cincinnati OH|Indianapolis IN|Fort Wayne IN|Evansville IN|Milwaukee WI|Racine WI|St. Paul MN|Duluth MN|Des Moines IA|Davenport IA|St. Louis MO|Joplin MO|Kansas City MO|Wichita KS|Topeka KS|Omaha NE|Fargo ND',
  WE: 'San Francisco CA|Oakland CA|Sacramento CA|Fresno CA|San Jose CA|Los Angeles CA|Long Beach CA|Anaheim CA|Bakersfield CA|San Diego CA|Portland OR|Eugene OR|Seattle WA|Tacoma WA|Spokane WA|Denver CO|Pueblo CO|Phoenix AZ|Tucson AZ|Albuquerque NM|Salt Lake City UT|Boise ID|Las Vegas NV|Honolulu HI',
  CAN: 'Toronto ON|London ON|Hamilton ON|Montreal QC|Vancouver BC|Calgary AB|Winnipeg MB|Halifax NS',
};
for (const k in TOWNS) TOWNS[k] = TOWNS[k].split('|');
const LATC = { DOM: ['Dominican Republic', ['Santo Domingo', 'San Pedro de Macoris', 'Santiago', 'Bani', 'La Romana', 'San Cristobal']], VEN: ['Venezuela', ['Caracas', 'Maracay', 'Valencia', 'Maracaibo', 'Barquisimeto']], CUB: ['Cuba', ['Havana', 'Matanzas', 'Cienfuegos', 'Santiago de Cuba', 'Camaguey']], PUR: ['Puerto Rico', ['San Juan', 'Ponce', 'Carolina', 'Bayamon', 'Mayaguez']], MEX: ['Mexico', ['Monterrey', 'Culiacan', 'Hermosillo', 'Mexico City']], PAN: ['Panama', ['Panama City', 'Colon']], CUR: ['Curacao', ['Willemstad']], COL: ['Colombia', ['Cartagena', 'Barranquilla']] };
const ASIC = { JPN: ['Japan', ['Tokyo', 'Osaka', 'Yokohama', 'Sendai', 'Fukuoka', 'Hiroshima']], KOR: ['South Korea', ['Seoul', 'Busan', 'Gwangju', 'Daegu']] };
const REGIONS = { NE: 'Northeast', SO: 'South', MW: 'Midwest', WE: 'West', CAN: 'Canada', LAT: 'Latin America', ASI: 'East Asia' };
const LAT_SHARE = [[1876, 0], [1910, .004], [1945, .012], [1960, .06], [1975, .1], [1990, .16], [2002, .25], [2015, .3], [2030, .3]];
const ASI_SHARE = [[1994, 0], [1996, .004], [2010, .013], [2030, .018]];
const BLACK_SHARE = [[1946, 0], [1947, .01], [1955, .07], [1965, .15], [1975, .2], [1990, .18], [2005, .1], [2030, .08]];
function countryName(n) { return n === 'USA' ? 'United States' : n === 'CAN' ? 'Canada' : (LATC[n] || ASIC[n] || [n])[0]; }
// kind: undefined = whoever the majors would sign that year; 'BL' = a player shut out by the color line; 'ALL' = integrated pool
function rollOrigin(year, kind) {
  const lat = lerpT(LAT_SHARE, year)[0], asi = lerpT(ASI_SHARE, year)[0], x = R.next();
  const black = kind === 'BL' ? 1 : kind === 'ALL' && year < 1965 ? .14 : lerpT(BLACK_SHARE, year)[0];
  let reg, nat = 'USA', town, skin;
  if (kind === 'BL' ? R.chance(.12) : x < lat) {
    const old = year < 1962; nat = R.weighted(Object.keys(LATC), k => old ? { CUB: 8, PUR: 2, MEX: 1.5, VEN: 1, DOM: 1, PAN: .7 }[k] || 0 : { DOM: 9, VEN: 5.5, PUR: year < 1995 ? 4 : 1.8, CUB: 1.1, MEX: 1.2, PAN: .7, CUR: .4, COL: .5 }[k]);
    reg = 'LAT'; town = R.pick(LATC[nat][1]);
    skin = kind === 'BL' ? R.pick([3, 3, 4]) : (kind !== 'ALL' && year < 1947) ? R.pick([1, 2]) : R.weighted([1, 2, 3, 4], i => [0, 2, 4, 3, 1.4][i]);
  } else if (kind !== 'BL' && x < lat + asi) { nat = R.chance(.72) ? 'JPN' : 'KOR'; reg = 'ASI'; town = R.pick(ASIC[nat][1]); skin = R.pick([0, 1, 1]); }
  else if (R.chance(.012)) { nat = 'CAN'; reg = 'CAN'; town = R.pick(TOWNS.CAN); skin = kind === 'BL' ? 4 : 0; }
  else {
    const w = lerpT([[1876, 58, 6, 32, 4], [1910, 36, 20, 38, 6], [1940, 25, 34, 27, 14], [1970, 17, 34, 21, 28], [2000, 11, 44, 16, 29], [2030, 11, 47, 15, 27]], year);
    reg = R.weighted(['NE', 'SO', 'MW', 'WE'], k => kind === 'BL' ? { NE: 2, SO: 6, MW: 2, WE: .6 }[k] : w[['NE', 'SO', 'MW', 'WE'].indexOf(k)]); town = R.pick(TOWNS[reg]);
    skin = R.chance(black) ? R.pick([3, 4, 4]) : R.weighted([0, 1, 2], i => [6, 3, .5][i]);
  }
  return { nat, reg, town, skin };
}
const _famous = new Set('Willie Williams|Frank Robinson|Joe Jackson|Reggie Jackson|Pete Rose|Bob Gibson|Ken Griffey|Tom Seaver|Roger Clemens|Mike Trout|Walter Johnson|Randy Johnson|Ted Williams|Billy Williams|Pedro Martinez|Edgar Martinez|Manny Ramirez|Albert Pujols|Miguel Cabrera|Mariano Rivera|David Ortiz|Lou Brock|Casey Stengel|Tony Perez|Sammy Sosa|Juan Marichal|Juan Soto|Derek Jeter|John McGraw'.split('|'));
function rollName(o, birth) {
  for (;;) {
    let f, l;
    if (o.reg === 'LAT') { f = R.pick(LAT_F); l = R.pick(LAT_L); }
    else if (o.nat === 'JPN') { f = R.pick(JP_F); l = R.pick(JP_L); } else if (o.nat === 'KOR') { f = R.pick(KR_F); l = R.pick(KR_L); }
    else { const b = FIRST.findIndex(x => birth < x[0]); f = R.pick(FIRST[b < 0 ? FIRST.length - 1 : b][1]); l = o.skin < 3 && birth > 1895 && R.chance(.13) ? R.pick(LAST2) : birth > 1955 && o.skin < 3 && R.chance(.05) ? R.pick(LAT_L) : R.pick(LAST); }
    if (!_famous.has(f + ' ' + l)) return [f, l];
  }
}
function schoolOf(o, y, age) {
  const t = o.town.replace(/ [A-Z]{2}$/, '');
  if (o.reg === 'LAT') return y >= 1985 ? t + ' academy' : t + ' amateur club';
  if (o.reg === 'ASI') return age > 21 ? t + ' pro club' : t + ' high school';
  if (y < 1905) return R.pick(['nine', 'town team', 'works team', 'volunteer firemen']).replace(/^/, t + ' ');
  if (age >= 20 && R.chance(y < 1965 ? .35 : .93)) return R.pick(['State', 'Tech', 'A&M', 'College', 'University']).replace(/^/, t + ' ');
  return y < 1965 && R.chance(.4) ? t + R.pick([' mill team', ' semi-pros', ' Legion post']) : t + ' High';
}
function fullName(p) { return p.fn + ' ' + p.ln; }
function shortName(p) { return p.fn[0] + '. ' + p.ln; }
function htStr(h) { return Math.floor(h / 12) + "'" + (h % 12) + '"'; }

// ================= Players =================
const GEN_POS = [['C', 9], ['1B', 6], ['2B', 7], ['3B', 7], ['SS', 10], ['LF', 6], ['CF', 9], ['RF', 7], ['SP', 30], ['RP', 9]];
function rollPos(y) { const pw = y < 1890 ? .5 : y < 1950 ? .85 : 1, rp = y < 1935 ? 0 : y < 1970 ? .5 : 1; return R.weighted(GEN_POS, x => x[1] * (x[0] === 'SP' ? pw : x[0] === 'RP' ? rp : 1))[0]; }
const HMEAN = { C: { spd: -13, cat: 5, arm: 5, fld: -6 }, '1B': { spd: -9, arm: -6, fld: 0 }, '2B': { spd: 3, arm: -3, fld: 4 }, '3B': { spd: -2, arm: 5, fld: 2 }, SS: { spd: 5, arm: 6, fld: 7 }, LF: { spd: 2, arm: -3, fld: -2 }, CF: { spd: 11, arm: 1, fld: 5 }, RF: { spd: 1, arm: 6, fld: 0 } };
function shiftTo(p, key, target) { // move the tools that matter until the rating at p.pos hits the target
  const a = p[key];
  for (let i = 0; i < 5; i++) {
    const cur = isP(p) ? pitOvr(a, p.pt, key === 'a' ? 1 : 2, p.pos) : hitOvr(a, p.pos), d = target - cur;
    if (Math.abs(d) < .4) break;
    if (isP(p)) { a.vel = r20(a.vel + d * .8); a.mov = r20(a.mov + d); a.ctl = r20(a.ctl + d * 1.1); for (const x of p.pt) x[key === 'a' ? 1 : 2] = r20(x[key === 'a' ? 1 : 2] + d); }
    else { for (const t of ['con', 'pow', 'eye', 'kav']) a[t] = r20(a[t] + d); a.fld = r20(a.fld + d * .35); if (p.pos === 'C') a.cat = r20(a.cat + d * .5); }
  }
}
function rollPitches(y) {
  const have = Object.keys(PITCH).filter(k => k !== 'FB' && y >= PITCH[k][1] && y <= PITCH[k][2]);
  const n = y < 1884 ? R.int(1, 2) : R.weighted([1, 2, 3, 4], i => [0, 1, 4, 3.5, 1][i]), out = [['FB', 50, 50]];
  const w = { CB: 6, CH: 6, SI: 3, SB: 3, SC: .6, KN: .35, SL: 7, FS: 1.6, CT: 2, SW: 4 }, pool = have.slice();
  for (let i = 0; i < n && pool.length; i++) { const k = R.weighted(pool, x => w[x]); pool.splice(pool.indexOf(k), 1); out.push([k, 50, 50]); }
  return out;
}
function createPlayer(L, o) { // o: pos, cur, pot, age, year, kind, origin
  const y = o.year, or = o.origin || rollOrigin(y, o.kind), pos = o.pos || rollPos(y), pit = pos === 'SP' || pos === 'RP', [fn, ln] = rollName(or, y - o.age);
  const p = { id: L.nextPid++, fn, ln, nat: or.nat, reg: or.reg, town: or.town, skin: or.skin, pos, age: o.age, born: y - o.age, a: {}, p: {}, tid: -1, lv: null, ovr: 0, pot: 0 };
  if (y < 1960 && R.chance(.2)) p.nick = R.pick(NICK);
  p.sch = schoolOf(or, y, Math.min(o.age, 22));
  const thr = R.chance(pit ? .29 : ['1B', 'LF', 'CF', 'RF'].includes(pos) ? .22 : 0) ? 'L' : 'R';
  p.th = thr; p.bt = R.chance(.07) ? 'S' : thr === 'L' ? (R.chance(.9) ? 'L' : 'R') : (R.chance(.24) ? 'L' : 'R');
  if (pit) {
    p.pt = rollPitches(y); const type = R.pick(['pow', 'fin', 'bal', 'bal', 'mov']);
    const b = { vel: 50 + (type === 'pow' ? 8 : type === 'fin' ? -8 : 0), mov: 50 + (type === 'mov' ? 7 : 0), ctl: 50 + (type === 'fin' ? 7 : type === 'pow' ? -6 : 0), sta: pos === 'SP' ? 54 : 34, hld: 48 };
    for (const t of PIT_T) p.p[t] = r20(b[t] + R.gauss(0, t === 'sta' ? 8 : 6)); for (const x of p.pt) x[2] = r20(R.gauss(50, 7));
    p.ph = r20(R.gauss(27, 6));
  } else {
    const m = HMEAN[pos] || {}, tilt = R.pick(['pow', 'con', 'spd', 'eye', 'bal', 'bal']);
    for (const t of HIT_T) p.p[t] = r20(50 + (m[t] || 0) + (t === 'cat' && pos !== 'C' ? -22 : 0) + (tilt === t ? 7 : 0) + (tilt === 'pow' && t === 'kav' ? -8 : tilt === 'con' && t === 'pow' ? -8 : tilt === 'con' && t === 'kav' ? 6 : tilt === 'spd' && t === 'pow' ? -6 : 0) + R.gauss(0, 6.5));
    p.px = {}; if (R.chance(.45)) { const alt = { C: ['1B'], '1B': ['LF', '3B'], '2B': ['SS', '3B'], '3B': ['1B', '2B', 'LF'], SS: ['2B', '3B', 'CF'], LF: ['RF', '1B'], CF: ['LF', 'RF'], RF: ['LF', 'CF', '1B'] }[pos]; if (alt) p.px[R.pick(alt)] = Math.round(R.rand(.7, 1) * 100) / 100; }
  }
  const pot = clamp(Math.max(o.pot, o.cur), 22, 80), cur = clamp(o.cur, 20, 80);
  shiftTo(p, 'p', pot);
  const g = pot - cur;
  if (pit) { for (const t of PIT_T) p.a[t] = r20(p.p[t] - g * (t === 'vel' ? .5 : t === 'hld' ? .5 : 1) + R.gauss(0, g > 2 ? 2.5 : 0)); for (const x of p.pt) x[1] = r20(x[2] - g + R.gauss(0, g > 2 ? 3 : 0)); }
  else for (const t of HIT_T) p.a[t] = r20(p.p[t] - g * (t === 'spd' || t === 'arm' ? .1 : t === 'fld' ? .6 : 1.05) + R.gauss(0, g > 2 ? 3 : 0));
  shiftTo(p, 'a', cur);
  for (const t in p.a) if (p.p[t] < p.a[t]) p.p[t] = p.a[t]; if (p.pt) for (const x of p.pt) if (x[2] < x[1]) x[2] = x[1];
  const e = clamp((y - 1876) / 140, 0, 1);
  p.ht = Math.round(R.gauss((pit ? 71 : { C: 70, '1B': 72, '2B': 69, SS: 69.5 }[pos] || 70.5) - .5 + e * (pit ? 3.8 : 2.7), 1.7)); p.wt = Math.round(165 + e * 38 + (p.ht - 70 - e * 2.8) * 4 + (pit ? 0 : (p.p.pow - p.p.spd) * .35) + R.gauss(0, 8));
  p.mk = { we: r20(R.gauss(50, 11)), ch: r20(R.gauss(50, 11)), cp: r20(R.gauss(50, 11)), ld: r20(R.gauss(47, 11)) }; p.dur = r20(R.gauss(50, 12)); p.plt = Math.round(clamp(R.gauss(4, 3), -1, 12)); p.mor = 60;
  p.svc = 0; p.opt = 0; p.pro = 0; p.car = []; p.st = null; p.inj = null; if (o.gen) p.gen = 1;
  setOvr(p); return p;
}
// heavy workloads wear arms out, above all in the days of one- and two-man staffs
function armWear(p, outs) { const ip = outs / 3; if (!isP(p) || ip < 230) return; if (R.chance(clamp((ip - 230) / 620 * (1 - (p.dur - 50) * .008), 0, .62))) { const d = R.rand(3, 13); p.a.vel = clamp(p.a.vel - d, 20, 80); p.a.mov = clamp(p.a.mov - d * .8, 20, 80); p.a.ctl = clamp(p.a.ctl - d * .4, 20, 80); for (const t of ['vel', 'mov', 'ctl']) p.p[t] = Math.max(p.a[t], p.p[t] - d * .8); for (const x of p.pt) { x[1] = clamp(x[1] - d * .6, 20, 80); x[2] = Math.max(x[1], x[2] - d * .5); } setOvr(p); } }
function potGrade(v) { return v >= 70 ? 'A+' : v >= 65 ? 'A' : v >= 60 ? 'B+' : v >= 55 ? 'B' : v >= 50 ? 'C+' : v >= 45 ? 'C' : v >= 40 ? 'D' : 'F'; }
// A year (or a fraction, f) of growth or decline. k > 1 helps growth: coaching, level fit, makeup.
function develop(p, f, k, focus) {
  const pit = isP(p), pk = pit ? 27 : p.pos === 'C' ? 28 : 27, end = (pit ? 31 : 30) + (p.gen ? 1 : 0), keys = pit ? PIT_T : HIT_T, sq = Math.sqrt(f), before = p.ovr;
  const we = 1 + (p.mk.we - 50) * .008 + (p.mk.ch - 50) * .004;
  if (p.age <= pk) {
    const hot = R.chance(.05 * f * k), cold = R.chance(.07 * f / k);
    const base = clamp(.2 + (p.age - 17) * .021, .16, .42) * f * k * we * (hot ? 2 : cold ? 0 : 1), pd = R.gauss(p.gen ? .1 : -.35 - (p.age < 25 ? Math.max(0, p.pot - 51) * .085 : 0) - Math.max(0, p.pot - 72) * .12, 1.75) * f + (hot ? 3 * sq : cold ? -2.6 * sq : 0);
    const grow = (c, m, b) => c + Math.max(0, m - c) * clamp(base * R.rand(.4, 1.6) * b, 0, .9) + R.gauss(0, 1 * sq);
    for (const t of keys) { const b = focus === t ? 1.7 : 1; p.p[t] = p.p[t] + (t === 'spd' || t === 'arm' || t === 'vel' ? pd * .4 : pd) + R.gauss(0, 1.1 * sq) + (focus === t ? .5 * f : 0); p.a[t] = grow(p.a[t], p.p[t], b); }
    if (pit) for (const x of p.pt) { x[2] += pd + R.gauss(0, 1.4 * sq); x[1] = grow(x[1], x[2], focus === x[0] ? 1.8 : 1); }
    if (hot) p.brk = 1; if (cold) p.brk = -1;
  } else if (p.age <= end) { const d = R.gauss(.1, 1.3) * f; for (const t of keys) p.a[t] += d * .7 + R.gauss(t === 'spd' ? -.5 * f : t === 'eye' ? .4 * f : 0, .9 * sq); if (pit) for (const x of p.pt) x[1] += d * .7 + R.gauss(0, .9 * sq); }
  else {
    const n = p.age - end, d = -(R.rand(.3, 1.7) + n * R.rand(.24, .72)) * f * (p.gen ? .9 : 1) * (1 + Math.max(0, p.ovr - 62) * .03 + Math.max(0, n - 6) * .06) * (1 - (p.mk.we - 50) * .006);
    for (const t of keys) p.a[t] += (t === 'spd' || t === 'vel' ? d * 1.25 : t === 'eye' || t === 'ctl' ? d * .45 : t === 'sta' ? d * .8 : d) + R.gauss(0, .9 * sq);
    if (pit) for (const x of p.pt) x[1] += d + R.gauss(0, .8 * sq);
  }
  for (const t of keys) { p.a[t] = clamp(p.a[t], 20, 80); if (p.age > pk) p.p[t] = p.a[t]; else p.p[t] = clamp(p.p[t], p.a[t], 80); p.a[t] = Math.round(p.a[t] * 10) / 10; p.p[t] = Math.round(p.p[t] * 10) / 10; }
  if (pit) for (const x of p.pt) { x[1] = Math.round(clamp(x[1], 20, 80) * 10) / 10; x[2] = p.age > pk ? x[1] : Math.round(clamp(x[2], x[1], 80) * 10) / 10; }
  setOvr(p); if (p.ovr > (p.pk || 0)) { p.pk = p.ovr; p.pv = isP(p) ? [stuff(p), p.a.mov, p.a.ctl].map(Math.round) : [p.a.con, p.a.pow, p.a.eye, p.a.spd, p.a.fld].map(Math.round); }
  return p.ovr - before;
}
const INJ = [['Sore arm', 10, 7, 25, 'P'], ['Elbow strain', 5, 25, 80, 'P'], ['Shoulder strain', 5, 20, 90, 'P'], ['Blown-out elbow', 1.6, 200, 420, 'P', { vel: 3, ctl: 3 }], ['Torn rotator cuff', .5, 180, 400, 'P', { vel: 6, ctl: 4 }], ['Hamstring pull', 9, 10, 35, 'H', { spd: .5 }], ['Broken hand', 3, 30, 60, 'H'], ['Sprained ankle', 6, 8, 30, ''], ['Back spasms', 5, 7, 25, ''], ['Knee surgery', 1.2, 90, 240, 'H', { spd: 5 }], ['Oblique strain', 5, 15, 40, ''], ['Broken finger', 3, 20, 45, ''], ['Spiked at second base', 2, 5, 15, 'H'], ['Concussion', 1.6, 7, 40, ''], ['Illness', 5, 3, 12, '']];
function injNames(y, n) { return y < 1974 && n === 'Blown-out elbow' ? 'Dead arm' : y < 1960 && n === 'Torn rotator cuff' ? 'Ruined shoulder' : y < 1920 && n === 'Illness' ? 'Fever' : n; }
function rollInjury(p, y) { const pit = isP(p), k = R.weighted(INJ, x => x[4] === (pit ? 'H' : 'P') ? 0 : x[1]); let d = R.int(k[2], k[3]); if (y < 1974 && k[5] && pit) for (const t in k[5]) p.a[t] = clamp(p.a[t] - k[5][t] * R.rand(1, 3), 20, 80); else if (k[5]) for (const t in k[5]) if (p.a[t]) p.a[t] = clamp(p.a[t] - k[5][t] * R.next(), 20, 80); setOvr(p); p.inj = { n: injNames(y, k[0]), d }; (p.ih = p.ih || []).push([y, p.inj.n, d]); return p.inj; }

// ================= Stat lines (compact arrays) =================
const BK = ['g', 'pa', 'ab', 'r', 'h', 'd', 't', 'hr', 'bi', 'bb', 'k', 'sb', 'cs', 'hp', 'sh', 'sf', 'dp', 'e'], PK = ['g', 'gs', 'w', 'l', 'sv', 'cg', 'sho', 'o', 'h', 'r', 'er', 'hr', 'bb', 'k', 'hp', 'bf'];
const B = {}, P = {}; BK.forEach((k, i) => B[k] = i); PK.forEach((k, i) => P[k] = i);
const newB = () => new Array(BK.length).fill(0), newPl = () => new Array(PK.length).fill(0);
function addTo(a, b) { for (let i = 0; i < b.length; i++) a[i] += b[i]; return a; }
const avg = (s) => s[B.ab] ? s[B.h] / s[B.ab] : 0, obp = (s) => { const d = s[B.ab] + s[B.bb] + s[B.hp] + s[B.sf]; return d ? (s[B.h] + s[B.bb] + s[B.hp]) / d : 0; }, tb = (s) => s[B.h] + s[B.d] + 2 * s[B.t] + 3 * s[B.hr], slg = (s) => s[B.ab] ? tb(s) / s[B.ab] : 0, ops = (s) => obp(s) + slg(s);
const era = (s) => s[P.o] ? s[P.er] * 27 / s[P.o] : 0, whip = (s) => s[P.o] ? (s[P.h] + s[P.bb]) * 3 / s[P.o] : 0;
const f3 = (v) => v.toFixed(3).replace(/^0/, ''), ipS = (o) => Math.floor(o / 3) + '.' + (o % 3);
function sumRows(car, k, maj) { const t = k === 'b' ? newB() : newPl(); for (const r of car) if (r[k] && (!maj || !r.m)) addTo(t, r[k]); return t; }
const carWar = (car) => sum(car, r => r.m ? 0 : r.w || 0);
