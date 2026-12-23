// Toy Tycoon – leksakerna: linjerna, designerns steg, alla delar med uppfinningsår, delbyten, klassikerna (egna namn),
// trenderna per år, rivalerna och forskningsträdet. Allt som går att balansera ligger här.
//
// En del: { id, name, y (uppfinningsår), fp (forskningspoäng; 0 = finns från början), c (kr per st), a: [småbarn,
//   barn 4–7, barn 8–12, samlare] (0–3, hur mycket gruppen gillar delen), tags (teman), tier (tekniksteg), fam (familj),
//   art (bildens nyckel i assets/toys), need (kräver maskin) }
// Delar med y > startåret och fp > 0 måste forskas fram i labbet (de dyker upp i forskningen när året är inne).
import { t } from './i18n.js';

export const AUD = [
  { id: 'toddler', name: 'Småbarn', icon: 'aud_toddler', tech: 0.25 },
  { id: 'kid', name: 'Barn 4–7', icon: 'aud_kid', tech: 0.6 },
  { id: 'tween', name: 'Barn 8–12', icon: 'aud_tween', tech: 1 },
  { id: 'collector', name: 'Samlare', icon: 'aud_collector', tech: 0.5 },
];
const P = (id, name, y, fp, c, a, extra = {}) => ({ id, name, y, fp, c, a, tags: [], ...extra });

// ---------- figurer ----------
export const STOMME = [   // vilken sorts figur (bestämmer familjen som passar utan delbyten)
  P('doll', 'Docka', 1900, 0, 4, [1, 3, 2, 1], { fam: 'doll', desc: 'Klänning, hår att kamma, garderob.' }),
  P('hero', 'Äventyrsfigur', 1900, 0, 4, [0, 2, 3, 2], { fam: 'hero', desc: 'Modig hjälte med muskler och mantel.' }),
  P('plush', 'Gosedjur', 1900, 0, 3, [3, 3, 1, 1], { fam: 'plush', desc: 'Mjukt och kramigt.' }),
  P('robot', 'Robot', 1900, 0, 5, [1, 2, 3, 2], { fam: 'robot', desc: 'Plåt, rattar och antenner.' }),
  P('baby', 'Bebisdocka', 1900, 0, 4, [2, 3, 1, 0], { fam: 'baby', desc: 'Att mata, natta och bära runt.' }),
];
export const HEADS = [
  P('h_doll', 'Dockhuvud', 1900, 0, 3, [1, 3, 2, 1], { fam: 'doll', art: 'head_doll', tags: ['fashion'] }),
  P('h_baby', 'Bebishuvud', 1900, 0, 3, [3, 2, 0, 0], { fam: 'baby', art: 'head_baby' }),
  P('h_hero', 'Hjältehuvud', 1900, 0, 3, [0, 2, 3, 2], { fam: 'hero', art: 'head_hero', tags: ['adventure'] }),
  P('h_teddy', 'Nallehuvud', 1900, 0, 2, [3, 3, 1, 1], { fam: 'plush', art: 'head_teddy', tags: ['animal', 'cozy'] }),
  P('h_robot', 'Plåthuvud', 1900, 0, 3, [1, 2, 3, 2], { fam: 'robot', art: 'head_robot', tags: ['space', 'robot'] }),
  P('h_cat', 'Katthuvud', 1950, 150, 2, [3, 3, 1, 1], { fam: 'plush', art: 'head_cat', tags: ['animal', 'cozy'] }),
  P('h_pony', 'Ponnyhuvud', 1955, 220, 3, [2, 3, 2, 2], { fam: 'plush', art: 'head_pony', tags: ['animal', 'pony'] }),
  P('h_alien', 'Rymdvarelse', 1957, 260, 3, [1, 2, 3, 2], { fam: 'hero', art: 'head_alien', tags: ['space'] }),
  P('h_owl', 'Uggla', 1962, 240, 2, [2, 3, 1, 1], { fam: 'plush', art: 'head_owl', tags: ['animal'] }),
  P('h_monster', 'Snällt monster', 1968, 320, 3, [1, 3, 3, 2], { fam: 'hero', art: 'head_monster', tags: ['monster'] }),
  P('h_dino', 'Dinosaurie', 1975, 380, 3, [2, 3, 3, 2], { fam: 'plush', art: 'head_dino', tags: ['dino', 'animal'] }),
  P('h_frog', 'Kampgroda', 1987, 520, 3, [1, 3, 3, 2], { fam: 'hero', art: 'head_frog', tags: ['adventure', 'animal'] }),
];
export const HAIRS = [
  P('none', 'Inget', 1900, 0, 0, [1, 1, 1, 1]),
  P('hair_short', 'Kort hår', 1900, 0, 1, [1, 2, 2, 1], { art: 'hair_short' }),
  P('hair_long', 'Långt hår', 1900, 0, 2, [1, 3, 2, 1], { art: 'hair_long', tags: ['fashion'] }),
  P('hair_curly', 'Lockigt', 1900, 0, 2, [2, 3, 1, 1], { art: 'hair_curly' }),
  P('hat_cap', 'Keps', 1900, 0, 1, [1, 2, 2, 1], { art: 'hat_cap', tags: ['sport'] }),
  P('hat_cowboy', 'Cowboyhatt', 1900, 0, 2, [0, 3, 3, 2], { art: 'hat_cowboy', tags: ['west'] }),
  P('hat_crown', 'Krona', 1900, 0, 2, [2, 3, 1, 2], { art: 'hat_crown', tags: ['fantasy', 'fashion'] }),
  P('hair_ponytail', 'Hästsvans', 1950, 120, 2, [1, 3, 2, 1], { art: 'hair_ponytail', tags: ['fashion'] }),
  P('hat_space', 'Rymdhjälm', 1953, 200, 3, [1, 3, 3, 2], { art: 'hat_space', tags: ['space'] }),
  P('hat_knight', 'Riddarhjälm', 1956, 180, 3, [0, 2, 3, 2], { art: 'hat_knight', tags: ['fantasy', 'adventure'] }),
  P('hair_bun', 'Knut', 1960, 160, 2, [1, 2, 2, 2], { art: 'hair_bun', tags: ['fashion'] }),
  P('hat_pirate', 'Pirathatt', 1962, 200, 2, [0, 3, 3, 1], { art: 'hat_pirate', tags: ['pirate', 'adventure'] }),
  P('hair_mohawk', 'Tuppkam', 1978, 260, 2, [0, 1, 3, 2], { art: 'hair_mohawk', tags: ['sport', 'rad'] }),
  P('hat_wizard', 'Trollkarlshatt', 1981, 300, 2, [1, 3, 3, 2], { art: 'hat_wizard', tags: ['fantasy', 'magic'] }),
];
export const BODIES = [
  P('b_dress', 'Klänning', 1900, 0, 4, [1, 3, 2, 1], { fam: 'doll', art: 'body_dress', tags: ['fashion'] }),
  P('b_casual', 'Tröja och väst', 1900, 0, 3, [1, 2, 2, 1], { fam: 'doll', art: 'body_casual' }),
  P('b_hero', 'Hjältekropp', 1900, 0, 4, [0, 2, 3, 2], { fam: 'hero', art: 'body_hero', tags: ['adventure'] }),
  P('b_plush', 'Gosedjurskropp', 1900, 0, 3, [3, 3, 1, 1], { fam: 'plush', art: 'body_plush', tags: ['cozy'] }),
  P('b_robot', 'Plåtkropp', 1900, 0, 5, [1, 2, 3, 2], { fam: 'robot', art: 'body_robot', tags: ['robot', 'space'] }),
  P('b_onesie', 'Bebisdräkt', 1900, 0, 3, [3, 2, 0, 0], { fam: 'baby', art: 'body_onesie', tags: ['cozy'] }),
  P('b_armor', 'Rustning', 1955, 200, 5, [0, 2, 3, 3], { fam: 'hero', art: 'body_armor', tags: ['fantasy', 'adventure'] }),
  P('b_space', 'Rymddräkt', 1957, 260, 5, [1, 3, 3, 2], { fam: 'hero', art: 'body_space', tags: ['space'] }),
  P('b_ninja', 'Kampdräkt', 1983, 360, 4, [0, 2, 3, 2], { fam: 'hero', art: 'body_ninja', tags: ['adventure', 'sport'] }),
];
export const LEGS = [
  P('l_doll', 'Dockben', 1900, 0, 3, [1, 3, 2, 1], { fam: 'doll', art: 'legs_doll', tags: ['fashion'] }),
  P('l_jeans', 'Jeans och gympaskor', 1900, 0, 3, [1, 2, 2, 1], { fam: 'doll', art: 'legs_jeans' }),
  P('l_hero', 'Stövlar', 1900, 0, 3, [0, 2, 3, 2], { fam: 'hero', art: 'legs_hero', tags: ['adventure'] }),
  P('l_plush', 'Tassar', 1900, 0, 2, [3, 3, 1, 1], { fam: 'plush', art: 'legs_plush', tags: ['cozy'] }),
  P('l_robot', 'Larvfötter', 1900, 0, 5, [1, 2, 3, 2], { fam: 'robot', art: 'legs_robot', tags: ['robot'] }),
  P('l_wheels', 'Rullbas', 1950, 150, 4, [2, 3, 2, 1], { fam: 'robot', art: 'legs_wheels', tags: ['robot'] }),
  P('l_horse', 'Hästkropp', 1958, 280, 6, [1, 3, 3, 3], { fam: 'plush', art: 'legs_horse', tags: ['pony', 'fantasy'] }),
  P('l_tail', 'Sjöjungfrustjärt', 1966, 300, 4, [1, 3, 2, 2], { fam: 'doll', art: 'legs_tail', tags: ['fantasy', 'fashion'] }),
];
export const ACCS = [
  P('none', 'Inget', 1900, 0, 0, [1, 1, 1, 1]),
  P('acc_ball', 'Boll', 1900, 0, 1, [3, 2, 1, 0], { art: 'acc_ball', tags: ['sport'] }),
  P('acc_flower', 'Blomma', 1900, 0, 1, [2, 2, 1, 1], { art: 'acc_flower', tags: ['flower'] }),
  P('acc_book', 'Bok', 1900, 0, 1, [1, 2, 1, 1], { art: 'acc_book' }),
  P('acc_bottle', 'Nappflaska', 1900, 0, 1, [3, 2, 0, 0], { art: 'acc_bottle', tags: ['cozy'] }),
  P('acc_sword', 'Svärd', 1900, 0, 2, [0, 2, 3, 2], { art: 'acc_sword', tags: ['fantasy', 'adventure'] }),
  P('acc_bag', 'Handväska', 1952, 120, 2, [0, 3, 2, 1], { art: 'acc_bag', tags: ['fashion'] }),
  P('acc_comb', 'Kam', 1955, 100, 1, [1, 3, 1, 1], { art: 'acc_comb', tags: ['fashion', 'pony'] }),
  P('acc_shield', 'Sköld', 1956, 160, 2, [0, 2, 3, 2], { art: 'acc_shield', tags: ['fantasy', 'adventure'] }),
  P('acc_raygun', 'Strålpistol', 1957, 200, 2, [0, 3, 3, 2], { art: 'acc_raygun', tags: ['space'] }),
  P('acc_guitar', 'Gitarr', 1960, 180, 3, [0, 2, 3, 2], { art: 'acc_guitar', tags: ['music'] }),
  P('acc_wand', 'Trollstav', 1962, 180, 2, [1, 3, 2, 1], { art: 'acc_wand', tags: ['magic', 'fantasy'] }),
  P('acc_mic', 'Mikrofon', 1978, 220, 2, [0, 2, 3, 1], { art: 'acc_mic', tags: ['music'] }),
];
export const JOINTS = [   // rörlighet: ett tekniksteg som barnen förväntar sig av figurer
  P('j0', 'Stel', 1900, 0, 0, [2, 1, 0, 0], { tier: 0 }),
  P('j2', 'Vridbart huvud och armar', 1900, 0, 2, [2, 2, 1, 1], { tier: 1 }),
  P('j5', 'Ledad, 5 leder', 1964, 300, 5, [1, 3, 3, 2], { tier: 2 }),
  P('j12', 'Superledad, 12 leder', 1982, 520, 9, [0, 2, 3, 3], { tier: 3 }),
  P('j20', 'Samlarledad, 20 leder', 2004, 900, 15, [0, 1, 2, 3], { tier: 4 }),
];
export const FIG_TECH = [   // teknik i figuren
  P('t0', 'Ingen', 1900, 0, 0, [2, 1, 1, 1], { tier: 0 }),
  P('t_wind', 'Uppdragsfjäder', 1900, 0, 4, [1, 3, 2, 2], { tier: 1, desc: 'Går av sig själv en stund.' }),
  P('t_pull', 'Dragsnöre som pratar', 1960, 340, 8, [2, 3, 2, 1], { tier: 2, desc: 'Säger tio meningar.' }),
  P('t_light', 'Ljus på batteri', 1968, 360, 9, [2, 3, 3, 2], { tier: 3 }),
  P('t_sound', 'Ljudchip', 1978, 480, 14, [2, 3, 3, 2], { tier: 4 }),
  P('t_cassette', 'Berättarkassett', 1985, 600, 22, [3, 3, 1, 1], { tier: 5, desc: 'Läser sagor och rör munnen.' }),
  P('t_chip', 'Mikrochip som lär sig', 1998, 900, 26, [1, 3, 3, 2], { tier: 6 }),
  P('t_app', 'App och Bluetooth', 2012, 1300, 30, [0, 2, 3, 2], { tier: 7 }),
  P('t_ai', 'AI-röst', 2024, 2000, 40, [1, 3, 3, 3], { tier: 8, desc: 'Pratar och svarar på riktigt.' }),
];
export const SIZES = [
  P('s10', '10 cm', 1900, 0, -2, [0, 2, 3, 3], { mul: 0.6 }),
  P('s30', '30 cm', 1900, 0, 0, [2, 3, 2, 2], { mul: 1 }),
  P('s50', '50 cm', 1900, 0, 4, [3, 2, 1, 1], { mul: 1.6 }),
];

