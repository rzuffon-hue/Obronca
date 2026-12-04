import { BaseAllyId } from './base';
import { BossStyle, EnemyKind, FishAppearance, FishSpeciesId } from './types';

export type CardCategory = 'hero' | 'ally' | 'enemy' | 'boss' | 'holiday';
export type CardRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'holiday';
export type CardElement = 'water' | 'electric' | 'coral' | 'abyss' | 'frost';

export type CardArtSpec =
  | { type: 'fish'; appearance: FishAppearance }
  | { type: 'ally'; allyId: BaseAllyId; rank: number }
  | { type: 'enemy'; enemyKind: Exclude<EnemyKind, 'ink_orb'> }
  | { type: 'boss'; bossStyle: BossStyle }
  | { type: 'image'; src: string };

export interface CardAttack {
  namePl: string;
  nameEn: string;
  energy: number;
  damage: number;
  effectPl: string;
  effectEn: string;
}

export interface CollectibleCardDef {
  id: string;
  number: number;
  category: CardCategory;
  rarity: CardRarity;
  element: CardElement;
  namePl: string;
  nameEn: string;
  titlePl: string;
  titleEn: string;
  hp: number;
  power: number;
  attacks: [CardAttack, CardAttack];
  flavorPl: string;
  flavorEn: string;
  art: CardArtSpec;
}

export interface CardCollectionState {
  owned: Record<string, number>;
  firstObtainedAt: Record<string, number>;
  unseenIds: string[];
}

export type CardDropMode = 'endless' | 'free_roam' | 'winter_event';

export interface CardDropRollResult {
  dropped: boolean;
  card?: CollectibleCardDef;
  isNew?: boolean;
  copyCount?: number;
  state: CardCollectionState;
}

const CARDS_STORAGE_KEY = 'coral_bastion_cards_v1';

