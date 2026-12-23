// Toy Tycoon – företaget: tiden, ekonomin, rummen, inredningen och maskinerna, personalen och tomterna (banorna).
// Leksakerna själva (delar, klassiker, trender, forskning) ligger i toys.js. Texterna är svenska nycklar (i18n.js).

// ---------- tid ----------
// En arbetsdag på kontoret = en månad. 07:40 kommer personalen, 17:00 går de hem. 1× = 8 spelminuter per sekund
// → en dag ≈ 70 s, ett år ≈ 14 min.
export const DAY_START = 7 * 60 + 40, DAY_END = 17 * 60;
export const MIN_PER_SEC = 8;
export const MONTHS = ['Januari', 'Februari', 'Mars', 'April', 'Maj', 'Juni', 'Juli', 'Augusti', 'September', 'Oktober', 'November', 'December'];
export const MON3 = ['JAN', 'FEB', 'MAR', 'APR', 'MAJ', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEC'];
export const SCHEDULE = [
  { from: 7 * 60 + 40, to: 8 * 60, kind: 'arrive' },
  { from: 8 * 60, to: 10 * 60, kind: 'work' },
  { from: 10 * 60, to: 10 * 60 + 20, kind: 'fika' },
  { from: 10 * 60 + 20, to: 12 * 60, kind: 'work' },
  { from: 12 * 60, to: 12 * 60 + 40, kind: 'lunch' },
  { from: 12 * 60 + 40, to: 15 * 60, kind: 'work' },
  { from: 15 * 60, to: 15 * 60 + 15, kind: 'fika' },
  { from: 15 * 60 + 15, to: 17 * 60, kind: 'work' },
];
export const periodAt = (min) => SCHEDULE.find((p) => min >= p.from && min < p.to) || { kind: 'home', from: DAY_END, to: 24 * 60 };

// ---------- ekonomi ----------
export const ECON = {
  tilePrice: 40,        // kr per ruta golv i ett nytt rum
  refund: 0.5,          // andel tillbaka när man river
  hireMonths: 1,        // anställning kostar en månadslön
  stockNoWarehouse: 600,// så många leksaker får plats utan lager
  rackCap: 1500,        // per pallställ
};

// ---------- rum ----------
// min/max: storlek inklusive väggraden överst. staff: rollen som arbetar där. use: arbetsplatsernas slag.
export const ROOMS = {
  reception: { name: 'Reception', icon: 'room_reception', floor: 'lobby', wall: 'wall_lobby', min: [4, 4], max: [8, 6], start: [5, 4], base: 1500, staff: null, unique: true, desc: 'Besökare, testbarn och köpare kommer in här. Montern visar dina leksaker: +rykte.' },
  design: { name: 'Designstudio', icon: 'room_design', floor: 'wood_light', wall: 'wall_design', min: [4, 4], max: [9, 7], start: [5, 4], base: 3000, staff: 'designer', desc: 'Designerna ritar leksaken: utseende och puts. Fler ritbord = fler designers.' },
  lab: { name: 'Forskningslabb', icon: 'room_lab', floor: 'lab', wall: 'wall_lab', min: [4, 4], max: [9, 7], start: [5, 4], base: 4000, staff: 'researcher', desc: 'Forskarna tar fram nya delar, material, delbyten och klassikernas ritningar.' },
  proto: { name: 'Prototypverkstad', icon: 'room_proto', floor: 'workshop', wall: 'wall_workshop', min: [4, 4], max: [9, 7], start: [5, 4], base: 3000, staff: 'builder', desc: 'Prototypbyggarna bygger leksaken på riktigt: färre fel, bättre hållbarhet.' },
  play: { name: 'Lekrummet', icon: 'room_play', floor: 'playmat', wall: 'wall_play', min: [4, 4], max: [9, 7], start: [5, 5], base: 2500, staff: 'tester', unique: true, desc: 'Barn kommer och testar prototypen. Barnpanelen visar betyget innan lansering.' },
  factory: { name: 'Fabriksgolvet', icon: 'room_factory', floor: 'factory', wall: 'wall_factory', min: [5, 4], max: [12, 8], start: [7, 5], base: 5000, staff: 'worker', desc: 'Maskinerna tillverkar leksakerna. Materialet bestämmer vilken maskin som behövs.' },
  warehouse: { name: 'Lager', icon: 'room_warehouse', floor: 'warehouse', wall: 'wall_warehouse', min: [4, 4], max: [10, 7], start: [5, 4], base: 2500, staff: 'stock', desc: 'Pallställ för färdiga leksaker. Lastbilen hämtar här.' },
  marketing: { name: 'Marknadsavdelning', icon: 'room_marketing', floor: 'carpet_red', wall: 'wall_marketing', min: [4, 4], max: [8, 6], start: [4, 4], base: 3000, staff: 'marketer', desc: 'Marknadsförarna gör reklamen billigare och bättre.' },
  staff: { name: 'Personalrum', icon: 'room_staff', floor: 'staff', wall: 'wall_staff', min: [3, 4], max: [7, 6], start: [4, 4], base: 1500, staff: null, desc: 'Personalen fikar och vilar här. Utan det tröttnar de fort.' },
  toilet: { name: 'Toaletter', icon: 'room_toilet', floor: 'tile_blue', wall: 'wall_toilet', min: [3, 3], max: [6, 5], start: [3, 3], base: 1200, staff: null, desc: 'Måste finnas. Ger trivsel.' },
  museum: { name: 'Museum', icon: 'museum', floor: 'carpet_red', wall: 'wall_office', min: [4, 4], max: [9, 7], start: [5, 4], base: 3500, staff: null, unique: true, desc: 'Besökare betalar inträde och tittar på dina gamla leksaker. Ställ leksaksmontrar i rummet.' },
  office: { name: 'Chefens kontor', icon: 'room_office', floor: 'carpet_blue', wall: 'wall_office', min: [3, 4], max: [6, 6], start: [4, 4], base: 4000, staff: 'boss', unique: true, desc: 'Ditt eget kontor. Säljtavlan och pokalerna: +rykte varje månad.' },
};
export const ROOM_ORDER = ['reception', 'design', 'proto', 'factory', 'warehouse', 'staff', 'toilet', 'lab', 'play', 'marketing', 'office', 'museum'];

// ---------- maskiner ----------
// kind: materialet (toys.js MATERIALS.need) eller 'pack' (alla leksaker packas), 'paint' (+puts), 'robot' (snabb, alla).
// rate: leksaker per spelminut med en arbetare (×skicklighet). need: forskning som krävs.
export const MACHINES = {
  saw_bench: { kind: 'saw', rate: 0.8 },
  sewing_station: { kind: 'sew', rate: 0.8 },
  tin_press: { kind: 'press', rate: 0.9 },
  injection_molder: { kind: 'mold', rate: 1.4 },
  robot_arm: { kind: 'robot', rate: 2 },
  packing_line: { kind: 'pack', rate: 2.5 },
  paint_booth: { kind: 'paint', rate: 0 },
};
export const MACHINE_NAME = { saw: 'Sågbänk', sew: 'Symaskin', press: 'Plåtpress', mold: 'Formspruta', robot: 'Industrirobot', pack: 'Packlina', paint: 'Målarbås' };

// ---------- inredning (Inred-menyn) ----------
// room: får bara stå i den rumstypen. decor: trivsel. rep: rykte. wall: på väggraden. rot: kan vridas.
// tab: work (arbetsplatser och maskiner) | fun (trivsel). need: forskning. y: tidigaste år.
export const DECOR = {
  drafting_table: { name: 'Ritbord', obj: 'drafting_table', w: 2, price: 600, room: 'design', tab: 'work', desc: 'En designer till.' },
  design_pc: { name: 'Designdator', obj: 'design_pc', w: 2, price: 2500, room: 'design', tab: 'work', need: 'office-cad', desc: 'En designer till, 30 % snabbare.' },
  lab_bench: { name: 'Labbänk', obj: 'lab_bench', w: 2, price: 900, room: 'lab', tab: 'work', desc: 'Plats för två forskare.' },
  research_pc: { name: 'Forskardator', obj: 'research_pc', price: 1200, room: 'lab', tab: 'work', y: 1960, desc: 'En forskare till.' },
  workbench: { name: 'Snickarbänk', obj: 'workbench', w: 2, price: 600, room: 'proto', tab: 'work', desc: 'En prototypbyggare till.' },
  lathe: { name: 'Svarv', obj: 'lathe', w: 2, price: 1400, room: 'proto', tab: 'work', desc: 'En prototypbyggare till, lite snabbare.' },
  printer3d: { name: '3D-skrivare', obj: 'printer3d', price: 3000, room: 'proto', tab: 'work', need: 'office-3d', desc: 'En prototypbyggare till, 40 % snabbare.' },
  play_table: { name: 'Lekbord', obj: 'play_table', w: 2, price: 400, room: 'play', tab: 'work', desc: 'Två testbarn till.' },
  ball_pit: { name: 'Bollhav', obj: 'ball_pit', w: 2, price: 700, room: 'play', tab: 'work', desc: 'Två testbarn till, och de stannar gärna.' },
  marketing_desk: { name: 'Reklambord', obj: 'marketing_desk', w: 2, price: 900, room: 'marketing', tab: 'work', desc: 'En marknadsförare till.' },
  pallet_rack: { name: 'Pallställ', obj: 'pallet_rack', w: 2, price: 800, room: 'warehouse', tab: 'work', desc: `Plats för ${ECON.rackCap} leksaker.` },
  saw_bench: { name: 'Sågbänk', obj: 'saw_bench', w: 2, price: 1500, room: 'factory', tab: 'mach', desc: 'Tillverkar leksaker i trä.' },
  sewing_station: { name: 'Symaskin', obj: 'sewing_station', w: 2, price: 1500, room: 'factory', tab: 'mach', desc: 'Syr gosedjur och tygdockor.' },
  tin_press: { name: 'Plåtpress', obj: 'tin_press', w: 2, price: 2500, room: 'factory', tab: 'mach', desc: 'Pressar plåtleksaker.' },
  injection_molder: { name: 'Formspruta', obj: 'injection_molder', w: 2, price: 5000, room: 'factory', tab: 'mach', need: 'mach-mold', desc: 'Gjuter alla sorters plast. Snabb.' },
  paint_booth: { name: 'Målarbås', obj: 'paint_booth', w: 2, price: 3000, room: 'factory', tab: 'mach', need: 'mach-paint', desc: '+puts på alla leksaker.' },
  packing_line: { name: 'Packlina', obj: 'packing_line', w: 2, price: 2000, room: 'factory', tab: 'mach', desc: 'Packar leksakerna. Behövs alltid.' },
  robot_arm: { name: 'Industrirobot', obj: 'robot_arm', price: 9000, room: 'factory', tab: 'mach', need: 'mach-robot', desc: 'Tillverkar allt, dubbelt så fort.' },
  plant: { name: 'Krukväxt', obj: 'plant', price: 120, decor: 2, tab: 'fun', desc: 'Lite grönt gör alla gladare.' },
  bench: { name: 'Bänk', obj: 'bench', w: 2, price: 220, decor: 2, rest: true, rot: true, tab: 'fun', desc: 'Besökarna sitter och väntar.' },
  water_cooler: { name: 'Vattenautomat', obj: 'water_cooler', price: 300, decor: 2, tab: 'fun', desc: 'Törstig personal arbetar sämre.' },
  vending: { name: 'Snacksautomat', obj: 'vending', price: 600, decor: 1, tab: 'fun', vending: true, desc: 'Snacks och godis. I personalrummet: mindre stress. Besökarna köper: lite pengar.' },
  gumball: { name: 'Tuggummiautomat', obj: 'gumball', price: 250, decor: 2, tab: 'fun', desc: 'Barnen älskar den.' },
  trash_bin: { name: 'Papperskorg', obj: 'trash_bin', price: 80, decor: 0, tab: 'fun', desc: 'Mindre skräp på golvet.' },
  coffee_machine: { name: 'Kaffebryggare', obj: 'coffee_machine', price: 400, decor: 2, tab: 'fun', room: 'staff', desc: 'Fikat går fortare: mer ork.' },
  billiard: { name: 'Biljardbord', obj: 'billiard', w: 2, price: 1200, decor: 4, tab: 'fun', room: 'staff', desc: 'Personalen spelar biljard på rasten: mindre stress.' },
  tv_set: { name: 'Tv', obj: 'tv_set', price: 800, decor: 3, tab: 'fun', room: 'staff', y: 1956, desc: 'Personalen tittar från soffan eller stolarna: mindre stress.' },
  sofa_staff: { name: 'Soffa', obj: 'sofa_staff', w: 2, price: 450, decor: 2, tab: 'fun', room: 'staff', desc: 'Två vilplatser. Tv:n syns härifrån.' },
  staff_table: { name: 'Fikabord', obj: 'staff_table', w: 2, price: 350, decor: 1, tab: 'fun', room: 'staff', desc: 'Två stolar att fika på.' },
  foosball: { name: 'Fotbollsspel', obj: 'foosball', w: 2, price: 900, decor: 4, tab: 'fun', room: 'staff', y: 1960, desc: 'Personalen spelar på rasterna: +trivsel.' },
  arcade: { name: 'Arkadmaskin', obj: 'arcade', price: 1800, decor: 5, tab: 'fun', y: 1980, desc: 'Skojigt för både personal och besökare.' },
  display_case: { name: 'Leksaksmonter', obj: 'display_case', price: 900, decor: 2, rep: 1, tab: 'fun', desc: 'Visar dina leksaker: +rykte.' },
  trophy_case: { name: 'Pokalskåp', obj: 'trophy_case', price: 1500, decor: 3, rep: 2, tab: 'fun', desc: 'Visar företagets stolthet: +rykte.' },
  beanbag: { name: 'Saccosäck', obj: 'beanbag', price: 150, decor: 2, tab: 'fun', desc: 'Skön att vila i.' },
  noticeboard: { name: 'Anslagstavla', obj: 'noticeboard', price: 90, decor: 1, wall: true, tab: 'fun', desc: 'Lappar om allt som händer.' },
  clock: { name: 'Väggklocka', obj: 'clock', price: 80, decor: 1, wall: true, tab: 'fun', desc: 'Ingen kommer för sent (nästan).' },
  painting: { name: 'Tavla', obj: 'painting', price: 160, decor: 2, wall: true, tab: 'fun', desc: 'En gunghäst i guldram.' },
  golden_teddy: { name: 'Guldnallen', obj: 'golden_teddy', price: 0, decor: 6, rep: 3, iap: 'starter', tab: 'fun', desc: 'Startpaketets staty: +trivsel och +rykte.' },
};
export const DECOR_ORDER = Object.keys(DECOR);

// ---------- personal ----------
// salary: kr per månad (= arbetsdag) vid skicklighet 1; +per stjärna. use: arbetsplatsens slag i rummet.
export const ROLES = {
  designer: { name: 'Designer', plural: 'Designers', sprites: ['designer_01', 'designer_02', 'designer_03'], salary: 900, per: 220, room: 'design', use: 'design', desc: 'Ritar leksakerna: utseende och puts.' },
  builder: { name: 'Prototypbyggare', plural: 'Prototypbyggare', sprites: ['builder_01', 'builder_02'], salary: 800, per: 200, room: 'proto', use: 'build', desc: 'Bygger prototypen: färre fel.' },
  worker: { name: 'Fabriksarbetare', plural: 'Fabriksarbetare', sprites: ['worker_01', 'worker_02', 'worker_03', 'worker_04'], salary: 600, per: 140, room: 'factory', use: 'machine', desc: 'Kör maskinerna. En per maskin.' },
  stock: { name: 'Lagerarbetare', plural: 'Lagerarbetare', sprites: ['stock_01'], salary: 600, per: 140, room: 'warehouse', use: 'stock', desc: 'Lastar lastbilen: leksakerna kommer ut i butik fortare.' },
  researcher: { name: 'Forskare', plural: 'Forskare', sprites: ['researcher_01', 'researcher_02'], salary: 1000, per: 250, room: 'lab', use: 'research', desc: 'Forskar fram nya delar och klassiker.' },
  tester: { name: 'Testledare', plural: 'Testledare', sprites: ['tester_01', 'tester_02'], salary: 700, per: 160, room: 'play', use: 'test', desc: 'Tar emot testbarnen i lekrummet.' },
  marketer: { name: 'Marknadsförare', plural: 'Marknadsförare', sprites: ['marketer_01', 'marketer_02'], salary: 900, per: 220, room: 'marketing', use: 'market', desc: 'Varje marknadsförare gör reklamen 15 % bättre.' },
  janitor: { name: 'Vaktmästare', plural: 'Vaktmästare', sprites: ['janitor'], salary: 500, per: 100, room: null, desc: 'Plockar skräp och sågspån.' },
};
export const ROLE_ORDER = ['designer', 'builder', 'worker', 'stock', 'researcher', 'tester', 'marketer', 'janitor'];
export const TRAITS = [
  { id: 'kreativ', name: 'Kreativ', desc: '+utseende på leksakerna', fx: { design: 0.2 } },
  { id: 'lugn', name: 'Lugn', desc: 'blir sällan trött', fx: { energy: 0.5 } },
  { id: 'noggrann', name: 'Noggrann', desc: 'färre fel', fx: { quality: 0.2 } },
  { id: 'snabb', name: 'Snabb', desc: 'arbetar fortare', fx: { speed: 0.2 } },
  { id: 'nyfiken', name: 'Nyfiken', desc: '+forskning', fx: { research: 0.25 } },
  { id: 'glad', name: 'Glad', desc: 'smittar av sig: +trivsel', fx: { happy: 0.1 } },
  { id: 'sovig', name: 'Sömnig', desc: 'tröttnar fort', fx: { energy: -0.4 } },
  { id: 'lekfull', name: 'Lekfull', desc: 'barnen älskar hen', fx: { test: 0.3, design: 0.05 } },
];
export const FIRST = ['Alva', 'Bo', 'Cecilia', 'David', 'Elin', 'Farid', 'Greta', 'Hugo', 'Ines', 'Jonas', 'Karin', 'Leo', 'Maja', 'Nils', 'Olivia', 'Per', 'Rut', 'Sami', 'Tove', 'Ulf', 'Vera', 'Yusuf', 'Åsa', 'Ebba', 'Anton', 'Linnea', 'Omar', 'Signe', 'Viktor', 'Wilma', 'Amir', 'Klara', 'Theo', 'Nora', 'Emil', 'Saga', 'Ali', 'Freja', 'Milo', 'Stina', 'Gunnar', 'Birgitta', 'Sven', 'Ingrid'];
export const LAST = ['Ek', 'Lind', 'Berg', 'Strand', 'Holm', 'Dahl', 'Sjö', 'Ström', 'Lund', 'Björk', 'Nord', 'Ås', 'Vik', 'Hed', 'Mark', 'Kvist', 'Falk', 'Gran', 'Rönn', 'Alm'];
export const KID_SPRITES = ['kid_01', 'kid_02', 'kid_03', 'kid_04', 'kid_05', 'kid_06', 'kid_07', 'kid_08', 'kid_09', 'kid_10'];
export const PARENT_SPRITES = ['parent_01', 'parent_02', 'parent_03', 'parent_04', 'parent_05', 'parent_06'];

// ---------- tomterna (banorna) ----------
// year: startåret. size: byggnaden i rutor. goals: tre stjärnor.
// typ: 'released' leksaker släppta, 'sold' sålda totalt, 'hit' tidsandeträffar, 'xmas' årets julklapp, 'rep' rykte,
// 'cash' kassa, 'research' färdiga forskningar, 'month' bästa månadens försäljning i kr.
// open: stjärnor som krävs på tomt lv för att öppna den här (balansrundan 23 dec: en enda stjärna öppnade allt på dag 2).
// goals0: målen som gäller för tomter som påbörjades före balansrundan. Ingen får ett höjt mål mitt i.
export const kravOk = (i, stars) => { const o = LEVELS[i].open; return !o || stars(o.lv).filter(Boolean).length >= o.n; };
// milstolparna: sålda leksaker på tomten, så att det alltid finns något nära att nå mellan stjärnorna
export const MILES = [1000, 5000, 10000, 25000, 50000, 75000, 100000, 150000, 200000, 300000, 400000, 500000, 750000, 1000000, 1500000, 2000000, 2500000, 3000000, 4000000, 5000000, 7500000, 10000000];
export const goalsFor = (i, save) => (save && !save.gv && LEVELS[i].goals0) || LEVELS[i].goals;
export const LEVELS = [
  {
    id: 'jarnvag', name: 'Fabrikshuset vid järnvägen', year: 1950, cash: 40000, size: [22, 14], out: 4, rep: 25,
    intro: 'År 1950. Ett tomt fabrikshus och en dröm om leksaker. Bygg en designstudio, en prototypverkstad och ett fabriksgolv – och rita din första leksak!',
    goals0: [{ t: 'released', n: 3 }, { t: 'hit', n: 1 }, { t: 'sold', n: 5000 }],
    goals: [{ t: 'released', n: 3 }, { t: 'hit', n: 2 }, { t: 'sold', n: 150000 }],
  },
  {
    id: 'hamnen', name: 'Leksaksfabriken vid hamnen', year: 1975, cash: 90000, size: [28, 17], out: 4, rep: 35,
    intro: 'År 1975. En stor fabrik vid hamnen. Rymden, robotarna och vridkuben är på väg – och rivalerna blir fler.',
    open: { lv: 0, n: 2 },
    goals0: [{ t: 'xmas', n: 1 }, { t: 'rep', n: 70 }, { t: 'month', n: 150000 }],
    goals: [{ t: 'xmas', n: 8 }, { t: 'rep', n: 90 }, { t: 'month', n: 1000000 }],
  },
  {
    id: 'koncern', name: 'Leksakskoncernen', year: 2000, cash: 180000, size: [34, 20], out: 4, rep: 45,
    intro: 'År 2000. Huvudkontoret. Fickdjur, fingersnurror och AI-gosedjur – träffa tidsandan om och om igen.',
    open: { lv: 1, n: 2 },
    // «Forska fram 60 saker» gick aldrig att klara: efter 1997 finns 32 saker att forska fram. Ändrat för alla sparfiler.
    goals0: [{ t: 'hit', n: 3 }, { t: 'sold', n: 600000 }, { t: 'research', n: 20 }],
    goals: [{ t: 'hit', n: 7 }, { t: 'sold', n: 3000000 }, { t: 'research', n: 20 }],
  },
  // fritt läge (apprapporten 21 dec, s24): öppnas av Koncernens stjärnor (balansrundan 23 dec). Inga mål, dubbel startkassa
  // mot första tomten, hela historien från 1950 och en större tomt.
  {
    open: { lv: 2, n: 2 },
    id: 'fri', free: true, name: 'Fritt läge', year: 1950, cash: 80000, size: [28, 17], out: 4, rep: 25,
    intro: 'Fritt läge: inga mål och dubbel startkassa. Bygg den leksaksfabrik du alltid velat ha, från 1950 och framåt.',
    goals: [],
  },
];
export const GOAL_TEXT = {
  released: 'Släpp {0} leksaker',
  sold: 'Sälj {0} leksaker',
  hit: '{0} tidsandeträff',
  xmas: 'Årets julklapp {0} gång',
  rep: 'Rykte {0}',
  cash: '{0} kr i kassan',
  research: 'Forska fram {0} saker',
  month: 'Sälj för {0} kr på en månad',
};