// ---------- fordon ----------
export const CARS = [
  P('car_sedan', 'Bil', 1900, 0, 6, [2, 3, 2, 2], { art: 'car_sedan', open: true }),
  P('car_truck', 'Lastbil', 1900, 0, 7, [3, 3, 2, 1], { art: 'car_truck', open: false }),
  P('car_train', 'Ånglok', 1900, 0, 8, [2, 3, 2, 3], { art: 'car_train', open: false }),
  P('car_pram', 'Dockvagn', 1900, 0, 7, [2, 3, 1, 1], { art: 'car_pram', open: true, tags: ['cozy'] }),
  P('car_plane', 'Flygplan', 1900, 0, 7, [2, 3, 3, 2], { art: 'car_plane', open: true }),
  P('car_bus', 'Buss', 1950, 120, 8, [3, 3, 1, 1], { art: 'car_bus', open: false }),
  P('car_tractor', 'Traktor', 1950, 120, 7, [3, 3, 1, 1], { art: 'car_tractor', open: true }),
  P('car_fire', 'Brandbil', 1952, 180, 8, [3, 3, 2, 1], { art: 'car_fire', open: true }),
  P('car_racer', 'Racerbil', 1955, 220, 8, [1, 3, 3, 3], { art: 'car_racer', open: true, tags: ['sport'] }),
  P('car_rocket', 'Rymdraket', 1957, 300, 9, [1, 3, 3, 2], { art: 'car_rocket', open: false, tags: ['space'] }),
  P('car_jeep', 'Terrängbil', 1965, 280, 8, [1, 3, 3, 2], { art: 'car_jeep', open: true, tags: ['adventure'] }),
  P('car_monster', 'Monstertruck', 1983, 460, 11, [0, 3, 3, 2], { art: 'car_monster', open: true, tags: ['rad', 'sport'] }),
];
export const WHEELS = [
  P('wheel_wood', 'Trähjul', 1900, 0, 1, [3, 2, 1, 2], { art: 'wheel_wood' }),
  P('wheel_tin', 'Plåthjul', 1900, 0, 2, [1, 2, 2, 3], { art: 'wheel_tin' }),
  P('wheel_spoke', 'Ekerhjul', 1900, 0, 2, [2, 2, 1, 2], { art: 'wheel_spoke' }),
  P('wheel_rubber', 'Gummihjul', 1952, 160, 3, [2, 3, 3, 2], { art: 'wheel_rubber' }),
  P('wheel_big', 'Terränghjul', 1972, 300, 5, [1, 3, 3, 2], { art: 'wheel_big', tags: ['rad'] }),
];
export const DRIVES = [
  P('d_pull', 'Dragsnöre', 1900, 0, 0, [3, 2, 0, 1], { tier: 0 }),
  P('d_wind', 'Uppdragsfjäder', 1900, 0, 4, [1, 3, 2, 2], { tier: 1 }),
  P('d_friction', 'Svänghjul (knuffa och släpp)', 1952, 180, 4, [2, 3, 2, 1], { tier: 1 }),
  P('d_battery', 'Batterimotor', 1956, 320, 10, [1, 3, 3, 2], { tier: 2 }),
  P('d_wire', 'Sladdfjärr', 1962, 420, 16, [0, 3, 3, 2], { tier: 3 }),
  P('d_rc', 'Radiostyrd', 1975, 700, 34, [0, 2, 3, 3], { tier: 4 }),
  P('d_rc2', 'Snabb radiostyrning', 1988, 900, 40, [0, 2, 3, 3], { tier: 5 }),
  P('d_transform', 'Förvandlas till robot', 1984, 800, 22, [0, 3, 3, 3], { tier: 5, desc: 'Fäll ut armar och ben!' }),
  P('d_app', 'Styrs med app', 2012, 1400, 36, [0, 2, 3, 2], { tier: 6 }),
  P('d_ai', 'Kör själv med AI', 2023, 2100, 48, [0, 2, 3, 3], { tier: 7 }),
];

