import { useMemo, useState } from 'react';
import {
  Crown,
  Droplets,
  Flame,
  Lock,
  Shield,
  Snowflake,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import {
  COLLECTIBLE_CARDS,
  COLLECTIBLE_CARDS_TOTAL,
  CardCategory,
  CardCollectionState,
  CardElement,
  CardRarity,
  CollectibleCardDef,
  countUniqueOwnedCards,
} from '../game/cards';
import { soundEngine } from '../game/sound';
import { Language } from '../game/types';
import { AllyPreviewCanvas } from './AllyPreviewCanvas';
import { CardArtCanvas } from './CardArtCanvas';
import { FishPreviewCanvas } from './FishPreviewCanvas';

interface CardAlbumModalProps {
  collection: CardCollectionState;
  language: Language;
  onClose: () => void;
}

type AlbumFilter = 'all' | 'hero' | 'ally' | 'foes' | 'holiday';

const RARITY_STYLES: Record<
  CardRarity,
  {
    frame: string;
    badgeBg: string;
    labelPl: string;
    labelEn: string;
    glow: string;
  }
> = {
  common: {
    frame: 'from-sky-300 via-cyan-200 to-slate-200',
    badgeBg: 'bg-sky-200 text-slate-950',
    labelPl: 'Zwykła',
    labelEn: 'Common',
    glow: 'shadow-[0_12px_28px_rgba(56,189,248,0.22)]',
  },
  rare: {
    frame: 'from-cyan-300 via-emerald-300 to-sky-400',
    badgeBg: 'bg-emerald-300 text-slate-950',
    labelPl: 'Rzadka',
    labelEn: 'Rare',
    glow: 'shadow-[0_12px_30px_rgba(52,211,153,0.3)]',
  },
  epic: {
    frame: 'from-fuchsia-400 via-purple-300 to-cyan-300',
    badgeBg: 'bg-fuchsia-300 text-slate-950',
    labelPl: 'Epicka',
    labelEn: 'Epic',
    glow: 'shadow-[0_14px_32px_rgba(217,70,239,0.35)]',
  },
  legendary: {
    frame: 'from-amber-300 via-yellow-200 to-orange-400',
    badgeBg: 'bg-amber-300 text-slate-950',
    labelPl: 'Legendarna',
    labelEn: 'Legendary',
    glow: 'shadow-[0_16px_38px_rgba(251,191,36,0.45)]',
  },
  holiday: {
    frame: 'from-sky-200 via-rose-300 to-amber-200',
    badgeBg: 'bg-rose-500 text-white',
    labelPl: '❄️ Świąteczna',
    labelEn: '❄️ Holiday',
    glow: 'shadow-[0_16px_38px_rgba(244,63,94,0.4)]',
  },
};

const ELEMENT_META: Record<
  CardElement,
  { color: string; bg: string; labelPl: string; labelEn: string }
> = {
  water: {
    color: 'text-sky-950',
    bg: 'bg-gradient-to-br from-sky-200 to-cyan-400',
    labelPl: 'Woda',
    labelEn: 'Water',
  },
  electric: {
    color: 'text-amber-950',
    bg: 'bg-gradient-to-br from-yellow-200 to-amber-400',
    labelPl: 'Prąd',
    labelEn: 'Volt',
  },
  coral: {
    color: 'text-rose-950',
    bg: 'bg-gradient-to-br from-orange-200 to-rose-400',
    labelPl: 'Rafa',
    labelEn: 'Reef',
  },
  abyss: {
    color: 'text-fuchsia-50',
    bg: 'bg-gradient-to-br from-purple-500 to-indigo-800',
    labelPl: 'Otchłań',
    labelEn: 'Abyss',
  },
  frost: {
    color: 'text-sky-950',
    bg: 'bg-gradient-to-br from-white via-sky-200 to-cyan-400',
    labelPl: 'Mróz',
    labelEn: 'Frost',
  },
};

function ElementIcon({
  element,
  className = 'h-3 w-3',
}: {
  element: CardElement;
  className?: string;
}) {
  switch (element) {
    case 'electric':
      return <Zap className={className} />;
    case 'coral':
      return <Flame className={className} />;
    case 'abyss':
      return <Swords className={className} />;
    case 'frost':
      return <Snowflake className={className} />;
    default:
      return <Droplets className={className} />;
  }
}

function CardArtworkStage({
  card,
  locked,
  large = false,
}: {
  card: CollectibleCardDef;
  locked: boolean;
  large?: boolean;
}) {
  if (card.art.type === 'image') {
    return (
      <img
        src={card.art.src}
        alt={card.namePl}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover ${
          locked ? 'grayscale brightness-30 blur-[1px]' : ''
        }`}
      />
    );
  }
  if (card.art.type === 'fish') {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${
          card.category === 'holiday'
            ? 'from-[#082f49] via-[#0284c7] to-[#e0f2fe]'
            : 'from-[#082f49] via-[#0369a1] to-[#22d3ee]'
        } ${locked ? 'grayscale brightness-35' : ''}`}
      >
        <div className={large ? 'scale-110' : 'scale-95'}>
          <FishPreviewCanvas
            appearance={card.art.appearance}
            size={large ? 'md' : 'sm'}
          />
        </div>
      </div>
    );
  }
  if (card.art.type === 'ally') {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-[#064e3b] via-[#0e7490] to-[#38bdf8] ${
          locked ? 'grayscale brightness-35' : ''
        }`}
      >
        <AllyPreviewCanvas
          kind={card.art.allyId}
          rank={card.art.rank}
          size={large ? 132 : 96}
          locked={locked}
          className="border-0 bg-transparent shadow-none"
        />
      </div>
    );
  }
  if (card.art.type === 'enemy') {
    return (
      <CardArtCanvas
        kind="enemy"
        enemyKind={card.art.enemyKind}
        locked={locked}
      />
    );
  }
  return (
    <CardArtCanvas
      kind="boss"
      bossStyle={card.art.bossStyle}
      locked={locked}
    />
  );
}

function CollectibleCardTile({
  card,
  copies,
  isPl,
  large = false,
  onClick,
}: {
  card: CollectibleCardDef;
  copies: number;
  isPl: boolean;
  large?: boolean;
  onClick?: () => void;
}) {
  const owned = copies > 0;
  const rarity = RARITY_STYLES[card.rarity];
  const elem = ELEMENT_META[card.element];
  const cardNum = `#${String(card.number).padStart(2, '0')}`;

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-[22px] p-[3px] transition-all duration-200 ${
        owned
          ? `bg-gradient-to-br ${rarity.frame} ${rarity.glow} ${
              onClick
                ? 'cursor-pointer hover:-translate-y-1 hover:scale-[1.015]'
                : ''
            }`
          : 'bg-gradient-to-br from-slate-700/80 via-slate-800/80 to-slate-900/90 opacity-85'
      }`}
    >
      {owned && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,transparent_22%,rgba(255,255,255,0.28)_44%,rgba(56,189,248,0.18)_52%,transparent_72%)] opacity-55 transition-opacity duration-300 group-hover:opacity-90"
        />
      )}

      <div
        className={`relative flex h-full flex-col rounded-[19px] bg-gradient-to-b from-[#071e34] via-[#051629] to-[#020d1a] text-white ${
          large ? 'p-3.5 sm:p-4' : 'p-2.5'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <div className="min-w-0">
            <p className="truncate font-display text-xs sm:text-[13px] font-extrabold tracking-tight text-white">
              {owned ? (isPl ? card.namePl : card.nameEn) : '???'}
            </p>
            <p className="truncate text-[9px] font-bold text-sky-300/85">
              {owned
                ? isPl
                  ? card.titlePl
                  : card.titleEn
                : isPl
                ? card.category === 'holiday'
                  ? '❄️ Karta Świąteczna · Nieodkryta'
                  : 'Karta Nieodkryta'
                : 'Undiscovered Card'}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="font-mono-tabular text-[11px] font-black text-amber-200">
              {owned ? `${card.hp}` : '---'}
              <span className="ml-0.5 text-[8px] text-amber-300/80">HP</span>
            </span>
            <span
              title={isPl ? elem.labelPl : elem.labelEn}
              className={`flex h-5 w-5 items-center justify-center rounded-full border border-white/50 shadow-xs ${elem.bg} ${elem.color}`}
            >
              <ElementIcon element={card.element} className="h-3 w-3" />
            </span>
          </div>
        </div>

        <div
          className={`relative mt-2 w-full overflow-hidden rounded-xl border-2 ${
            owned ? 'border-amber-200/60' : 'border-white/10'
          } ${large ? 'h-48 sm:h-56' : 'h-28 sm:h-32'}`}
        >
          <CardArtworkStage card={card} locked={!owned} large={large} />

          {!owned && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/55 backdrop-blur-[1px]">
              <Lock className="h-6 w-6 text-sky-200/75" />
              <span className="mt-1 font-mono-tabular text-[10px] font-black text-sky-200/80">
                {cardNum}/{COLLECTIBLE_CARDS_TOTAL}
              </span>
            </div>
          )}

          {owned && copies > 1 && (
            <span className="absolute top-1.5 right-1.5 rounded-lg border border-amber-200/80 bg-slate-950/80 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-amber-200">
              ×{copies}
            </span>
          )}
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-1 text-[9px] font-extrabold">
          <span className={`rounded-md px-1.5 py-0.5 ${rarity.badgeBg}`}>
            {isPl ? rarity.labelPl : rarity.labelEn}
          </span>
          <span className="font-mono-tabular text-sky-200/80">
            {cardNum}/{COLLECTIBLE_CARDS_TOTAL} · PWR {owned ? card.power : '??'}
          </span>
        </div>

        <div className={`mt-2 space-y-1.5 flex-1 ${large ? 'text-xs' : 'text-[10px]'}`}>
          {card.attacks.map((atk, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1"
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    {Array.from({ length: Math.min(3, atk.energy) }).map((_, i) => (
                      <span
                        key={i}
                        className={`inline-flex h-3 w-3 items-center justify-center rounded-full ${elem.bg} ${elem.color}`}
                      >
                        <ElementIcon element={card.element} className="h-2 w-2" />
                      </span>
                    ))}
                  </span>
                  <span className="truncate font-display font-extrabold text-white">
                    {owned ? (isPl ? atk.namePl : atk.nameEn) : '••••••'}
                  </span>
                </div>
                <span className="font-mono-tabular font-black text-amber-300 shrink-0">
                  {owned ? atk.damage : '??'}
                </span>
              </div>
              {large && owned && (
                <p className="mt-0.5 text-[11px] text-sky-200/85 leading-snug">
                  {isPl ? atk.effectPl : atk.effectEn}
                </p>
              )}
            </div>
          ))}
        </div>

        <p className="mt-2 border-t border-white/10 pt-1.5 text-[9px] italic text-sky-200/70 line-clamp-2">
          {owned
            ? isPl
              ? card.flavorPl
              : card.flavorEn
            : isPl
            ? card.category === 'holiday'
              ? 'Wypada z bossów na Evencie Lodowa Jazda (szansa 30%).'
              : 'Wypada z bossów w Nieskończonych Falach i Swobodnym Pływaniu (szansa 50%).'
            : card.category === 'holiday'
            ? 'Drops from Winter Event bosses (30% chance).'
            : 'Drops from Endless Waves & Free Roam bosses (50% chance).'}
        </p>
      </div>
    </div>
  );
}