export const COLLECTIBLE_CARDS: CollectibleCardDef[] = [
  // ================= HEROES (4) =================
  {
    id: 'hero_guardian',
    number: 1,
    category: 'hero',
    rarity: 'rare',
    element: 'coral',
    namePl: 'Koralowy Strażnik',
    nameEn: 'Coral Guardian',
    titlePl: 'Obrońca Pierwszej Rafy',
    titleEn: 'Defender of the First Reef',
    hp: 180,
    power: 88,
    attacks: [
      {
        namePl: 'Bąbelkowy Strumień',
        nameEn: 'Bubble Stream',
        energy: 1,
        damage: 50,
        effectPl: 'Szybka seria pereł przebijająca lekkie ławice.',
        effectEn: 'Rapid pearl burst piercing light shoals.',
      },
      {
        namePl: 'Bastion Rafy',
        nameEn: 'Reef Bastion',
        energy: 2,
        damage: 110,
        effectPl: 'Odnawia 30 HP twierdzy po celnym trafieniu.',
        effectEn: 'Restores 30 Fortress HP on a direct hit.',
      },
    ],
    flavorPl: 'Nieustraszony obrońca laguny, którego serce bije w rytmie przypływu.',
    flavorEn: 'Fearless guardian of the sunlit lagoon whose heart beats with the tide.',
    art: {
      type: 'fish',
      appearance: {
        species: 'guardian',
        bodyColor: 'coral',
        pattern: 'stripes',
        outfit: 'cape',
        hat: 'crown',
      },
    },
  },
  {
    id: 'hero_carp',
    number: 2,
    category: 'hero',
    rarity: 'epic',
    element: 'water',
    namePl: 'Złoty Karp',
    nameEn: 'Golden Carp',
    titlePl: 'Mistrz Wstęgi Prądu',
    titleEn: 'Master of the Current',
    hp: 210,
    power: 96,
    attacks: [
      {
        namePl: 'Złoty Wir',
        nameEn: 'Golden Vortex',
        energy: 1,
        damage: 65,
        effectPl: 'Wciąga wrogów w świetlisty lej i spowalnia ich natarcie.',
        effectEn: 'Pulls enemies into a bright vortex and slows them.',
      },
      {
        namePl: 'Fala Cesarza',
        nameEn: 'Emperor Wave',
        energy: 3,
        damage: 140,
        effectPl: 'Złote łuski odbijają 25% nadchodzących obrażeń.',
        effectEn: 'Golden scales deflect 25% incoming damage.',
      },
    ],
    flavorPl: 'Legenda głosi, że karp płynący pod wodospad zamienia się w smoka oceanów.',
    flavorEn: 'Legend tells that a carp swimming up the cascade awakens as an ocean dragon.',
    art: {
      type: 'fish',
      appearance: {
        species: 'carp',
        bodyColor: 'golden',
        pattern: 'scales',
        outfit: 'royal_robe',
        hat: 'halo',
      },
    },
  },
  {
    id: 'hero_catfish',
    number: 3,
    category: 'hero',
    rarity: 'epic',
    element: 'electric',
    namePl: 'Sum Głębinowy',
    nameEn: 'Abyssal Catfish',
    titlePl: 'Wąsaty Gromowładny',
    titleEn: 'Whiskered Stormcaller',
    hp: 240,
    power: 104,
    attacks: [
      {
        namePl: 'Wstrząs Wąsów',
        nameEn: 'Whisker Shock',
        energy: 2,
        damage: 80,
        effectPl: 'Paraliżuje wroga wyładowaniem o wysokim napięciu.',
        effectEn: 'Stuns enemies with a high-voltage pulse.',
      },
      {
        namePl: 'Grzmot Otchłani',
        nameEn: 'Abyssal Thunder',
        energy: 3,
        damage: 165,
        effectPl: 'Potężna fala uderzeniowa zadająca podwójne obrażenia pancerzom.',
        effectEn: 'Heavy shockwave dealing double damage to armor.',
      },
    ],
    flavorPl: 'Jego długie wąsy wyczuwają ruch Krakena z odległości trzech mil morskich.',
    flavorEn: 'Its long whiskers sense Kraken tremors from three nautical miles away.',
    art: {
      type: 'fish',
      appearance: {
        species: 'catfish',
        bodyColor: 'emerald',
        pattern: 'spots',
        outfit: 'armor',
        hat: 'helmet',
      },
    },
  },
  {
    id: 'hero_dolphin',
    number: 4,
    category: 'hero',
    rarity: 'legendary',
    element: 'water',
    namePl: 'Turbo Delfin',
    nameEn: 'Turbo Dolphin',
    titlePl: 'Naddźwiękowa Strzała Oceanu',
    titleEn: 'Supersonic Ocean Arrow',
    hp: 280,
    power: 122,
    attacks: [
      {
        namePl: 'Sonarowy Impuls',
        nameEn: 'Sonar Impulse',
        energy: 1,
        damage: 90,
        effectPl: 'Uderza z prędkością dźwięku, ignorując kamuflaż.',
        effectEn: 'Strikes at sonic speed, piercing camouflage.',
      },
      {
        namePl: 'Tęczowy Turbo Szarż',
        nameEn: 'Prism Turbo Dash',
        energy: 3,
        damage: 210,
        effectPl: 'Przebija całą linię wrogów w jednym błysku prądu.',
        effectEn: 'Tears through an entire enemy line in one flash.',
      },
    ],
    flavorPl: 'Najszybszy bohater rafy — wyprzedza własne echo w kanionie koralowym.',
    flavorEn: 'Fastest hero of the reef — outruns its own echo through the coral canyon.',
    art: {
      type: 'fish',
      appearance: {
        species: 'dolphin',
        bodyColor: 'aqua',
        pattern: 'gradient',
        outfit: 'cape',
        hat: 'shades',
      },
    },
  },
  {
    id: 'hero_sponge',
    number: 33,
    category: 'hero',
    rarity: 'legendary',
    element: 'coral',
    namePl: 'Gąbek Kanciastoporty',
    nameEn: 'Square Sponge Hero',
    titlePl: 'Mistrz Złotej Łopatki i Bąbelków',
    titleEn: 'Master of the Golden Spatula',
    hp: 310,
    power: 136,
    attacks: [
      {
        namePl: 'Kanciasty Bąbel-Salwa',
        nameEn: 'Square Bubble Volley',
        energy: 1,
        damage: 95,
        effectPl: 'Odbijające się bąbelki zadają +25% obrażeń Szalonym Delfinom.',
        effectEn: 'Bouncing bubbles deal +25% bonus damage to Crazy Dolphins.',
      },
      {
        namePl: 'Ananasowa Fala Radości',
        nameEn: 'Pineapple Joy Wave',
        energy: 3,
        damage: 225,
        effectPl: 'Leczy mur o 45 HP i wzmacnia ciosy krytyczne całej drużyny.',
        effectEn: 'Heals the fortress for 45 HP and boosts team critical strikes.',
      },
    ],
    flavorPl: 'Mieszka w ananasie na dnie rafy i zawsze jest GOTOWY do obrony oceanu!',
    flavorEn: 'Lives in a golden pineapple under the reef and is always READY to defend!',
    art: {
      type: 'fish',
      appearance: {
        species: 'sponge_hero',
        bodyColor: 'golden',
        pattern: 'spots',
        outfit: 'none',
        hat: 'none',
      },
    },
  },

  // ================= HELPERS / ALLIES (7) =================
  {
    id: 'ally_yellow_frog',
    number: 5,
    category: 'ally',
    rarity: 'common',
    element: 'coral',
    namePl: 'Złota Żabka',
    nameEn: 'Golden Frog',
    titlePl: 'Szturmowiec z Tawerny',
    titleEn: 'Tavern Skirmisher',
    hp: 130,
    power: 68,
    attacks: [
      {
        namePl: 'Szybki Rechot',
        nameEn: 'Rapid Croak',
        energy: 1,
        damage: 45,
        effectPl: 'Wystrzeliwuje złotą kulę bąbelkową w najbliższy cel.',
        effectEn: 'Fires a golden bubble orb at the nearest threat.',
      },
      {
        namePl: 'Skok Koralowy',
        nameEn: 'Coral Leap',
        energy: 2,
        damage: 85,
        effectPl: 'Zwinny unik zwiększający szybkostrzelność na 1 turę.',
        effectEn: 'Nimble dodge boosting fire rate for 1 turn.',
      },
    ],
    flavorPl: 'Mała, wesoła i zawsze gotowa rzucić się w wir bitwy o Sanktuarium.',
    flavorEn: 'Small, cheerful, and always eager to leap straight into sanctuary defense.',
    art: { type: 'ally', allyId: 'yellow_frog', rank: 3 },
  },
  {
    id: 'ally_shield_crab',
    number: 6,
    category: 'ally',
    rarity: 'rare',
    element: 'coral',
    namePl: 'Pancerny Krab',
    nameEn: 'Shield Crab',
    titlePl: 'Żelazna Zapora',
    titleEn: 'Iron Bulwark',
    hp: 175,
    power: 74,
    attacks: [
      {
        namePl: 'Koralowy Pancerz',
        nameEn: 'Coral Carapace',
        energy: 1,
        damage: 40,
        effectPl: 'Tworzy barierę pochłaniającą 40 pkt obrażeń dla sojuszników.',
        effectEn: 'Raises a barrier absorbing 40 damage for allies.',
      },
      {
        namePl: 'Szczypce Tytana',
        nameEn: 'Titan Claws',
        energy: 2,
        damage: 95,
        effectPl: 'Odrzuca napastników spod muru twierdzy.',
        effectEn: 'Knocks attackers back away from the fortress wall.',
      },
    ],
    flavorPl: 'Jego muszla przetrwała nawet wybuch podwodnego wulkanu.',
    flavorEn: 'Its shell endured even the eruption of the underwater volcano.',
    art: { type: 'ally', allyId: 'shield_crab', rank: 3 },
  },
  {
    id: 'ally_scout_dolphin',
    number: 7,
    category: 'ally',
    rarity: 'rare',
    element: 'water',
    namePl: 'Delfin Zwiadowca',
    nameEn: 'Scout Dolphin',
    titlePl: 'Patrol Błękitnej Fali',
    titleEn: 'Azure Wave Patrol',
    hp: 160,
    power: 82,
    attacks: [
      {
        namePl: 'Błyskawiczny Zwiad',
        nameEn: 'Swift Recon',
        energy: 1,
        damage: 55,
        effectPl: 'Oznacza słabe punkty wrogów, zwiększając obrażenia drużyny.',
        effectEn: 'Marks weak spots, amplifying team damage.',
      },
      {
        namePl: 'Podwójny Prąd',
        nameEn: 'Twin Current',
        energy: 2,
        damage: 105,
        effectPl: 'Trafia dwa losowe cele jednocześnie.',
        effectEn: 'Strikes two random targets simultaneously.',
      },
    ],
    flavorPl: 'Zawsze o trzy fale przed przeciwnikiem, wskazując najlepszy kąt ostrzału.',
    flavorEn: 'Always three waves ahead of the enemy, spotting every flanking lane.',
    art: { type: 'ally', allyId: 'scout_dolphin', rank: 3 },
  },
  {
    id: 'ally_lightning_jelly',
    number: 8,
    category: 'ally',
    rarity: 'epic',
    element: 'electric',
    namePl: 'Meduza Błyskawic',
    nameEn: 'Lightning Jelly',
    titlePl: 'Łańcuchowy Sztorm',
    titleEn: 'Chain Stormweaver',
    hp: 150,
    power: 94,
    attacks: [
      {
        namePl: 'Iskra Łańcuchowa',
        nameEn: 'Chain Spark',
        energy: 1,
        damage: 60,
        effectPl: 'Przeskakuje na 3 pobliskich przeciwników.',
        effectEn: 'Arcs across up to 3 nearby enemies.',
      },
      {
        namePl: 'Kopuła Napięcia',
        nameEn: 'Voltage Dome',
        energy: 3,
        damage: 135,
        effectPl: 'Razi wszystkie jednostki w pobliżu rafy.',
        effectEn: 'Zaps all hostile units near the reef.',
      },
    ],
    flavorPl: 'Rozświetla najciemniejsze głębiny błękitnymi wyładowaniami plazmy.',
    flavorEn: 'Lights up the darkest abyss with crackling arcs of blue plasma.',
    art: { type: 'ally', allyId: 'lightning_jelly', rank: 3 },
  },
  {
    id: 'ally_builder_octopus',
    number: 9,
    category: 'ally',
    rarity: 'rare',
    element: 'coral',
    namePl: 'Ośmiornica Inżynier',
    nameEn: 'Builder Octopus',
    titlePl: 'Mistrz Ośmiu Kluczy',
    titleEn: 'Master of Eight Wrenches',
    hp: 185,
    power: 78,
    attacks: [
      {
        namePl: 'Szybka Łata',
        nameEn: 'Quick Patch',
        energy: 1,
        damage: 35,
        effectPl: 'Natychmiast naprawia 45 HP muru Sanktuarium.',
        effectEn: 'Instantly repairs 45 Sanctuary wall HP.',
      },
      {
        namePl: 'Koralowa Wieżyczka',
        nameEn: 'Coral Turret',
        energy: 2,
        damage: 90,
        effectPl: 'Wzmacnia obronę bazy i ostrzeliwuje wrogów śrubami.',
        effectEn: 'Reinforces base defense while firing rivet salvos.',
      },
    ],
    flavorPl: 'Potrafi jednocześnie naprawić mur, dokręcić zawór i zaparzyć herbatę z alg.',
    flavorEn: 'Repairs walls, tightens valves, and brews kelp tea all at once.',
    art: { type: 'ally', allyId: 'builder_octopus', rank: 3 },
  },
  {
    id: 'ally_sniper_seahorse',
    number: 10,
    category: 'ally',
    rarity: 'epic',
    element: 'water',
    namePl: 'Konik Snajper',
    nameEn: 'Sniper Seahorse',
    titlePl: 'Oko Kryształowej Rafy',
    titleEn: 'Eye of the Crystal Reef',
    hp: 165,
    power: 102,
    attacks: [
      {
        namePl: 'Igła Ciśnienia',
        nameEn: 'Pressure Needle',
        energy: 2,
        damage: 95,
        effectPl: 'Zawsze trafia krytycznie w elitarnych przeciwników.',
        effectEn: 'Always scores a critical strike against elites.',
      },
      {
        namePl: 'Laserowa Perła',
        nameEn: 'Laser Pearl',
        energy: 3,
        damage: 160,
        effectPl: 'Przebija pancerz bossa z drugiego końca areny.',
        effectEn: 'Pierces boss armor from across the arena.',
      },
    ],
    flavorPl: 'Zastyga w bezruchu wśród koralowców, po czym oddaje strzał co do milimetra.',
    flavorEn: 'Hovers motionless among coral branches before firing with pinpoint precision.',
    art: { type: 'ally', allyId: 'sniper_seahorse', rank: 3 },
  },
  {
    id: 'ally_turtle_artillery',
    number: 11,
    category: 'ally',
    rarity: 'legendary',
    element: 'coral',
    namePl: 'Żółw Artylerzysta',
    nameEn: 'Artillery Turtle',
    titlePl: 'Pływający Bastion Ogniowy',
    titleEn: 'Floating Fire Bastion',
    hp: 245,
    power: 114,
    attacks: [
      {
        namePl: 'Salwa Moździerzowa',
        nameEn: 'Mortar Salvo',
        energy: 2,
        damage: 100,
        effectPl: 'Eksploduje na dużym obszarze, raniąc całe fale.',
        effectEn: 'Explodes in a wide radius, damaging entire waves.',
      },
      {
        namePl: 'Kanonada Rafy',
        nameEn: 'Reef Barrage',
        energy: 3,
        damage: 185,
        effectPl: 'Podwójny ostrzał z grzbietowych dział koralowych.',
        effectEn: 'Twin bombardment from dorsal coral cannons.',
      },
    ],
    flavorPl: 'Powolny w tańcu, lecz jego salwy słychać nawet ponad powierzchnią oceanu.',
    flavorEn: 'Slow to turn, yet its coral salvos rumble all the way to the ocean surface.',
    art: { type: 'ally', allyId: 'turtle_artillery', rank: 3 },
  },

  // ================= ENEMIES (9) =================
  {
    id: 'enemy_dartfish',
    number: 12,
    category: 'enemy',
    rarity: 'common',
    element: 'water',
    namePl: 'Strzałka Głębin',
    nameEn: 'Deep Dartfish',
    titlePl: 'Zwinny Zwiadowca Ławicy',
    titleEn: 'Agile Shoal Raider',
    hp: 70,
    power: 42,
    attacks: [
      {
        namePl: 'Szarża Ławicy',
        nameEn: 'Shoal Rush',
        energy: 1,
        damage: 30,
        effectPl: 'Zyskuje +15 obr. za każdą inną Strzałkę w walce.',
        effectEn: 'Gains +15 damage for each allied Dartfish.',
      },
      {
        namePl: 'Zygzak',
        nameEn: 'Zigzag Dart',
        energy: 1,
        damage: 45,
        effectPl: 'Błyskawicznie zmienia tor lotu.',
        effectEn: 'Rapidly shifts trajectory mid-swim.',
      },
    ],
    flavorPl: 'Pojedyncza jest niegroźna, lecz w roju potrafi przełamać każdą straż.',
    flavorEn: 'Harmless alone, yet unstoppable in dense shimmering swarms.',
    art: { type: 'enemy', enemyKind: 'dartfish' },
  },
  {
    id: 'enemy_jellyfish',
    number: 13,
    category: 'enemy',
    rarity: 'common',
    element: 'electric',
    namePl: 'Parząca Meduza',
    nameEn: 'Sting Jellyfish',
    titlePl: 'Dryfująca Pułapka',
    titleEn: 'Drifting Stinger',
    hp: 90,
    power: 50,
    attacks: [
      {
        namePl: 'Parzące Macki',
        nameEn: 'Stinging Tendrils',
        energy: 1,
        damage: 35,
        effectPl: 'Zostawia krótkie porażenie prądem.',
        effectEn: 'Leaves a brief electric sting.',
      },
      {
        namePl: 'Neonowy Puls',
        nameEn: 'Neon Pulse',
        energy: 2,
        damage: 70,
        effectPl: 'Rozświetla wodę falą parzącej energii.',
        effectEn: 'Emits a glowing wave of stinging energy.',
      },
    ],
    flavorPl: 'Unosi się bezgłośnie w prądzie, aż niespodziewanie razi iskrą.',
    flavorEn: 'Drifts silently with the current before releasing a sudden spark.',
    art: { type: 'enemy', enemyKind: 'jellyfish' },
  },
  {
    id: 'enemy_puffer',
    number: 14,
    category: 'enemy',
    rarity: 'common',
    element: 'coral',
    namePl: 'Kolczasty Rozdym',
    nameEn: 'Spiky Puffer',
    titlePl: 'Żywa Mina Rafowa',
    titleEn: 'Living Reef Mine',
    hp: 120,
    power: 62,
    attacks: [
      {
        namePl: 'Nadmuchanie',
        nameEn: 'Spine Inflate',
        energy: 1,
        damage: 40,
        effectPl: 'Odbija 20 obrażeń atakującemu.',
        effectEn: 'Reflects 20 damage back to the attacker.',
      },
      {
        namePl: 'Kolczasty Wybuch',
        nameEn: 'Spike Burst',
        energy: 2,
        damage: 90,
        effectPl: 'Rozrzuca kolce we wszystkich kierunkach.',
        effectEn: 'Launches needles in every direction.',
      },
    ],
    flavorPl: 'Gdy się zdenerwuje, podwaja swój rozmiar w ułamku sekundy.',
    flavorEn: 'Doubles its size in a heartbeat whenever provoked.',
    art: { type: 'enemy', enemyKind: 'puffer' },
  },
  {
    id: 'enemy_barracuda',
    number: 15,
    category: 'enemy',
    rarity: 'rare',
    element: 'water',
    namePl: 'Srebrna Barrakuda',
    nameEn: 'Silver Barracuda',
    titlePl: 'Torpeda Półmroku',
    titleEn: 'Twilight Torpedo',
    hp: 140,
    power: 76,
    attacks: [
      {
        namePl: 'Cięcie Kłów',
        nameEn: 'Fang Slash',
        energy: 1,
        damage: 60,
        effectPl: 'Błyskawiczny atak z zaskoczenia.',
        effectEn: 'Blindingly fast ambush strike.',
      },
      {
        namePl: 'Srebrny Pocisk',
        nameEn: 'Silver Torpedo',
        energy: 2,
        damage: 115,
        effectPl: 'Pędzi prosto w mur twierdzy z pełnym impetem.',
        effectEn: 'Charges straight into the fortress wall at full speed.',
      },
    ],
    flavorPl: 'Błysk jej srebrnych boków to ostatnie, co widzą nieostrożne rybki.',
    flavorEn: 'The flash of its silver flank is the last thing careless fish ever see.',
    art: { type: 'enemy', enemyKind: 'barracuda' },
  },
  {
    id: 'enemy_seagull',
    number: 16,
    category: 'enemy',
    rarity: 'common',
    element: 'electric',
    namePl: 'Mewa Nurkująca',
    nameEn: 'Diving Seagull',
    titlePl: 'Łowca znad Fal',
    titleEn: 'Skywave Diver',
    hp: 105,
    power: 58,
    attacks: [
      {
        namePl: 'Pikowanie',
        nameEn: 'Sky Dive',
        energy: 1,
        damage: 50,
        effectPl: 'Atakuje z góry, omijając dolne bariery.',
        effectEn: 'Swoops from above, bypassing low cover.',
      },
      {
        namePl: 'Kraknięcie Stada',
        nameEn: 'Flock Cry',
        energy: 2,
        damage: 75,
        effectPl: 'Wzywa posiłki z powierzchni wody.',
        effectEn: 'Summons reinforcements from the surface.',
      },
    ],
    flavorPl: '„Moje! Moje!” — jej okrzyk zwiastuje nalot nad laguną.',
    flavorEn: 'Its sharp cry echoes across the reef right before a sudden dive.',
    art: { type: 'enemy', enemyKind: 'seagull' },
  },
  {
    id: 'enemy_crab',
    number: 17,
    category: 'enemy',
    rarity: 'common',
    element: 'coral',
    namePl: 'Krab Szczypak',
    nameEn: 'Pincer Crab',
    titlePl: 'Opancerzony Szturmowiec',
    titleEn: 'Armored Bruiser',
    hp: 135,
    power: 66,
    attacks: [
      {
        namePl: 'Trzask Szczypiec',
        nameEn: 'Claw Snap',
        energy: 1,
        damage: 55,
        effectPl: 'Miażdży przeszkody na dnie oceanu.',
        effectEn: 'Crushes obstacles along the seabed.',
      },
      {
        namePl: 'Pancerz Dna',
        nameEn: 'Seabed Guard',
        energy: 2,
        damage: 85,
        effectPl: 'Redukuje otrzymywane obrażenia o 30% do następnej tury.',
        effectEn: 'Reduces incoming damage by 30% until next turn.',
      },
    ],
    flavorPl: 'Kroczy bokiem przez piasek, nigdy nie cofając się przed walką.',
    flavorEn: 'Marches sideways across the reef sand, never backing down.',
    art: { type: 'enemy', enemyKind: 'crab' },
  },
  {
    id: 'enemy_stingray',
    number: 18,
    category: 'enemy',
    rarity: 'rare',
    element: 'abyss',
    namePl: 'Płaszczka Cienia',
    nameEn: 'Shadow Stingray',
    titlePl: 'Cichy Szybowiec',
    titleEn: 'Silent Glider',
    hp: 155,
    power: 84,
    attacks: [
      {
        namePl: 'Smagnięcie Ogonem',
        nameEn: 'Tail Whip',
        energy: 1,
        damage: 65,
        effectPl: 'Szybkie cięcie jadowitym kolcem.',
        effectEn: 'Swift lash with a venomous stinger.',
      },
      {
        namePl: 'Lot Mroku',
        nameEn: 'Shadow Glide',
        energy: 2,
        damage: 120,
        effectPl: 'Prześlizguje się pod ogniem zaporowym.',
        effectEn: 'Glides smoothly beneath incoming fire.',
      },
    ],
    flavorPl: 'Jej szerokie skrzydła rzucają cień na całe koralowe polany.',
    flavorEn: 'Its wide wings cast a sweeping shadow over sunlit coral clearings.',
    art: { type: 'enemy', enemyKind: 'stingray' },
  },
  {
    id: 'enemy_angler',
    number: 19,
    category: 'enemy',
    rarity: 'epic',
    element: 'abyss',
    namePl: 'Żabnica Otchłani',
    nameEn: 'Abyssal Angler',
    titlePl: 'Latarnia Głębokiego Rowu',
    titleEn: 'Trench Lantern',
    hp: 180,
    power: 92,
    attacks: [
      {
        namePl: 'Złudne Światło',
        nameEn: 'Lure Glow',
        energy: 1,
        damage: 70,
        effectPl: 'Dezorientuje cel hipnotycznym blaskiem wabika.',
        effectEn: 'Disorients the target with a hypnotic lure.',
      },
      {
        namePl: 'Kłapnięcie Otchłani',
        nameEn: 'Abyssal Bite',
        energy: 3,
        damage: 150,
        effectPl: 'Potężne ugryzienie leczące Żabnicę o 25 HP.',
        effectEn: 'Ferocious bite healing the Angler for 25 HP.',
      },
    ],
    flavorPl: 'W mroku rowu oceanicznego jedynym światłem bywa jej zdradliwa latarenka.',
    flavorEn: 'In the pitch-black trench, its glowing lure is the only light you see.',
    art: { type: 'enemy', enemyKind: 'angler' },
  },
  {
    id: 'enemy_shark_boss',
    number: 20,
    category: 'enemy',
    rarity: 'epic',
    element: 'abyss',
    namePl: 'Elitarny Rekin',
    nameEn: 'Elite Shark',
    titlePl: 'Żarłacz Wielkiej Fali',
    titleEn: 'Apex Wave Predator',
    hp: 250,
    power: 108,
    attacks: [
      {
        namePl: 'Płetwa Rozpruwacza',
        nameEn: 'Riptide Fin',
        energy: 2,
        damage: 95,
        effectPl: 'Rozcina szyk obrońców rafy.',
        effectEn: 'Slices straight through defender formations.',
      },
      {
        namePl: 'Szczęki Tytana',
        nameEn: 'Titan Jaws',
        energy: 3,
        damage: 175,
        effectPl: 'Zadaje dodatkowe +30 obr. osłabionym celom.',
        effectEn: 'Deals +30 bonus damage to damaged targets.',
      },
    ],
    flavorPl: 'Król drapieżników patrolujący zewnętrzne głębiny Strefy Swobodnej.',
    flavorEn: 'Apex hunter prowling the outer deeps of the Free-Roam ocean.',
    art: { type: 'enemy', enemyKind: 'shark_boss' },
  },
  {
    id: 'enemy_crazy_dolphin',
    number: 34,
    category: 'enemy',
    rarity: 'rare',
    element: 'electric',
    namePl: 'Szalony Delfin Najeźdźca',
    nameEn: 'Crazy Dolphin Raider',
    titlePl: 'Rozdział 2 · Szturmowiec Rafy',
    titleEn: 'Chapter 2 · Reef Raider',
    hp: 215,
    power: 102,
    attacks: [
      {
        namePl: 'Maniakalny Zygzak',
        nameEn: 'Manic Zigzag',
        energy: 1,
        damage: 80,
        effectPl: 'Omija powolne strzały i błyskawicznie skraca dystans.',
        effectEn: 'Weaves past slow shots while rapidly closing the distance.',
      },
      {
        namePl: 'Przejęcie Rafy',
        nameEn: 'Reef Takeover',
        energy: 2,
        damage: 145,
        effectPl: 'Nie porywa nikogo — uderza z pełną furią prosto w mur!',
        effectEn: 'No kidnappings — charges straight into the reef wall with fury!',
      },
    ],
    flavorPl: '„Ta rafa należy teraz do stada!” — śmieje się pędząc przez fale.',
    flavorEn: '"This reef belongs to the pod now!" — cackles as it rockets through waves.',
    art: { type: 'enemy', enemyKind: 'crazy_dolphin' },
  },
  {
    id: 'enemy_cyber_dolphin',
    number: 35,
    category: 'enemy',
    rarity: 'epic',
    element: 'electric',
    namePl: 'Pancerny Cyber-Delfin',
    nameEn: 'Armored Cyber-Dolphin',
    titlePl: 'Rozdział 2 · Elita Sonarowa',
    titleEn: 'Chapter 2 · Sonic Elite',
    hp: 295,
    power: 122,
    attacks: [
      {
        namePl: 'Impuls Echolokacji',
        nameEn: 'Echo Shock Pulse',
        energy: 2,
        damage: 115,
        effectPl: 'Wystrzeliwuje pierścień dźwiękowy rozbijający tarcze.',
        effectEn: 'Fires a sonic ring that cracks defensive shields.',
      },
      {
        namePl: 'Taran Naddźwiękowy',
        nameEn: 'Supersonic Ram',
        energy: 3,
        damage: 190,
        effectPl: 'Opancerzony dziób zadaje podwójne obrażenia murowi twierdzy.',
        effectEn: 'Armored snout inflicts heavy siege damage to the fortress.',
      },
    ],
    flavorPl: 'Uzbrojony w neonowy wizjer i tytanowe płetwy, by przejąć całą lagunę.',
    flavorEn: 'Outfitted with a neon visor and titanium fins to conquer the entire lagoon.',
    art: { type: 'enemy', enemyKind: 'cyber_dolphin' },
  },

  // ================= BOSSES (6) =================
  {
    id: 'boss_octopus',
    number: 21,
    category: 'boss',
    rarity: 'epic',
    element: 'abyss',
    namePl: 'Król Ośmiornic',
    nameEn: 'Octopus King',
    titlePl: 'Władca Atramentu',
    titleEn: 'Lord of Ink',
    hp: 310,
    power: 118,
    attacks: [
      {
        namePl: 'Chmura Atramentu',
        nameEn: 'Ink Cloud',
        energy: 2,
        damage: 110,
        effectPl: 'Zasłania pole widzenia i wzywa atramentowe kule.',
        effectEn: 'Blinds the arena and summons ink orbs.',
      },
      {
        namePl: 'Uścisk Ośmiu Ramion',
        nameEn: 'Eight-Arm Crush',
        energy: 3,
        damage: 195,
        effectPl: 'Uderza w twierdzę ze wszystkich stron jednocześnie.',
        effectEn: 'Slams the fortress from every angle at once.',
      },
    ],
    flavorPl: 'Pierwszy wielki boss, który rzucił wyzwanie Koralowemu Bastionowi.',
    flavorEn: 'The first mighty warlord to challenge the Coral Bastion.',
    art: { type: 'boss', bossStyle: 'octopus' },
  },
  {
    id: 'boss_pirate_kraken',
    number: 22,
    category: 'boss',
    rarity: 'legendary',
    element: 'abyss',
    namePl: 'Piracki Kraken',
    nameEn: 'Pirate Kraken',
    titlePl: 'Postrach Zatopionej Floty',
    titleEn: 'Terror of the Sunken Fleet',
    hp: 340,
    power: 126,
    attacks: [
      {
        namePl: 'Salwa z Wraku',
        nameEn: 'Shipwreck Broadside',
        energy: 2,
        damage: 125,
        effectPl: 'Rzucone kule armatnie niszczą osłony.',
        effectEn: 'Hurled cannonballs shatter shields.',
      },
      {
        namePl: 'Korsarski Wir',
        nameEn: 'Corsair Maelstrom',
        energy: 4,
        damage: 225,
        effectPl: 'Porywa cały pokład w mroczną otchłań.',
        effectEn: 'Drags the entire battlefield into a dark maelstrom.',
      },
    ],
    flavorPl: 'Nosi kapelusz dawnego kapitana i strzeże skarbów na dnie zatoki.',
    flavorEn: 'Wears a sunken captain’s tricorne while guarding ancient sea gold.',
    art: { type: 'boss', bossStyle: 'pirate_kraken' },
  },
  {
    id: 'boss_magma_leviathan',
    number: 23,
    category: 'boss',
    rarity: 'legendary',
    element: 'coral',
    namePl: 'Wulkaniczny Lewiatan',
    nameEn: 'Magma Leviathan',
    titlePl: 'Tytan Kominów Lawy',
    titleEn: 'Titan of Lava Vents',
    hp: 360,
    power: 132,
    attacks: [
      {
        namePl: 'Gejzer Magmy',
        nameEn: 'Magma Geyser',
        energy: 2,
        damage: 135,
        effectPl: 'Gotuje wodę wokół rafy, zadając obrażenia w czasie.',
        effectEn: 'Boils the surrounding reef, dealing burn damage.',
      },
      {
        namePl: 'Erupcja Otchłani',
        nameEn: 'Abyssal Eruption',
        energy: 4,
        damage: 245,
        effectPl: 'Piekielny wybuch rozrywający morskie dno.',
        effectEn: 'Cataclysmic eruption splitting the ocean floor.',
      },
    ],
    flavorPl: 'Zrodzony w sercu podwodnego wulkanu, gdzie woda wrze w ciemności.',
    flavorEn: 'Forged in the heart of an undersea volcano where the ocean boils.',
    art: { type: 'boss', bossStyle: 'magma_leviathan' },
  },
  {
    id: 'boss_giant_squid',
    number: 24,
    category: 'boss',
    rarity: 'epic',
    element: 'abyss',
    namePl: 'Gigantyczna Kałamarnica',
    nameEn: 'Giant Squid',
    titlePl: 'Cień Lasu Wodorostów',
    titleEn: 'Shadow of the Kelp Forest',
    hp: 330,
    power: 120,
    attacks: [
      {
        namePl: 'Bicz Mackowy',
        nameEn: 'Tentacle Lash',
        energy: 2,
        damage: 120,
        effectPl: 'Zasięgowy cios w najdalszych obrońców.',
        effectEn: 'Long-reach lash striking distant defenders.',
      },
      {
        namePl: 'Odrzut Głębin',
        nameEn: 'Deep Jet Surge',
        energy: 3,
        damage: 210,
        effectPl: 'Gwałtowna szarża zostawiająca czarną mgłę.',
        effectEn: 'Blistering jet rush trailing pitch-black ink.',
      },
    ],
    flavorPl: 'Jej wielkie oczy błyszczą wśród kołyszących się lasów wodorostów.',
    flavorEn: 'Its giant luminous eyes gleam between swaying kelp towers.',
    art: { type: 'boss', bossStyle: 'giant_squid' },
  },
  {
    id: 'boss_sea_lion_king',
    number: 25,
    category: 'boss',
    rarity: 'epic',
    element: 'water',
    namePl: 'Król Lwów Morskich',
    nameEn: 'Sea Lion King',
    titlePl: 'Ryczący Suweren Skał',
    titleEn: 'Roaring Sovereign of the Rocks',
    hp: 320,
    power: 116,
    attacks: [
      {
        namePl: 'Ryk Zatoki',
        nameEn: 'Bay Roar',
        energy: 2,
        damage: 105,
        effectPl: 'Fala dźwiękowa spowalniająca ataki obrońców.',
        effectEn: 'Sonic roar slowing defender fire rate.',
      },
      {
        namePl: 'Królewski Plusk',
        nameEn: 'Royal Belly Slam',
        energy: 3,
        damage: 200,
        effectPl: 'Tworzy potężną falę pływającą przez całą arenę.',
        effectEn: 'Sends a colossal tidal wave crashing across the arena.',
      },
    ],
    flavorPl: 'Zasiada na złotej skale i nie wpuszcza nikogo bez królewskiego pozwolenia.',
    flavorEn: 'Rules the sunlit cove rocks with a booming voice and iron flippers.',
    art: { type: 'boss', bossStyle: 'sea_lion_king' },
  },
  {
    id: 'boss_camo_octopus',
    number: 26,
    category: 'boss',
    rarity: 'legendary',
    element: 'abyss',
    namePl: 'Mistrz Kamuflażu Hank',
    nameEn: 'Master Camo Hank',
    titlePl: 'Widmo Siedmiu Ramion',
    titleEn: 'Phantom of Seven Arms',
    hp: 380,
    power: 138,
    attacks: [
      {
        namePl: 'Zniknięcie w Rafie',
        nameEn: 'Reef Vanish',
        energy: 2,
        damage: 130,
        effectPl: 'Staje się niemal niewidoczny i kontratakuje z flanki.',
        effectEn: 'Turns nearly invisible and strikes from the flank.',
      },
      {
        namePl: 'Finałowy Sztorm Hanka',
        nameEn: 'Hank’s Final Maelstrom',
        energy: 4,
        damage: 255,
        effectPl: 'Ostateczna kombinacja atramentu, kamuflażu i uderzeń.',
        effectEn: 'Ultimate combo of ink, stealth, and crushing blows.',
      },
    ],
    flavorPl: 'Siedem ramion, sto przebrania i ani jednego błędu w taktyce.',
    flavorEn: 'Seven arms, a hundred disguises, and not a single tactical flaw.',
    art: { type: 'boss', bossStyle: 'camo_octopus' },
  },
  {
    id: 'boss_dolphin_captain',
    number: 36,
    category: 'boss',
    rarity: 'epic',
    element: 'electric',
    namePl: 'Kapitan Flipper-Szaleniec',
    nameEn: 'Captain Flipper-Mad',
    titlePl: 'Boss 2-1 · Awangarda Delfinów',
    titleEn: 'Boss 2-1 · Dolphin Vanguard',
    hp: 410,
    power: 142,
    attacks: [
      {
        namePl: 'Sztandar Zaborców',
        nameEn: 'Conqueror Banner',
        energy: 2,
        damage: 145,
        effectPl: 'Wzywa eskadrę Szalonych Delfinów na 10. fali.',
        effectEn: 'Calls in a full Crazy Dolphin squadron on Wave 10.',
      },
      {
        namePl: 'Fala Buntu',
        nameEn: 'Mutiny Surge',
        energy: 3,
        damage: 245,
        effectPl: 'Potrójna salwa sonarowa wstrząsająca całą rafą.',
        effectEn: 'Triple sonic barrage shaking the entire reef.',
      },
    ],
    flavorPl: 'Dowódca pierwszego szturmu Rozdziału 2 — marzy o koronie całej rafy.',
    flavorEn: 'Commander of the Chapter 2 vanguard — determined to claim the reef.',
    art: { type: 'boss', bossStyle: 'dolphin_warlord' },
  },
  {
    id: 'boss_dolphin_admiral',
    number: 37,
    category: 'boss',
    rarity: 'legendary',
    element: 'electric',
    namePl: 'Admirał Echo-Burza',
    nameEn: 'Admiral Echo-Storm',
    titlePl: 'Boss 2-2 · Władca Sonaru',
    titleEn: 'Boss 2-2 · Sovereign of Sonar',
    hp: 460,
    power: 152,
    attacks: [
      {
        namePl: 'Kaskada Echa',
        nameEn: 'Echo Cascade',
        energy: 2,
        damage: 160,
        effectPl: 'Odbija fale dźwiękowe między koralowymi skałami.',
        effectEn: 'Ricochets sonic rings off the coral canyon walls.',
      },
      {
        namePl: 'Cyklon Delfinów',
        nameEn: 'Dolphin Cyclone',
        energy: 4,
        damage: 275,
        effectPl: 'Rozpętuje naddźwiękowy wir niszczący obronę rafy.',
        effectEn: 'Unleashes a supersonic vortex tearing through reef defenses.',
      },
    ],
    flavorPl: 'Jego gwizd bojowy potrafi zagłuszyć nawet grzmoty podwodnego wulkanu.',
    flavorEn: 'Its battle whistle drowns out even the roar of volcanic vents.',
    art: { type: 'boss', bossStyle: 'dolphin_warlord' },
  },
  {
    id: 'boss_dolphin_titan',
    number: 38,
    category: 'boss',
    rarity: 'legendary',
    element: 'abyss',
    namePl: 'Cesarski Delfin-Tytan',
    nameEn: 'Imperial Dolphin-Titan',
    titlePl: 'Boss 2-3 · Imperator Inwazji',
    titleEn: 'Boss 2-3 · Invasion Emperor',
    hp: 520,
    power: 165,
    attacks: [
      {
        namePl: 'Korona Naddźwięku',
        nameEn: 'Supersonic Crown',
        energy: 3,
        damage: 190,
        effectPl: 'Wystrzeliwuje wachlarz 5 kul plazmowo-sonarowych.',
        effectEn: 'Launches a 5-bolt fan of plasma-sonic orbs.',
      },
      {
        namePl: 'Totalna Aneksja Rafy',
        nameEn: 'Total Reef Annexation',
        energy: 4,
        damage: 310,
        effectPl: 'Najpotężniejszy atak Rozdziału 2 — prawdziwa próba Mistrzów!',
        effectEn: 'Mightiest strike of Chapter 2 — a true test of Reef Champions!',
      },
    ],
    flavorPl: 'Uzbrojony w cesarski pancerz szturmuje Bastion, by na zawsze przejąć rafę.',
    flavorEn: 'Clad in imperial armor, leading the ultimate assault to conquer the reef.',
    art: { type: 'boss', bossStyle: 'dolphin_warlord' },
  },

  // ================= HOLIDAY EVENT CARDS (6 — 30% Drop in Winter Event) =================
  {
    id: 'holiday_santa_shark',
    number: 27,
    category: 'holiday',
    rarity: 'holiday',
    element: 'frost',
    namePl: 'Mikołajowy Rekin Szronu',
    nameEn: 'Frost Santa Shark',
    titlePl: '❄️ Karta Świąteczna · Event',
    titleEn: '❄️ Holiday Card · Event',
    hp: 340,
    power: 134,
    attacks: [
      {
        namePl: 'Śnieżne Szczęki',
        nameEn: 'Snowfall Jaws',
        energy: 2,
        damage: 130,
        effectPl: 'Zamraża wroga pod warstwą krystalicznego szronu.',
        effectEn: 'Freezes targets under crystalline frost.',
      },
      {
        namePl: 'Lawina Prezentów',
        nameEn: 'Gift Avalanche',
        energy: 3,
        damage: 220,
        effectPl: 'Obsypuje całą arenę wybuchającymi świątecznymi paczkami.',
        effectEn: 'Showers the arena with bursting holiday presents.',
      },
    ],
    flavorPl: 'W grudniową noc patroluje zamarzniętą lagunę z workiem lodowych prezentów.',
    flavorEn: 'Patrols the frozen lagoon on December nights with a sack of icy gifts.',
    art: {
      type: 'image',
      src: '/src/assets/images/card_frost_santa_shark_1796374626410.jpg',
    },
  },
  {
    id: 'holiday_ice_leviathan',
    number: 28,
    category: 'holiday',
    rarity: 'holiday',
    element: 'frost',
    namePl: 'Lodowy Lewiatan Zorzy',
    nameEn: 'Aurora Ice Leviathan',
    titlePl: '❄️ Karta Świąteczna · Event',
    titleEn: '❄️ Holiday Card · Event',
    hp: 390,
    power: 145,
    attacks: [
      {
        namePl: 'Oddech Zorzy',
        nameEn: 'Aurora Breath',
        energy: 2,
        damage: 145,
        effectPl: 'Tęczowy promień mrozu spowalnia wszystkie jednostki.',
        effectEn: 'Prismatic frost beam chilling all enemies.',
      },
      {
        namePl: 'Krystaliczna Zamieć',
        nameEn: 'Crystal Blizzard',
        energy: 4,
        damage: 265,
        effectPl: 'Zamyka całe morze w migoczącym lodzie polarnej nocy.',
        effectEn: 'Seals the sea in shimmering polar starlight ice.',
      },
    ],
    flavorPl: 'Budzi się tylko podczas Eventu Lodowa Jazda, gdy niebo płonie zorzą.',
    flavorEn: 'Awakens only during the Ice Ride Event when auroras ignite the sky.',
    art: {
      type: 'image',
      src: '/src/assets/images/card_ice_leviathan_1796374627332.jpg',
    },
  },
  {
    id: 'holiday_santa_guardian',
    number: 29,
    category: 'holiday',
    rarity: 'holiday',
    element: 'frost',
    namePl: 'Strażnik Święty Mikołaj',
    nameEn: 'Santa Coral Guardian',
    titlePl: '❄️ Karta Świąteczna · Event',
    titleEn: '❄️ Holiday Card · Event',
    hp: 290,
    power: 124,
    attacks: [
      {
        namePl: 'Bąbelki z Piernika',
        nameEn: 'Gingerbread Bubbles',
        energy: 1,
        damage: 90,
        effectPl: 'Leczy drużynę o 25 HP świąteczną radością.',
        effectEn: 'Heals the squad for 25 HP with holiday cheer.',
      },
      {
        namePl: 'Świąteczny Dzwon',
        nameEn: 'Jingle Bell Burst',
        energy: 3,
        damage: 195,
        effectPl: 'Złota fala dźwiękowa rozprasza mroźne fale.',
        effectEn: 'Golden chime shockwave clearing icy swarms.',
      },
    ],
    flavorPl: 'Nawet w trakcie śnieżycy pamięta o prezentach dla każdej rybki w bazie.',
    flavorEn: 'Even amidst a blizzard, never forgets gifts for every fish in base.',
    art: {
      type: 'fish',
      appearance: {
        species: 'guardian',
        bodyColor: 'coral',
        pattern: 'stripes',
        outfit: 'santa_suit',
        hat: 'santa_hat',
      },
    },
  },
  {
    id: 'holiday_elf_dolphin',
    number: 30,
    category: 'holiday',
    rarity: 'holiday',
    element: 'frost',
    namePl: 'Świąteczny Delfin Elf',
    nameEn: 'Holiday Elf Dolphin',
    titlePl: '❄️ Karta Świąteczna · Event',
    titleEn: '❄️ Holiday Card · Event',
    hp: 310,
    power: 130,
    attacks: [
      {
        namePl: 'Sanie Renifera',
        nameEn: 'Reindeer Glide',
        energy: 1,
        damage: 100,
        effectPl: 'Ślizga się po tafli lodu z podwójną prędkością.',
        effectEn: 'Glides across the ice rink at double speed.',
      },
      {
        namePl: 'Gwiazdka Betlejemska',
        nameEn: 'North Star Dash',
        energy: 3,
        damage: 215,
        effectPl: 'Zostawia za sobą świetlisty szlak płatków śniegu.',
        effectEn: 'Leaves a dazzling trail of glowing snowflakes.',
      },
    ],
    flavorPl: 'Najweselszy pomocnik w warsztacie podwodnego Mikołaja.',
    flavorEn: 'The jolliest turbo helper in Santa’s underwater workshop.',
    art: {
      type: 'fish',
      appearance: {
        species: 'dolphin',
        bodyColor: 'aqua',
        pattern: 'gradient',
        outfit: 'elf_tunic',
        hat: 'reindeer_antlers',
      },
    },
  },
  {
    id: 'holiday_snowman_carp',
    number: 31,
    category: 'holiday',
    rarity: 'holiday',
    element: 'frost',
    namePl: 'Zimowy Karp Bałwanek',
    nameEn: 'Winter Snowman Carp',
    titlePl: '❄️ Karta Świąteczna · Event',
    titleEn: '❄️ Holiday Card · Event',
    hp: 270,
    power: 118,
    attacks: [
      {
        namePl: 'Śnieżkowa Salwa',
        nameEn: 'Snowball Salvo',
        energy: 1,
        damage: 85,
        effectPl: 'Rzuca serię śnieżek spowalniających bossa.',
        effectEn: 'Hurls snowballs that chill and slow the boss.',
      },
      {
        namePl: 'Ciepły Szalik Rafy',
        nameEn: 'Cozy Reef Scarf',
        energy: 2,
        damage: 165,
        effectPl: 'Chroni twierdzę barierą mroźnego kryształu.',
        effectEn: 'Shields the fortress with a shimmering frost barrier.',
      },
    ],
    flavorPl: 'Zawsze w ciepłym szaliku i cylindrze — uwielbia jazdę figurową po lodzie.',
    flavorEn: 'Always wearing a warm scarf and top hat — loves figure skating on ice.',
    art: {
      type: 'fish',
      appearance: {
        species: 'carp',
        bodyColor: 'prism',
        pattern: 'scales',
        outfit: 'winter_scarf',
        hat: 'snowman_tophat',
      },
    },
  },
  {
    id: 'holiday_winter_citadel',
    number: 32,
    category: 'holiday',
    rarity: 'holiday',
    element: 'frost',
    namePl: 'Duch Świątecznej Twierdzy',
    nameEn: 'Winter Citadel Spirit',
    titlePl: '❄️ Karta Świąteczna · Event',
    titleEn: '❄️ Holiday Card · Event',
    hp: 360,
    power: 140,
    attacks: [
      {
        namePl: 'Blask Choinki',
        nameEn: 'Starlight Tree Glow',
        energy: 2,
        damage: 125,
        effectPl: 'Wzmacnia wszystkie karty w albumie o +20% mocy.',
        effectEn: 'Inspires all allies with +20% luminous power.',
      },
      {
        namePl: 'Cud Wigilijnej Nocy',
        nameEn: 'Winter Eve Miracle',
        energy: 4,
        damage: 240,
        effectPl: 'Rozświetla całą lagunę fajerwerkami i przywraca 60 HP.',
        effectEn: 'Illuminates the lagoon with fireworks and restores 60 HP.',
      },
    ],
    flavorPl: 'Magiczna aura strzegąca Zimowej Twierdzy Świętego Mikołaja.',
    flavorEn: 'The enchanted aurora watching over Santa’s underwater Winter Citadel.',
    art: {
      type: 'image',
      src: '/src/assets/images/world_base_skin_winter_1796225922476.jpg',
    },
  },
];