// ---------- byggsatser ----------
export const BRICKS = [
  P('br_wood', 'Träklossar', 1900, 0, 4, [3, 2, 0, 1], { art: 'bricks_wood', mat: 'wood' }),
  P('br_click', 'Klickklossar', 1958, 0, 6, [1, 3, 3, 3], { art: 'bricks_click', classic: 'c_click' }),
  P('br_magnet', 'Magnetplattor', 1997, 900, 10, [2, 3, 2, 1], { art: 'bricks_magnet' }),
];
export const THEMES = [
  P('build_house', 'Hus', 1900, 0, 2, [2, 3, 2, 1], { art: 'build_house', tags: ['cozy'] }),
  P('build_car', 'Bil', 1900, 0, 2, [2, 3, 2, 1], { art: 'build_car' }),
  P('build_castle', 'Borg', 1950, 150, 3, [1, 3, 3, 2], { art: 'build_castle', tags: ['fantasy'] }),
  P('build_dollhouse', 'Dockhus', 1950, 140, 3, [2, 3, 1, 1], { art: 'build_dollhouse', tags: ['fashion', 'cozy'] }),
  P('build_rocket', 'Rymdbas', 1958, 220, 3, [1, 3, 3, 2], { art: 'build_rocket', tags: ['space'] }),
  P('build_city', 'Stad', 1962, 200, 3, [1, 3, 2, 2], { art: 'build_city' }),
  P('build_ship', 'Piratskepp', 1968, 280, 4, [0, 3, 3, 2], { art: 'build_ship', tags: ['pirate', 'adventure'] }),
  P('build_robot', 'Robot', 1978, 360, 4, [0, 2, 3, 3], { art: 'build_robot', tags: ['robot'] }),
  P('build_dino', 'Dinosaurie', 1990, 420, 4, [1, 3, 3, 2], { art: 'build_dino', tags: ['dino'] }),
];
export const PIECES = [
  P('p30', '30 bitar', 1900, 0, 0, [3, 2, 1, 0], { mul: 0.5 }),
  P('p120', '120 bitar', 1900, 0, 4, [1, 3, 2, 1], { mul: 1 }),
  P('p400', '400 bitar', 1965, 200, 12, [0, 2, 3, 2], { mul: 2 }),
  P('p1500', '1 500 bitar', 1985, 500, 30, [0, 0, 2, 3], { mul: 4 }),
];
export const FIGS = [   // småfigurer i satsen (huvudet väljs bland figurhuvudena)
  P('f0', 'Inga figurer', 1900, 0, 0, [1, 1, 1, 1], { n: 0 }),
  P('f2', 'Två småfigurer', 1974, 300, 3, [1, 3, 3, 2], { n: 2 }),
  P('f5', 'Fem småfigurer', 1980, 400, 7, [0, 3, 3, 3], { n: 5 }),
];
export const BUILD_TECH = [
  P('bt0', 'Ingen', 1900, 0, 0, [2, 2, 1, 1], { tier: 0 }),
  P('bt_crank', 'Vev och kugghjul', 1900, 0, 3, [0, 2, 2, 2], { tier: 1 }),
  P('bt_motor', 'Batterimotor', 1966, 380, 12, [0, 2, 3, 3], { tier: 2 }),
  P('bt_light', 'Lampor', 1975, 420, 8, [1, 3, 3, 2], { tier: 3 }),
  P('bt_prog', 'Programmerbar kloss', 1998, 1000, 40, [0, 1, 3, 3], { tier: 4 }),
  P('bt_app', 'Appstyrd', 2014, 1500, 36, [0, 2, 3, 2], { tier: 5 }),
];

// ---------- prylar och pyssel ----------
// classic: prylen är en klassiker – den forskas fram genom klassikerns ritning
export const GADGETS = [
  P('gad_top', 'Snurra', 1900, 0, 3, [3, 2, 1, 1], { art: 'gad_top' }),
  P('gad_yoyo', 'Jojo', 1900, 0, 2, [0, 3, 3, 1], { art: 'gad_yoyo' }),
  P('gad_ball', 'Studsboll', 1900, 0, 2, [3, 3, 2, 0], { art: 'gad_ball', tags: ['sport'] }),
  P('gad_marbles', 'Kulpåse', 1900, 0, 3, [0, 3, 3, 2], { art: 'gad_marbles' }),
  P('gad_kite', 'Drake', 1900, 0, 4, [0, 3, 3, 1], { art: 'gad_kite' }),
  P('gad_jumprope', 'Hopprep', 1900, 0, 2, [0, 3, 3, 0], { art: 'gad_jumprope', tags: ['sport'] }),
  P('gad_horse', 'Gunghäst', 1900, 0, 18, [3, 3, 0, 2], { art: 'gad_horse', tags: ['pony'] }),
  P('gad_duck', 'Draganka', 1900, 0, 5, [3, 2, 0, 1], { art: 'gad_duck', tags: ['animal'] }),
  P('gad_drum', 'Trumma', 1900, 0, 5, [3, 2, 1, 0], { art: 'gad_drum', tags: ['music'] }),
  P('gad_xylophone', 'Xylofon', 1900, 0, 6, [3, 2, 0, 0], { art: 'gad_xylophone', tags: ['music'] }),
  P('gad_tea', 'Teservis', 1900, 0, 7, [2, 3, 1, 1], { art: 'gad_tea', tags: ['cozy'] }),
  P('gad_clay', 'Kladdlera', 1955, 0, 3, [2, 3, 2, 0], { art: 'gad_clay', classic: 'c_clay' }),
  P('gad_disc', 'Flygtallrik', 1957, 0, 3, [0, 3, 3, 1], { art: 'gad_disc', classic: 'c_disc', tags: ['sport', 'space'] }),
  P('gad_hoop', 'Snurring', 1958, 0, 3, [0, 3, 3, 0], { art: 'gad_hoop', classic: 'c_hoop', tags: ['sport'] }),
  P('gad_drawboard', 'Vredritare', 1960, 0, 12, [1, 3, 3, 1], { art: 'gad_drawboard', classic: 'c_draw' }),
  P('gad_coil', 'Fjädertrappa', 1946, 160, 3, [1, 3, 2, 1], { art: 'gad_coil' }),
  P('gad_skates', 'Rullskridskor', 1960, 260, 20, [0, 2, 3, 1], { art: 'gad_skates', tags: ['sport', 'rad'] }),
  P('gad_rock', 'Stenkompis', 1975, 0, 1, [0, 2, 3, 3], { art: 'gad_rock', classic: 'c_rock' }),
  P('gad_memory', 'Fyrfärgsminnet', 1978, 0, 18, [0, 3, 3, 2], { art: 'gad_memory', classic: 'c_memory', tags: ['tech'] }),
  P('gad_cube', 'Vridkub', 1980, 0, 6, [0, 2, 3, 3], { art: 'gad_cube', classic: 'c_cube' }),
  P('gad_handheld', 'Fickspel', 1980, 800, 40, [0, 2, 3, 2], { art: 'gad_handheld', tags: ['tech'] }),
  P('gad_petegg', 'Fickdjur', 1996, 0, 12, [0, 3, 3, 2], { art: 'gad_petegg', classic: 'c_pet', tags: ['tech'] }),
  P('gad_owl', 'Pratuggla', 1998, 0, 24, [1, 3, 3, 2], { art: 'gad_owl', classic: 'c_owl', tags: ['tech', 'animal'] }),
  P('gad_cards', 'Monsterkort', 1999, 0, 2, [0, 2, 3, 3], { art: 'gad_cards', classic: 'c_cards', tags: ['monster'] }),
  P('gad_robodog', 'Robotvalp', 1999, 0, 60, [1, 3, 3, 3], { art: 'gad_robodog', classic: 'c_robodog', tags: ['tech', 'robot', 'animal'] }),
  P('gad_scooter', 'Sparkis', 2000, 0, 40, [0, 2, 3, 1], { art: 'gad_scooter', classic: 'c_scooter', tags: ['sport', 'rad'] }),
  P('gad_loom', 'Gummibandsvävare', 2013, 0, 4, [0, 3, 3, 1], { art: 'gad_loom', classic: 'c_loom', tags: ['fashion'] }),
  P('gad_slime', 'Slimesats', 2016, 0, 5, [0, 3, 3, 1], { art: 'gad_slime', classic: 'c_slime' }),
  P('gad_spinner', 'Fingersnurra', 2017, 0, 3, [0, 2, 3, 2], { art: 'gad_spinner', classic: 'c_spinner' }),
  P('gad_surprise', 'Överraskningsboll', 2017, 0, 8, [0, 3, 3, 3], { art: 'gad_surprise', classic: 'c_surprise', tags: ['fashion'] }),
  P('gad_popit', 'Poppis', 2020, 0, 3, [2, 3, 3, 1], { art: 'gad_popit', classic: 'c_popit' }),
  P('gad_blindbox', 'Monsterbox', 2024, 0, 9, [0, 2, 3, 3], { art: 'gad_blindbox', classic: 'c_blindbox', tags: ['monster'] }),
];
export const GAD_TECH = [
  P('g0', 'Ingen', 1900, 0, 0, [2, 2, 2, 2], { tier: 0 }),
  P('g_glow', 'Lyser i mörkret', 1958, 220, 2, [1, 3, 3, 1], { tier: 1 }),
  P('g_light', 'Blinkande ljus', 1970, 340, 6, [2, 3, 3, 1], { tier: 2 }),
  P('g_sound', 'Ljud och melodier', 1978, 460, 9, [2, 3, 2, 1], { tier: 3 }),
  P('g_scent', 'Doftar jordgubb', 1981, 300, 3, [2, 3, 2, 1], { tier: 3 }),
  P('g_chip', 'Mikrochip', 1996, 900, 18, [1, 3, 3, 2], { tier: 4 }),
  P('g_app', 'Kopplas till en app', 2012, 1300, 22, [0, 2, 3, 2], { tier: 5 }),
];