export function CardAlbumModal({
  collection,
  language,
  onClose,
}: CardAlbumModalProps) {
  const isPl = language === 'pl';
  const [filter, setFilter] = useState<AlbumFilter>('all');
  const [inspectedCard, setInspectedCard] = useState<CollectibleCardDef | null>(null);

  const uniqueOwned = useMemo(() => countUniqueOwnedCards(collection), [collection]);
  const completionPct = Math.round((uniqueOwned / COLLECTIBLE_CARDS_TOTAL) * 100);

  const filteredCards = useMemo(() => {
    return COLLECTIBLE_CARDS.filter((c) => {
      if (filter === 'all') return true;
      if (filter === 'foes') return c.category === 'enemy' || c.category === 'boss';
      return c.category === (filter as CardCategory);
    });
  }, [filter]);

  const tabs: { id: AlbumFilter; label: string }[] = [
    {
      id: 'all',
      label: isPl
        ? `Wszystkie (${COLLECTIBLE_CARDS_TOTAL})`
        : `All (${COLLECTIBLE_CARDS_TOTAL})`,
    },
    { id: 'hero', label: isPl ? 'Bohaterowie (4)' : 'Heroes (4)' },
    { id: 'ally', label: isPl ? 'Pomocnicy (7)' : 'Helpers (7)' },
    { id: 'foes', label: isPl ? 'Wrogowie i Bossowie (15)' : 'Foes & Bosses (15)' },
    { id: 'holiday', label: isPl ? '❄️ Świąteczne (6)' : '❄️ Holiday (6)' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02101e]/78 p-2.5 sm:p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-album-heading"
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] border border-cyan-300/25 bg-gradient-to-b from-[#07243f]/97 via-[#04182b]/98 to-[#020f1c]/99 text-white shadow-[0_30px_80px_rgba(2,10,24,0.9)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 px-4 py-3.5 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/50 bg-gradient-to-br from-amber-300 via-orange-400 to-fuchsia-500 text-slate-950 shadow-md">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="card-album-heading"
                  className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-amber-100 truncate"
                >
                  {isPl ? 'Album Kart Rafy · Edycja 2026' : 'Reef Card Album · 2026 Edition'}
                </h2>
                <span className="rounded-lg border border-amber-300/45 bg-amber-400/20 px-2 py-0.5 font-mono-tabular text-xs font-black text-amber-200 whitespace-nowrap">
                  {uniqueOwned}/{COLLECTIBLE_CARDS_TOTAL} ({completionPct}%)
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-sky-200/80">
                {isPl
                  ? 'Bossowie (Nieskończone Fale i Swobodne Pływanie): 50% szans · Bossowie Eventu Zimowego: 30% szans na Kartę Świąteczną!'
                  : 'Endless Waves & Free-Roam Bosses: 50% drop · Winter Event Bosses: 30% Holiday Card drop!'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label={isPl ? 'Zamknij album' : 'Close album'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/8 text-sky-100 hover:bg-rose-500/30 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="border-b border-white/10 bg-[#031323]/80 px-4 py-2.5 sm:px-6 shrink-0 space-y-2.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setFilter(tab.id);
                  }}
                  className={`h-9 rounded-xl px-3 font-display text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? tab.id === 'holiday'
                        ? 'bg-gradient-to-r from-rose-500 to-sky-400 text-white shadow-sm'
                        : 'bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 text-slate-950 shadow-sm'
                      : 'border border-white/12 bg-white/[0.05] text-sky-200 hover:bg-white/12'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredCards.map((card) => {
              const copies = collection.owned[card.id] ?? 0;
              return (
                <CollectibleCardTile
                  key={card.id}
                  card={card}
                  copies={copies}
                  isPl={isPl}
                  onClick={() => {
                    if (copies <= 0) return;
                    soundEngine.playUiClick();
                    setInspectedCard(card);
                  }}
                />
              );
            })}
          </div>
        </div>

        {inspectedCard && (
          <div
            onClick={() => setInspectedCard(null)}
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#020c18]/84 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-comic-pop relative w-full max-w-sm"
            >
              <button
                type="button"
                onClick={() => setInspectedCard(null)}
                aria-label={isPl ? 'Zamknij podgląd' : 'Close preview'}
                className="absolute -top-3 -right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-slate-900 text-white shadow-lg hover:bg-rose-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <CollectibleCardTile
                card={inspectedCard}
                copies={collection.owned[inspectedCard.id] ?? 1}
                isPl={isPl}
                large
              />
              <div className="mt-2.5 flex items-center justify-center gap-3 text-xs font-bold text-sky-200">
                <span className="inline-flex items-center gap-1">
                  <Crown className="h-3.5 w-3.5 text-amber-300" />
                  {isPl
                    ? `Posiadane kopie: ×${collection.owned[inspectedCard.id] ?? 1}`
                    : `Copies owned: ×${collection.owned[inspectedCard.id] ?? 1}`}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5 text-cyan-300" />
                  PWR {inspectedCard.power}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