export const COLLECTIBLE_CARDS_TOTAL = COLLECTIBLE_CARDS.length;

export const CARD_BY_ID: Record<string, CollectibleCardDef> = Object.fromEntries(
  COLLECTIBLE_CARDS.map((c) => [c.id, c])
);

export const STANDARD_CARD_POOL = COLLECTIBLE_CARDS.filter(
  (c) => c.category !== 'holiday'
);

export const HOLIDAY_CARD_POOL = COLLECTIBLE_CARDS.filter(
  (c) => c.category === 'holiday'
);

export const BOSS_CARD_DROP_CHANCE_STANDARD = 0.5;
export const BOSS_CARD_DROP_CHANCE_HOLIDAY = 0.3;

export function createInitialCardCollection(): CardCollectionState {
  return {
    owned: {},
    firstObtainedAt: {},
    unseenIds: [],
  };
}

function saveCardCollection(state: CardCollectionState): void {
  try {
    window.localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCardCollection(): CardCollectionState {
  try {
    const raw = window.localStorage.getItem(CARDS_STORAGE_KEY);
    if (!raw) return createInitialCardCollection();
    const parsed = JSON.parse(raw) as Partial<CardCollectionState>;
    const owned: Record<string, number> = {};
    if (parsed.owned && typeof parsed.owned === 'object') {
      for (const [id, count] of Object.entries(parsed.owned)) {
        if (CARD_BY_ID[id] && typeof count === 'number' && count > 0) {
          owned[id] = Math.min(999, Math.floor(count));
        }
      }
    }
    const firstObtainedAt: Record<string, number> = {};
    if (parsed.firstObtainedAt && typeof parsed.firstObtainedAt === 'object') {
      for (const [id, ts] of Object.entries(parsed.firstObtainedAt)) {
        if (owned[id] && typeof ts === 'number' && Number.isFinite(ts)) {
          firstObtainedAt[id] = ts;
        }
      }
    }
    const unseenIds = Array.isArray(parsed.unseenIds)
      ? parsed.unseenIds.filter((id) => typeof id === 'string' && Boolean(owned[id]))
      : [];
    return { owned, firstObtainedAt, unseenIds };
  } catch {
    return createInitialCardCollection();
  }
}

export function countUniqueOwnedCards(state: CardCollectionState): number {
  return Object.keys(state.owned).filter((id) => (state.owned[id] ?? 0) > 0).length;
}

export function markAllCardsSeen(state: CardCollectionState): CardCollectionState {
  if (state.unseenIds.length === 0) return state;
  const next: CardCollectionState = {
    ...state,
    unseenIds: [],
  };
  saveCardCollection(next);
  return next;
}

function grantCardToCollection(
  state: CardCollectionState,
  card: CollectibleCardDef
): { state: CardCollectionState; isNew: boolean; copyCount: number } {
  const prevCount = state.owned[card.id] ?? 0;
  const isNew = prevCount === 0;
  const nextCount = Math.min(999, prevCount + 1);
  const next: CardCollectionState = {
    owned: {
      ...state.owned,
      [card.id]: nextCount,
    },
    firstObtainedAt: isNew
      ? { ...state.firstObtainedAt, [card.id]: Date.now() }
      : state.firstObtainedAt,
    unseenIds: state.unseenIds.includes(card.id)
      ? state.unseenIds
      : [...state.unseenIds, card.id],
  };
  saveCardCollection(next);
  return { state: next, isNew, copyCount: nextCount };
}

function pickCardFromPool(
  state: CardCollectionState,
  pool: CollectibleCardDef[]
): CollectibleCardDef {
  const unowned = pool.filter((c) => (state.owned[c.id] ?? 0) === 0);
  // Collector-friendly weighting: 68% chance to favor an unowned card when available
  if (unowned.length > 0 && Math.random() < 0.68) {
    return unowned[Math.floor(Math.random() * unowned.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Rolls for a collectible card drop upon defeating a Boss:
 * - Endless Waves / Free Roam: 50% chance from standard hero/ally/enemy/boss pool.
 * - Winter Event (Lodowa Jazda): 30% chance from exclusive Holiday cards pool.
 */
export function rollBossCardDrop(
  state: CardCollectionState,
  mode: CardDropMode
): CardDropRollResult {
  const chance =
    mode === 'winter_event'
      ? BOSS_CARD_DROP_CHANCE_HOLIDAY
      : BOSS_CARD_DROP_CHANCE_STANDARD;

  if (Math.random() >= chance) {
    return { dropped: false, state };
  }

  const pool = mode === 'winter_event' ? HOLIDAY_CARD_POOL : STANDARD_CARD_POOL;
  const card = pickCardFromPool(state, pool);
  const res = grantCardToCollection(state, card);
  return {
    dropped: true,
    card,
    isNew: res.isNew,
    copyCount: res.copyCount,
    state: res.state,
  };
}

/** Test tool helper: grants a random card from either standard or holiday pool */
export function grantRandomCardForTesting(
  state: CardCollectionState,
  poolType: 'standard' | 'holiday'
): { state: CardCollectionState; card: CollectibleCardDef; isNew: boolean } {
  const pool = poolType === 'holiday' ? HOLIDAY_CARD_POOL : STANDARD_CARD_POOL;
  const card = pickCardFromPool(state, pool);
  const res = grantCardToCollection(state, card);
  return { state: res.state, card, isNew: res.isNew };
}

/** Test tool helper: unlocks every card in the album */
export function unlockAllCardsForTesting(
  state: CardCollectionState
): CardCollectionState {
  const now = Date.now();
  const owned: Record<string, number> = { ...state.owned };
  const firstObtainedAt: Record<string, number> = { ...state.firstObtainedAt };
  for (const c of COLLECTIBLE_CARDS) {
    if (!owned[c.id]) {
      owned[c.id] = 1;
      firstObtainedAt[c.id] = now;
    }
  }
  const next: CardCollectionState = {
    owned,
    firstObtainedAt,
    unseenIds: [],
  };
  saveCardCollection(next);
  return next;
}

export function grantDailyBonusCard(
  state: CardCollectionState,
  minRarity: 'rare' | 'epic' = 'rare'
): { state: CardCollectionState; card: CollectibleCardDef; isNew: boolean } {
  const allowed: CardRarity[] =
    minRarity === 'epic' ? ['epic', 'legendary'] : ['rare', 'epic', 'legendary'];
  const pool = STANDARD_CARD_POOL.filter((c) => allowed.includes(c.rarity));
  const card = pickCardFromPool(
    state,
    pool.length > 0 ? pool : STANDARD_CARD_POOL
  );
  const res = grantCardToCollection(state, card);
  return { state: res.state, card, isNew: res.isNew };
}

export function getHeroCardSpeciesList(): FishSpeciesId[] {
  return ['guardian', 'carp', 'catfish', 'dolphin', 'sponge_hero'];
}