// ---------- gemensamt: material, färger, mönster, förpackning ----------
// need: maskinen som fabriken behöver för materialet (data.js MACHINES)
export const MATERIALS = [
  P('m_wood', 'Trä', 1900, 0, 2, [3, 2, 1, 2], { need: 'saw', tier: 0 }),
  P('m_cloth', 'Tyg och vadd', 1900, 0, 2, [3, 2, 0, 1], { need: 'sew', tier: 0 }),
  P('m_tin', 'Plåt', 1900, 0, 3, [0, 2, 2, 3], { need: 'press', tier: 0 }),
  P('m_plastic', 'Hårdplast', 1950, 300, 1, [1, 3, 3, 2], { need: 'mold', tier: 1 }),
  P('m_vinyl', 'Mjukplast', 1959, 380, 2, [2, 3, 2, 2], { need: 'mold', tier: 2 }),
  P('m_foam', 'Skumplast', 1969, 380, 1, [3, 3, 2, 0], { need: 'mold', tier: 2 }),
  P('m_plush', 'Minkplysch', 1985, 500, 3, [3, 3, 1, 2], { need: 'sew', tier: 3 }),
  P('m_recycled', 'Återvunnen plast', 2012, 1000, 2, [2, 3, 3, 2], { need: 'mold', tier: 4, tags: ['eco'] }),
  P('m_bio', 'Bioplast', 2020, 1400, 3, [2, 3, 3, 3], { need: 'mold', tier: 5, tags: ['eco'] }),
];
export const COLORS = [   // [ljus, mellan, mörk]
  { id: 'red', name: 'Röd', c: ['#ff7a6a', '#d9493d', '#a8323a'] },
  { id: 'blue', name: 'Blå', c: ['#7fb8f0', '#3b6fc2', '#2c4a8a'] },
  { id: 'yellow', name: 'Gul', c: ['#fff3a8', '#ffd95c', '#f2b33d'] },
  { id: 'green', name: 'Grön', c: ['#b8e07a', '#6cc05a', '#3e8f4a'] },
  { id: 'pink', name: 'Rosa', c: ['#fbd9e8', '#f29bb5', '#c76a8a'] },
  { id: 'purple', name: 'Lila', c: ['#d8b0e8', '#a874c8', '#6e4a96'] },
  { id: 'orange', name: 'Orange', c: ['#ffb36a', '#ee7b3a', '#b8542a'] },
  { id: 'teal', name: 'Turkos', c: ['#a8eee0', '#3aa89a', '#2a7468'] },
  { id: 'brown', name: 'Brun', c: ['#d9a066', '#b87a45', '#6b3f22'] },
  { id: 'white', name: 'Vit', c: ['#ffffff', '#e6e0d4', '#b0a898'] },
  { id: 'grey', name: 'Grå', c: ['#c4bdb0', '#948c80', '#615a52'] },
  { id: 'black', name: 'Svart', c: ['#615a52', '#3d2a3f', '#3a2226'] },
  { id: 'navy', name: 'Marin', c: ['#5a78b8', '#2c4a8a', '#1d2f5c'] },
  { id: 'mint', name: 'Mint', y: 1955, c: ['#d8fbe8', '#a6e8c8', '#6cc0a0'] },
  { id: 'neon', name: 'Neongrön', y: 1985, c: ['#e8ff8a', '#b8ff3a', '#6cc01a'] },
  { id: 'hotpink', name: 'Neonrosa', y: 1985, c: ['#ffb0e8', '#ff4fc0', '#c0208a'] },
  { id: 'gold', name: 'Guld', y: 1975, c: ['#fff3a8', '#e8b830', '#a87a18'] },
  { id: 'silver', name: 'Silver', y: 1957, c: ['#ffffff', '#c8d0dc', '#8a94a4'] },
];
export const SKINS = [
  { id: 's1', c: ['#ffe8d0', '#f6c9a3', '#e0a47c'] }, { id: 's2', c: ['#f6c9a3', '#e0a47c', '#b8774f'] },
  { id: 's3', c: ['#e0a47c', '#b8774f', '#8a5236'] }, { id: 's4', c: ['#b8774f', '#8a5236', '#5c3524'] },
  { id: 's5', c: ['#8a5236', '#5c3524', '#3d2418'] }, { id: 's6', name: 'Grön', y: 1950, c: ['#d8f8d0', '#a8e0a0', '#6cb070'] },   // grön (rymd/groda)
];
export const HAIRC = [
  { id: 'blond', name: 'Blond', c: ['#fff0a0', '#e8d07a', '#c0a050'] }, { id: 'brown', name: 'Brun', c: ['#b87a45', '#9a5c2e', '#5a3a24'] },
  { id: 'black', name: 'Svart', c: ['#5a4a5a', '#2e2224', '#1a1214'] }, { id: 'red', name: 'Röd', c: ['#ee7b3a', '#b8432f', '#7a2a1e'] },
  { id: 'grey', name: 'Grå', c: ['#e6e0d4', '#c4bdb0', '#948c80'] }, { id: 'pink', name: 'Rosa', y: 1965, c: ['#fbd9e8', '#f29bb5', '#c76a8a'] },
  { id: 'blue', name: 'Blå', y: 1975, c: ['#a6d8f0', '#5fa8e0', '#3b6fc2'] }, { id: 'purple', name: 'Lila', y: 1985, c: ['#d8b0e8', '#a874c8', '#6e4a96'] },
];
export const PATTERNS = [
  P('pat_none', 'Inget mönster', 1900, 0, 0, [1, 1, 1, 1]),
  P('pat_stripes', 'Ränder', 1900, 0, 1, [1, 2, 2, 1]),
  P('pat_dots', 'Prickar', 1900, 0, 1, [2, 2, 1, 1]),
  P('pat_check', 'Rutor', 1900, 0, 1, [1, 2, 1, 2]),
  P('pat_stars', 'Stjärnor', 1955, 100, 1, [2, 3, 2, 1], { tags: ['space'] }),
  P('pat_flowers', 'Blommor', 1966, 160, 1, [2, 3, 1, 1], { tags: ['flower'] }),
  P('pat_flames', 'Flammor', 1972, 200, 1, [0, 2, 3, 2], { tags: ['rad', 'sport'] }),
  P('pat_rainbow', 'Regnbåge', 1980, 260, 2, [2, 3, 2, 1], { tags: ['pony'] }),
  P('pat_glitter', 'Glitter', 1986, 320, 2, [1, 3, 2, 2], { tags: ['fashion'] }),
  P('pat_holo', 'Hologram', 2002, 700, 4, [0, 2, 3, 3], { tags: ['tech'] }),
];
export const PACKS = [
  P('pk_bag', 'Papperspåse', 1900, 0, 0, [1, 1, 0, 0], { tier: 0 }),
  P('pk_box', 'Kartong', 1900, 0, 2, [2, 2, 2, 1], { tier: 1 }),
  P('pk_window', 'Fönsterlåda', 1959, 240, 4, [2, 3, 2, 3], { tier: 2 }),
  P('pk_blister', 'Blisterkort', 1966, 260, 2, [1, 3, 3, 2], { tier: 2 }),
  P('pk_collector', 'Samlarbox', 1990, 600, 8, [0, 1, 3, 3], { tier: 3 }),
  P('pk_eco', 'Miljökartong', 2019, 900, 3, [2, 3, 3, 2], { tier: 4, tags: ['eco'] }),
  P('pk_surprise', 'Överraskningsförpackning', 2016, 900, 5, [1, 3, 3, 3], { tier: 4 }),
];

// ---------- linjerna och designerns steg ----------
// steg: { id, name, list (delarna), help } – list kan bero på designen. tech: det steg som mäts mot årets förväntan.
export const LINES = {
  figure: {
    name: 'Figurer', icon: 'line_figure', desc: 'Dockor, äventyrsfigurer, gosedjur och robotar.', tech: ['joints', 'tech'], base: 1,
    steps: [
      { id: 'stomme', name: 'Stomme', list: STOMME, help: 'Vilken sorts figur? Stommen bestämmer vilka delar som passar ihop.' },
      { id: 'head', name: 'Huvud', list: HEADS, help: 'Delar från en annan familj kräver ett delbyte i labbet.' },
      { id: 'hair', name: 'Hår och hatt', list: HAIRS, help: 'Hår, hattar och hjälmar.' },
      { id: 'body', name: 'Kropp', list: BODIES, help: 'Kropp och kläder.' },
      { id: 'legs', name: 'Ben', list: LEGS, help: 'Ben, tassar, hjul eller stjärt.' },
      { id: 'acc', name: 'Tillbehör', list: ACCS, help: 'Något att hålla i handen.' },
      { id: 'joints', name: 'Leder', list: JOINTS, help: 'Barnen förväntar sig årets rörlighet.' },
      { id: 'tech', name: 'Teknik', list: FIG_TECH, help: 'Fjädrar, ljud, chip och AI – nytt varje årtionde.' },
      { id: 'mat', name: 'Material', list: MATERIALS, help: 'Materialet bestämmer vilken maskin fabriken behöver.' },
      { id: 'size', name: 'Storlek', list: SIZES, help: 'Små figurer samlas, stora kramas.' },
      { id: 'look', name: 'Färg och mönster' },
      { id: 'pack', name: 'Förpackning', list: PACKS, help: 'Förpackningen syns först i butiken.' },
      { id: 'final', name: 'Namn och pris' },
    ],
  },
  vehicle: {
    name: 'Fordon', icon: 'line_vehicle', desc: 'Bilar, tåg, flyg, raketer och dockvagnar.', tech: ['drive'], base: 1,
    steps: [
      { id: 'car', name: 'Kaross', list: CARS, help: 'Vad ska det vara för fordon?' },
      { id: 'wheels', name: 'Hjul', list: WHEELS, help: 'Hjulen syns – och känns.' },
      { id: 'drive', name: 'Drift', list: DRIVES, help: 'Barnen förväntar sig årets drift.' },
      { id: 'driver', name: 'Förare', list: null, help: 'En figur vid ratten. Kräver delbytet «Förare i fordon».' },
      { id: 'mat', name: 'Material', list: MATERIALS, help: 'Materialet bestämmer vilken maskin fabriken behöver.' },
      { id: 'look', name: 'Färg och mönster' },
      { id: 'pack', name: 'Förpackning', list: PACKS },
      { id: 'final', name: 'Namn och pris' },
    ],
  },
  build: {
    name: 'Byggsatser', icon: 'line_build', desc: 'Klossar, borgar, städer och robotsatser.', tech: ['btech'], base: 0.9,
    steps: [
      { id: 'bricks', name: 'Klosstyp', list: BRICKS, help: 'Klickklossar kommer 1958 – en klassiker.' },
      { id: 'theme', name: 'Tema', list: THEMES, help: 'Vad bygger man?' },
      { id: 'pieces', name: 'Antal bitar', list: PIECES, help: 'Fler bitar = större sats och högre pris.' },
      { id: 'figs', name: 'Småfigurer', list: FIGS, help: 'Små figurer att leka med i bygget.' },
      { id: 'btech', name: 'Teknik', list: BUILD_TECH, help: 'Motorer, ljus och programmering.' },
      { id: 'look', name: 'Färger' },
      { id: 'pack', name: 'Förpackning', list: PACKS },
      { id: 'final', name: 'Namn och pris' },
    ],
  },
  gadget: {
    name: 'Prylar och pyssel', icon: 'line_gadget', desc: 'Jojo, snurra, vridkub, fickdjur, slime …', tech: ['gtech'], base: 0.8,
    steps: [
      { id: 'gadget', name: 'Pryl', list: GADGETS, help: 'Klassikerna låses upp med ritningar i labbet.' },
      { id: 'mat', name: 'Material', list: MATERIALS },
      { id: 'gtech', name: 'Funktion', list: GAD_TECH, help: 'Ljus, ljud, doft och chip.' },
      { id: 'look', name: 'Färg och mönster' },
      { id: 'pack', name: 'Förpackning', list: PACKS },
      { id: 'final', name: 'Namn och pris' },
    ],
  },
};
export const LINE_ORDER = ['figure', 'vehicle', 'build', 'gadget'];
export const LISTS = { stomme: STOMME, head: HEADS, hair: HAIRS, body: BODIES, legs: LEGS, acc: ACCS, joints: JOINTS, tech: FIG_TECH, size: SIZES, car: CARS, wheels: WHEELS, drive: DRIVES, bricks: BRICKS, theme: THEMES, pieces: PIECES, figs: FIGS, btech: BUILD_TECH, gadget: GADGETS, gtech: GAD_TECH, mat: MATERIALS, pattern: PATTERNS, pack: PACKS };
export const partOf = (slot, id) => (LISTS[slot] || []).find((p) => p.id === id) || null;

// ---------- delbyten (Carl: «huvudet från en docka på en actionfigur, men först när du forskat fram det») ----------
// mix-<slot>-<fam>: delar ur familjen fam i steget slot passar på alla stommar.
export const FAMS = { doll: 'Dock', hero: 'Hjälte', plush: 'Gosedjurs', robot: 'Robot', baby: 'Bebis' };
export const MIXES = [
  { id: 'mix-head-doll', slot: 'head', fam: 'doll', name: 'Dockhuvuden på alla figurer', y: 1962, fp: 420 },
  { id: 'mix-head-hero', slot: 'head', fam: 'hero', name: 'Hjältehuvuden på alla figurer', y: 1965, fp: 420 },
  { id: 'mix-head-plush', slot: 'head', fam: 'plush', name: 'Djurhuvuden på alla figurer', y: 1958, fp: 380 },
  { id: 'mix-head-robot', slot: 'head', fam: 'robot', name: 'Robothuvuden på alla figurer', y: 1968, fp: 460 },
  { id: 'mix-head-baby', slot: 'head', fam: 'baby', name: 'Bebishuvuden på alla figurer', y: 1972, fp: 360 },
  { id: 'mix-body-hero', slot: 'body', fam: 'hero', name: 'Hjältekroppar på alla figurer', y: 1966, fp: 460 },
  { id: 'mix-body-doll', slot: 'body', fam: 'doll', name: 'Dockkläder på alla figurer', y: 1961, fp: 400 },
  { id: 'mix-body-plush', slot: 'body', fam: 'plush', name: 'Gosedjurskroppar på alla figurer', y: 1963, fp: 380 },
  { id: 'mix-body-robot', slot: 'body', fam: 'robot', name: 'Plåtkroppar på alla figurer', y: 1970, fp: 480 },
  { id: 'mix-legs-doll', slot: 'legs', fam: 'doll', name: 'Dockben på alla figurer', y: 1964, fp: 380 },
  { id: 'mix-legs-hero', slot: 'legs', fam: 'hero', name: 'Stövlar på alla figurer', y: 1966, fp: 380 },
  { id: 'mix-legs-plush', slot: 'legs', fam: 'plush', name: 'Tassar och hästben på alla figurer', y: 1969, fp: 440 },
  { id: 'mix-legs-robot', slot: 'legs', fam: 'robot', name: 'Hjul och larvfötter på alla figurer', y: 1971, fp: 460 },
  { id: 'mix-driver', slot: 'driver', fam: null, name: 'Förare i fordon', y: 1955, fp: 360, desc: 'Ett figurhuvud bakom ratten.' },
];
export const MIX = Object.fromEntries(MIXES.map((m) => [m.id, m]));

// ---------- klassikerna (egna namn – inga märken) ----------
// y: tidsandans år. win: hur många år tidsandan varar. line + match(design) → 0–1 (1 = träff). gad: prylen låses upp.
// tpl: ritningen (designen man får när den är forskad). hint: vad nyhetsradion antyder året innan.
const has = (d, slot, ...ids) => ids.includes(d.parts[slot]);
export const CLASSICS = [
  { id: 'c_tinrobot', y: 1950, name: 'Plåtroboten Bolt', line: 'figure', fp: 220, hint: 'en robot av plåt som går av sig själv',
    tpl: { stomme: 'robot', head: 'h_robot', hair: 'none', body: 'b_robot', legs: 'l_robot', acc: 'none', joints: 'j2', tech: 't_wind', mat: 'm_tin', size: 's30', pack: 'pk_box', c1: 'silver', c2: 'red' },
    match: (d) => (has(d, 'head', 'h_robot') + has(d, 'body', 'b_robot') + has(d, 'tech', 't_wind') + has(d, 'mat', 'm_tin')) / 4 },
  { id: 'c_clay', y: 1955, name: 'Kladdleran', line: 'gadget', gad: 'gad_clay', fp: 200, hint: 'mjuk lera i burkar som aldrig torkar' },
  { id: 'c_disc', y: 1957, name: 'Flygtallriken', line: 'gadget', gad: 'gad_disc', fp: 220, hint: 'en skiva som flyger som ett ufo' },
  { id: 'c_click', y: 1958, name: 'Klickklossar', line: 'build', fp: 400, hint: 'byggklossar som klickar ihop',
    tpl: { bricks: 'br_click', theme: 'build_house', pieces: 'p120', figs: 'f0', btech: 'bt0', mat: 'm_plastic', pack: 'pk_box', c1: 'red', c2: 'blue' },
    match: (d) => (has(d, 'bricks', 'br_click') ? 1 : 0) },
  { id: 'c_hoop', y: 1958, name: 'Snurringen', line: 'gadget', gad: 'gad_hoop', fp: 180, hint: 'en ring att snurra runt höften' },
  { id: 'c_fashion', y: 1959, name: 'Modedockan Vivi', line: 'figure', fp: 420, hint: 'en tonårsdocka med en hel garderob',
    tpl: { stomme: 'doll', head: 'h_doll', hair: 'hair_ponytail', body: 'b_dress', legs: 'l_doll', acc: 'acc_bag', joints: 'j2', tech: 't0', mat: 'm_vinyl', size: 's30', pack: 'pk_window', c1: 'pink', c2: 'white', hc: 'blond' },
    match: (d) => (has(d, 'head', 'h_doll') + has(d, 'body', 'b_dress', 'b_casual') + has(d, 'size', 's30') + has(d, 'hair', 'hair_long', 'hair_ponytail', 'hair_bun')) / 4 },
  { id: 'c_draw', y: 1960, name: 'Vredritaren', line: 'gadget', gad: 'gad_drawboard', fp: 300, hint: 'en ritplatta med två vred' },
  { id: 'c_hero30', y: 1964, name: 'Kapten Kurage', line: 'figure', fp: 480, hint: 'en ledad äventyrsfigur, 30 cm hög',
    tpl: { stomme: 'hero', head: 'h_hero', hair: 'hat_cap', body: 'b_hero', legs: 'l_hero', acc: 'none', joints: 'j5', tech: 't0', mat: 'm_vinyl', size: 's30', pack: 'pk_box', c1: 'green', c2: 'brown', hc: 'brown' },
    match: (d) => (has(d, 'stomme', 'hero') + has(d, 'size', 's30') + (['j5', 'j12', 'j20'].includes(d.parts.joints) ? 1 : 0)) / 3 },
  { id: 'c_cars', y: 1968, name: 'Blixtbilarna', line: 'vehicle', fp: 460, hint: 'små snabba racerbilar med egen bana',
    tpl: { car: 'car_racer', wheels: 'wheel_rubber', drive: 'd_friction', driver: 'none', mat: 'm_tin', pack: 'pk_blister', c1: 'orange', c2: 'yellow', pattern: 'pat_flames' },
    match: (d) => (has(d, 'car', 'car_racer') + has(d, 'wheels', 'wheel_rubber') + has(d, 'pack', 'pk_blister')) / 3 },
  { id: 'c_rock', y: 1975, name: 'Stenkompisen', line: 'gadget', gad: 'gad_rock', fp: 160, hint: 'ett husdjur som aldrig behöver mat' },
  { id: 'c_space10', y: 1977, name: 'Stjärnkrigarna', line: 'figure', fp: 600, hint: 'små rymdhjältar, 10 cm, att samla',
    tpl: { stomme: 'hero', head: 'h_hero', hair: 'hat_space', body: 'b_space', legs: 'l_hero', acc: 'acc_raygun', joints: 'j5', tech: 't0', mat: 'm_plastic', size: 's10', pack: 'pk_blister', c1: 'white', c2: 'navy', hc: 'brown' },
    match: (d) => (has(d, 'size', 's10') + (d.tagsAll?.includes('space') ? 1 : 0) + has(d, 'stomme', 'hero')) / 3 },
  { id: 'c_memory', y: 1978, name: 'Fyrfärgsminnet', line: 'gadget', gad: 'gad_memory', fp: 420, hint: 'ett minnesspel som blinkar och piper' },
  { id: 'c_cube', y: 1980, name: 'Vridkuben', line: 'gadget', gad: 'gad_cube', fp: 380, hint: 'ett pussel att vrida tills färgerna stämmer' },
  { id: 'c_barbarian', y: 1982, name: 'Svärdsprinsen Brokk', line: 'figure', fp: 640, hint: 'en muskelhjälte med svärd och en egen borg',
    tpl: { stomme: 'hero', head: 'h_hero', hair: 'hair_short', body: 'b_hero', legs: 'l_hero', acc: 'acc_sword', joints: 'j5', tech: 't0', mat: 'm_plastic', size: 's30', pack: 'pk_window', c1: 'brown', c2: 'grey', hc: 'blond' },
    match: (d) => (has(d, 'body', 'b_hero', 'b_armor') + has(d, 'acc', 'acc_sword', 'acc_shield') + has(d, 'head', 'h_hero')) / 3 },
  { id: 'c_adopt', y: 1983, name: 'Adoptivdockan', line: 'figure', fp: 520, hint: 'en mjuk docka som kommer med ett adoptionsbevis',
    tpl: { stomme: 'baby', head: 'h_baby', hair: 'hair_curly', body: 'b_onesie', legs: 'l_plush', acc: 'acc_bottle', joints: 'j0', tech: 't0', mat: 'm_cloth', size: 's50', pack: 'pk_box', c1: 'mint', c2: 'yellow', hc: 'red' },
    match: (d) => (has(d, 'head', 'h_baby') + has(d, 'mat', 'm_cloth', 'm_plush') + has(d, 'size', 's50', 's30')) / 3 },
  { id: 'c_pony', y: 1983, name: 'Manponnyn', line: 'figure', fp: 560, hint: 'en ponny med långt hår att kamma',
    tpl: { stomme: 'plush', head: 'h_pony', hair: 'hair_long', body: 'b_plush', legs: 'l_horse', acc: 'acc_comb', joints: 'j0', tech: 't0', mat: 'm_vinyl', size: 's10', pack: 'pk_window', c1: 'pink', c2: 'purple', hc: 'purple', pattern: 'pat_rainbow' },
    match: (d) => (has(d, 'head', 'h_pony') + has(d, 'hair', 'hair_long', 'hair_ponytail') + has(d, 'legs', 'l_horse')) / 3 },
  { id: 'c_transform', y: 1984, name: 'Bilrobotarna', line: 'vehicle', fp: 700, hint: 'en bil som fäller ut armar och blir en robot',
    tpl: { car: 'car_racer', wheels: 'wheel_rubber', drive: 'd_transform', driver: 'h_robot', mat: 'm_plastic', pack: 'pk_window', c1: 'red', c2: 'blue' },
    match: (d) => (has(d, 'drive', 'd_transform') ? 1 : 0) },
  { id: 'c_storybear', y: 1985, name: 'Sagonallen', line: 'figure', fp: 620, hint: 'en nalle som läser sagor och rör munnen',
    tpl: { stomme: 'plush', head: 'h_teddy', hair: 'none', body: 'b_casual', legs: 'l_plush', acc: 'acc_book', joints: 'j0', tech: 't_cassette', mat: 'm_plush', size: 's50', pack: 'pk_box', c1: 'brown', c2: 'red' },
    match: (d) => (has(d, 'head', 'h_teddy') + has(d, 'tech', 't_cassette', 't_sound', 't_chip')) / 2 },
  { id: 'c_frogs', y: 1988, name: 'Karategrodorna', line: 'figure', fp: 680, hint: 'grodor som är hjältar och kan kampsport',
    tpl: { stomme: 'hero', head: 'h_frog', hair: 'none', body: 'b_ninja', legs: 'l_hero', acc: 'acc_sword', joints: 'j5', tech: 't0', mat: 'm_plastic', size: 's10', pack: 'pk_blister', c1: 'green', c2: 'orange', skin: 's6' },
    match: (d) => (has(d, 'head', 'h_frog') + has(d, 'body', 'b_ninja', 'b_hero')) / 2 },
  { id: 'c_pocket', y: 1991, name: 'Fickvärlden', line: 'build', fp: 620, hint: 'ett helt litet hus som får plats i fickan',
    tpl: { bricks: 'br_click', theme: 'build_dollhouse', pieces: 'p30', figs: 'f2', btech: 'bt0', mat: 'm_plastic', pack: 'pk_window', c1: 'pink', c2: 'teal' },
    match: (d) => (has(d, 'theme', 'build_dollhouse') + has(d, 'pieces', 'p30')) / 2 },
  { id: 'c_bean', y: 1993, name: 'Bönkramisarna', line: 'figure', fp: 560, hint: 'små gosedjur fyllda med bönor, att samla',
    tpl: { stomme: 'plush', head: 'h_cat', hair: 'none', body: 'b_plush', legs: 'l_plush', acc: 'none', joints: 'j0', tech: 't0', mat: 'm_plush', size: 's10', pack: 'pk_bag', c1: 'purple', c2: 'yellow' },
    match: (d) => (has(d, 'stomme', 'plush') + has(d, 'size', 's10')) / 2 },
  { id: 'c_pet', y: 1996, name: 'Fickdjuret', line: 'gadget', gad: 'gad_petegg', fp: 800, hint: 'ett digitalt husdjur i ett plastägg' },
  { id: 'c_tickle', y: 1996, name: 'Kittelmonstret', line: 'figure', fp: 760, hint: 'ett gosemonster som skrattar när man kittlar det',
    tpl: { stomme: 'plush', head: 'h_monster', hair: 'none', body: 'b_plush', legs: 'l_plush', acc: 'none', joints: 'j0', tech: 't_sound', mat: 'm_plush', size: 's30', pack: 'pk_window', c1: 'red', c2: 'orange' },
    match: (d) => (has(d, 'head', 'h_monster') + has(d, 'stomme', 'plush') + has(d, 'tech', 't_sound', 't_chip', 't_cassette')) / 3 },
  { id: 'c_owl', y: 1998, name: 'Pratugglan', line: 'gadget', gad: 'gad_owl', fp: 900, hint: 'en pratande uggla som lär sig nya ord' },
  { id: 'c_cards', y: 1999, name: 'Monsterkorten', line: 'gadget', gad: 'gad_cards', fp: 700, hint: 'samlarkort med monster som slåss' },
  { id: 'c_robodog', y: 1999, name: 'Robotvalpen', line: 'gadget', gad: 'gad_robodog', fp: 1100, hint: 'en robothund som viftar på svansen' },
  { id: 'c_scooter', y: 2000, name: 'Sparkisen', line: 'gadget', gad: 'gad_scooter', fp: 800, hint: 'en hopfällbar sparkcykel i aluminium' },
  { id: 'c_bighead', y: 2001, name: 'Trenddockorna', line: 'figure', fp: 900, hint: 'modedockor med stora huvuden och trendiga kläder',
    tpl: { stomme: 'doll', head: 'h_doll', hair: 'hair_long', body: 'b_casual', legs: 'l_jeans', acc: 'acc_bag', joints: 'j5', tech: 't0', mat: 'm_vinyl', size: 's30', pack: 'pk_window', c1: 'purple', c2: 'hotpink', hc: 'black', pattern: 'pat_glitter' },
    match: (d) => (has(d, 'head', 'h_doll') + has(d, 'legs', 'l_jeans') + (d.pattern === 'pat_glitter' ? 1 : 0)) / 3 },
  { id: 'c_portal', y: 2011, name: 'Portalfigurerna', line: 'figure', fp: 1300, hint: 'figurer som syns inne i ett spel',
    tpl: { stomme: 'hero', head: 'h_monster', hair: 'none', body: 'b_armor', legs: 'l_hero', acc: 'acc_shield', joints: 'j2', tech: 't_app', mat: 'm_plastic', size: 's10', pack: 'pk_blister', c1: 'teal', c2: 'gold' },
    match: (d) => (has(d, 'tech', 't_app', 't_ai') + has(d, 'size', 's10')) / 2 },
  { id: 'c_loom', y: 2013, name: 'Gummibandsvävaren', line: 'gadget', gad: 'gad_loom', fp: 900, hint: 'armband av färgglada gummiband' },
  { id: 'c_slime', y: 2016, name: 'Slimesatsen', line: 'gadget', gad: 'gad_slime', fp: 900, hint: 'gör ditt eget kladdiga slime' },
  { id: 'c_spinner', y: 2017, name: 'Fingersnurran', line: 'gadget', gad: 'gad_spinner', fp: 800, hint: 'något som snurrar mellan fingrarna' },
  { id: 'c_surprise', y: 2017, name: 'Överraskningsbollen', line: 'gadget', gad: 'gad_surprise', fp: 1000, hint: 'en boll att packa upp lager för lager' },
  { id: 'c_popit', y: 2020, name: 'Poppis', line: 'gadget', gad: 'gad_popit', fp: 900, hint: 'bubblor att trycka – om och om igen' },
  { id: 'c_round', y: 2021, name: 'Mjukisarna', line: 'figure', fp: 1200, hint: 'runda, supermjuka gosedjur',
    tpl: { stomme: 'plush', head: 'h_cat', hair: 'none', body: 'b_plush', legs: 'l_plush', acc: 'none', joints: 'j0', tech: 't0', mat: 'm_plush', size: 's30', pack: 'pk_eco', c1: 'mint', c2: 'pink' },
    match: (d) => (has(d, 'stomme', 'plush') + has(d, 'mat', 'm_plush') + has(d, 'body', 'b_plush')) / 3 },
  { id: 'c_blindbox', y: 2024, name: 'Monsterboxen', line: 'gadget', gad: 'gad_blindbox', fp: 1300, hint: 'en hemlig låda med ett litet monster' },
  { id: 'c_aibuddy', y: 2025, name: 'AI-kompisen', line: 'figure', fp: 1800, hint: 'ett gosedjur som pratar med en AI',
    tpl: { stomme: 'plush', head: 'h_owl', hair: 'none', body: 'b_plush', legs: 'l_plush', acc: 'none', joints: 'j0', tech: 't_ai', mat: 'm_plush', size: 's30', pack: 'pk_eco', c1: 'teal', c2: 'white' },
    match: (d) => (has(d, 'tech', 't_ai') + has(d, 'stomme', 'plush')) / 2 },
];
export const CLASSIC = Object.fromEntries(CLASSICS.map((c) => [c.id, c]));
// prylar som är klassiker: matchar om prylen är just den
for (const c of CLASSICS) if (c.gad && !c.match) c.match = (d) => (d.parts.gadget === c.gad ? 1 : 0);
export const CLASSIC_WINDOW = 3;   // tidsandan varar så här många år

// ---------- trender (teman per år) ----------
export const TRENDS = [
  { tag: 'west', name: 'Vilda västern', from: 1950, to: 1960 },
  { tag: 'space', name: 'Rymdfeber', from: 1955, to: 1972 },
  { tag: 'flower', name: 'Flower power', from: 1966, to: 1974 },
  { tag: 'animal', name: 'Djur och natur', from: 1970, to: 1980 },
  { tag: 'space', name: 'Rymden igen', from: 1977, to: 1986 },
  { tag: 'fantasy', name: 'Svärd och trolldom', from: 1981, to: 1989 },
  { tag: 'robot', name: 'Robotar', from: 1983, to: 1990 },
  { tag: 'rad', name: 'Neon och skateboard', from: 1986, to: 1994 },
  { tag: 'dino', name: 'Dinosauriefeber', from: 1992, to: 1998 },
  { tag: 'tech', name: 'Allt digitalt', from: 1996, to: 2004 },
  { tag: 'magic', name: 'Trollkarlar', from: 2000, to: 2008 },
  { tag: 'pirate', name: 'Pirater', from: 2003, to: 2010 },
  { tag: 'fashion', name: 'Mode och glitter', from: 2008, to: 2015 },
  { tag: 'pony', name: 'Regnbågsponnyer', from: 2012, to: 2019 },
  { tag: 'eco', name: 'Miljövänligt', from: 2018, to: 2030 },
  { tag: 'cozy', name: 'Mjukt och mysigt', from: 2020, to: 2030 },
  { tag: 'monster', name: 'Söta monster', from: 2022, to: 2030 },
];
export const trendsIn = (year) => TRENDS.filter((tr) => year >= tr.from && year <= tr.to);

// ---------- rivalerna ----------
export const RIVALS = [
  { id: 'lek', name: 'Lekabolaget', from: 1950, strength: 0.9, lines: ['figure', 'vehicle', 'gadget'] },
  { id: 'kloss', name: 'Glada Klossen', from: 1955, strength: 1, lines: ['build', 'vehicle'] },
  { id: 'fant', name: 'Fantasia Toys', from: 1965, strength: 1.05, lines: ['figure', 'gadget'] },
  { id: 'mega', name: 'Megaleksaker', from: 1980, strength: 1.15, lines: ['figure', 'vehicle', 'build', 'gadget'] },
  { id: 'pixel', name: 'Pixelpryl', from: 1995, strength: 1.1, lines: ['gadget', 'figure'] },
];
const RIVAL_NAMES = {
  figure: ['Superhjälten {0}', 'Docktjejen {0}', 'Gosedjuret {0}', 'Robotkapten {0}', 'Prinsessan {0}', 'Monstret {0}'],
  vehicle: ['Turbobilen {0}', 'Snabbtåget {0}', 'Rymdskeppet {0}', 'Racern {0}', 'Brandbilen {0}'],
  build: ['Borgsatsen {0}', 'Byggpaketet {0}', 'Rymdbasen {0}', 'Stadssatsen {0}'],
  gadget: ['Snurran {0}', 'Pusslet {0}', 'Prylen {0}', 'Bollen {0}'],
};
const RIVAL_SUFFIX = ['Max', 'Zoom', 'Prima', 'Blixt', 'Nova', 'Bumle', 'Lilla Mo', 'Turbo', 'Stella', 'Kosmo', 'Pling', 'Roxy', 'Duni', 'Fixa', 'Grym', 'Mysa'];
// namnet översätts när det skapas, så att rivalernas leksaker heter något på engelska i det engelska spelet (21 dec)
export const rivalToyName = (line, rnd = Math.random) => { const a = RIVAL_NAMES[line]; return t(a[Math.floor(rnd() * a.length)], RIVAL_SUFFIX[Math.floor(rnd() * RIVAL_SUFFIX.length)]); };

// ---------- forskningen ----------
// Allt som kan forskas: delar (part-<slot>-<id>), delbyten (mix-…), klassiker (classic-<id>), maskiner, kontor och
// marknadskanaler. year: dyker upp i labbet det året. Delar som delas mellan linjer (material, mönster, förpackning)
// forskas en gång.
export const TECH = [   // maskiner, kontor, marknad
  { id: 'mach-mold', kind: 'mach', name: 'Formspruta för plast', y: 1950, fp: 320, desc: 'Fabriken kan gjuta plast. Ny maskin i Inred.' },
  { id: 'mach-paint', kind: 'mach', name: 'Målarbås', y: 1952, fp: 220, desc: 'Sprutmålning: +puts på alla leksaker.' },
  { id: 'mach-robot', kind: 'mach', name: 'Industrirobot', y: 1985, fp: 900, desc: 'Robotarmen tillverkar dubbelt så fort.' },
  { id: 'office-cad', kind: 'office', name: 'Datorritning (CAD)', y: 1985, fp: 800, desc: 'Designstudion arbetar 30 % snabbare.' },
  { id: 'office-3d', kind: 'office', name: '3D-skrivare', y: 2012, fp: 1200, desc: 'Prototypverkstaden arbetar 40 % snabbare.' },
  { id: 'mkt-radio', kind: 'mkt', name: 'Radioreklam', y: 1950, fp: 0, desc: '' },
  { id: 'mkt-tv', kind: 'mkt', name: 'Tv-reklam', y: 1958, fp: 500, desc: 'Reklamfilm i tv: når många barn på en gång.' },
  { id: 'mkt-web', kind: 'mkt', name: 'Webbsida och banners', y: 1998, fp: 900, desc: 'Reklam på internet.' },
  { id: 'mkt-social', kind: 'mkt', name: 'Sociala medier', y: 2010, fp: 1100, desc: 'Barnen delar dina leksaker.' },
  { id: 'mkt-influencer', kind: 'mkt', name: 'Influencers', y: 2016, fp: 1400, desc: 'Kända videoskapare packar upp dina leksaker.' },
];
export const MARKETING = [   // kampanjer vid lansering (data.js-kostnad per kampanj; boost = efterfrågan × (1 + boost))
  { id: 'none', name: 'Ingen reklam', cost: 0, boost: 0 },
  { id: 'paper', name: 'Tidningsannons', cost: 1500, boost: 0.25 },
  { id: 'catalog', name: 'Katalog och skyltfönster', cost: 3000, boost: 0.4 },
  { id: 'radio', name: 'Radioreklam', cost: 4500, boost: 0.55, need: 'mkt-radio' },
  { id: 'tv', name: 'Tv-reklam', cost: 12000, boost: 1.1, need: 'mkt-tv' },
  { id: 'web', name: 'Webbkampanj', cost: 9000, boost: 0.9, need: 'mkt-web' },
  { id: 'social', name: 'Sociala medier', cost: 10000, boost: 1.2, need: 'mkt-social' },
  { id: 'influencer', name: 'Influencers', cost: 18000, boost: 1.7, need: 'mkt-influencer' },
];

// alla forskningsnoder, framräknade ur delarna, delbytena, klassikerna och TECH
let NODES = null;
export function nodes() {
  if (NODES) return NODES;
  const out = [];
  const seen = new Set();
  for (const [slot, list] of Object.entries(LISTS)) {
    for (const p of list) {
      if (!p.fp || p.classic) continue;
      const id = `part-${slot}-${p.id}`;
      const k = (slot === 'mat' || slot === 'pattern' || slot === 'pack') ? id : id;
      if (seen.has(k)) continue; seen.add(k);
      out.push({ id, kind: 'part', slot, part: p.id, name: p.name, y: p.y, fp: p.fp, desc: partDesc(slot, p) });
    }
  }
  for (const m of MIXES) out.push({ id: m.id, kind: 'mix', name: m.name, y: m.y, fp: m.fp, desc: m.desc || 'Ett nytt delbyte i designern.' });
  for (const c of CLASSICS) out.push({ id: 'classic-' + c.id, kind: 'classic', classic: c.id, name: 'Ritning: ' + c.name, y: c.y, fp: c.fp, desc: c.hint });
  for (const tc of TECH) if (tc.fp) out.push({ ...tc });
  // namnen är hela nycklar för engelskan (rapporten 17 dec: «Färg: Blue» – hårfärgerna saknade namn)
  const colNode = (col, pre) => ({ id: 'color-' + col.id, kind: 'color', name: pre + (col.name || col.id), y: col.y, fp: 120, desc: 'En ny färg i designern.' });
  for (const col of COLORS) if (col.y) out.push(colNode(col, 'Färg: '));
  for (const col of HAIRC) if (col.y) out.push(colNode(col, 'Hårfärg: '));
  for (const col of SKINS) if (col.y) out.push(colNode(col, 'Hudfärg: '));
  NODES = out.sort((a, b) => a.y - b.y || a.fp - b.fp);
  return NODES;
}
const SLOTNAME = { stomme: 'Stomme', head: 'Huvud', hair: 'Hår', body: 'Kropp', legs: 'Ben', acc: 'Tillbehör', joints: 'Leder', tech: 'Teknik', size: 'Storlek', car: 'Kaross', wheels: 'Hjul', drive: 'Drift', bricks: 'Klossar', theme: 'Tema', pieces: 'Bitar', figs: 'Figurer', btech: 'Teknik', gadget: 'Pryl', gtech: 'Funktion', mat: 'Material', pattern: 'Mönster', pack: 'Förpackning' };
function partDesc(slot, p) { return `${SLOTNAME[slot] || slot}${p.desc ? ': ' + p.desc : ''}`; }
export const NODE = () => Object.fromEntries(nodes().map((n) => [n.id, n]));
export { SLOTNAME };
