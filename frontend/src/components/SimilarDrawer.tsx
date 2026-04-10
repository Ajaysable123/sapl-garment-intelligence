import { useState } from 'react';
import type { GarmentDict, SimilarItem } from '../api/client';
import { imageUrl } from '../api/client';

interface Props {
  readonly garment: GarmentDict;
  readonly data: { similar: SimilarItem[]; possible_duplicates: SimilarItem[] } | null;
  readonly loading: boolean;
  readonly onClose: () => void;
}

function SimilarCard({ item, isDuplicate }: { readonly item: SimilarItem; readonly isDuplicate: boolean }) {
  const pct = Math.round(item.similarity_score * 100);

  return (
    <div
      className="flex items-center gap-3 p-3 rounded-xl transition-all group cursor-pointer"
      style={{
        background: isDuplicate
          ? 'rgba(245,228,176,0.35)'
          : 'rgba(255,255,255,0.60)',
        border: isDuplicate
          ? '1px solid rgba(140,107,0,0.18)'
          : '1px solid rgba(0,0,0,0.06)',
      }}
    >
      <div className={`flex-shrink-0 overflow-hidden rounded-lg bg-surface-container-high ${isDuplicate ? 'w-16 h-16' : 'w-12 h-12'}`}>
        {item.image_path ? (
          <img
            src={imageUrl(item.image_path)}
            alt={item.style_number}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-outline-variant text-lg">checkroom</span>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className={`text-xs font-semibold truncate ${isDuplicate ? 'text-tertiary' : 'text-on-surface'}`}>
          {item.style_number}
        </p>

        {isDuplicate && item.top_tags && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {Object.entries(item.top_tags ?? {}).slice(0, 3).map(([k, v]) => (
              <span key={k} className="px-1.5 py-0.5 text-[8px] rounded-full uppercase tracking-wider text-on-surface-variant"
                style={{ background: 'rgba(0,0,0,0.06)' }}>
                {String(v).replaceAll('_', ' ')}
              </span>
            ))}
          </div>
        )}

        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1 rounded-full overflow-hidden" style={{ height: isDuplicate ? 3 : 2, background: 'rgba(0,0,0,0.1)' }}>
            <div
              className={`${isDuplicate ? 'bg-tertiary' : 'bg-primary'} h-full rounded-full`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[9px] text-on-surface-variant tabular-nums">{pct}%</span>
        </div>
      </div>
    </div>
  );
}

// ── Compare overlay ────────────────────────────────────────────────────────────

interface CompareCardProps {
  readonly label: string;
  readonly labelColor: string;
  readonly item: { style_number: string; image_path?: string | null; similarity_score?: number; top_tags?: Record<string, string> | null };
}

function CompareCard({ label, labelColor, item }: CompareCardProps) {
  const pct = item.similarity_score != null ? Math.round(item.similarity_score * 100) : null;
  const tags = Object.entries(item.top_tags ?? {}).slice(0, 4);

  return (
    <div className="flex flex-col bg-surface-container-lowest rounded-lg border border-outline-variant/40 overflow-hidden shadow-sm">
      <div className="aspect-[3/4] bg-surface-container relative overflow-hidden">
        {item.image_path ? (
          <img src={imageUrl(item.image_path)} alt={item.style_number} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-outline-variant text-4xl">checkroom</span>
          </div>
        )}
        {pct != null && (
          <div className="absolute bottom-2 right-2 bg-primary text-on-primary px-2 py-0.5 rounded-full">
            <span className="text-[9px] font-bold tabular-nums">{pct}%</span>
          </div>
        )}
      </div>
      <div className="p-3 space-y-1.5">
        <p className={`text-[8px] font-bold uppercase tracking-widest ${labelColor}`}>{label}</p>
        <p className="text-xs font-semibold text-on-surface truncate">{item.style_number}</p>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map(([k, v]) => (
              <span key={k} className="bg-surface-container px-1.5 py-0.5 text-[7px] rounded-full uppercase tracking-wider text-on-surface-variant">
                {String(v).replaceAll('_', ' ')}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface CompareOverlayProps {
  readonly garment: GarmentDict;
  readonly data: { similar: SimilarItem[]; possible_duplicates: SimilarItem[] };
  readonly onClose: () => void;
}

function CompareOverlay({ garment, data, onClose }: CompareOverlayProps) {
  const allItems = [...data.possible_duplicates, ...data.similar.slice(0, 5)];
  const total = allItems.length + 1;

  return (
    <div className="fixed inset-0 z-[80] bg-background/95 backdrop-blur flex flex-col">
      <div className="flex items-center justify-between px-8 py-4 border-b border-outline-variant/40 bg-surface-container-lowest flex-shrink-0">
        <div>
          <h2 className="text-xl font-bold text-on-surface tracking-tight">Side-by-side comparison</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            {total} piece{total !== 1 ? 's' : ''} — source + {allItems.length} matches
          </p>
        </div>
        <button onClick={onClose} className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors">
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${Math.min(total, 6)}, minmax(160px, 1fr))` }}
        >
          <CompareCard label="Source" labelColor="text-primary" item={{ style_number: garment.style_number, image_path: garment.image_path, top_tags: garment.top_tags }} />
          {data.possible_duplicates.map((item) => (
            <CompareCard key={item.garment_id} label="Possible duplicate" labelColor="text-tertiary" item={item} />
          ))}
          {data.similar.slice(0, 5).map((item) => (
            <CompareCard key={item.garment_id} label="Similar" labelColor="text-on-surface-variant" item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main drawer ────────────────────────────────────────────────────────────────

export default function SimilarDrawer({ garment, data, loading, onClose }: Props) {
  const [compareOpen, setCompareOpen] = useState(false);
  const canCompare = !loading && data != null && (data.similar.length + data.possible_duplicates.length) > 0;

  return (
    <>
      {!compareOpen && (
        <div
          className="fixed inset-0 bg-on-surface/40 z-50"
          onClick={onClose}
          role="button"
          tabIndex={0}
          aria-label="Close drawer"
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
        />
      )}

      <aside
        className="fixed right-0 top-0 bottom-0 w-full max-w-[360px] z-[60] flex flex-col"
        style={{
          background: 'rgba(248,246,242,0.88)',
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
          borderLeft: '1px solid rgba(0,0,0,0.07)',
          boxShadow: '-4px 0 32px rgba(0,0,0,0.10), -1px 0 0 rgba(255,255,255,0.5)',
        }}
      >
        {/* Header */}
        <div
          className="px-6 py-4 flex items-center justify-between flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: 'rgba(255,255,255,0.55)' }}
        >
          <h2 className="font-display font-medium text-xl text-on-surface" style={{ letterSpacing: '-0.02em' }}>Pieces like this</h2>
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded-full text-on-surface-variant/60 hover:text-on-surface transition-colors">
              <span className="material-symbols-outlined text-[18px]">notifications</span>
            </button>
            <button onClick={onClose} className="p-1.5 rounded-full text-on-surface-variant/60 hover:text-on-surface transition-colors">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ scrollbarWidth: 'none' }}>
          {/* Source item */}
          <div
            className="flex items-center gap-4 p-3 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(0,0,0,0.06)' }}
          >
            <div className="w-14 h-14 flex-shrink-0 overflow-hidden rounded-lg bg-surface-container-high border border-outline-variant/30">
              {garment.image_path ? (
                <img src={imageUrl(garment.image_path)} alt={garment.style_number} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-outline-variant">checkroom</span>
                </div>
              )}
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-widest text-on-surface-variant mb-1">Source Item</p>
              <p className="text-sm font-semibold text-primary">{garment.style_number}</p>
              <p className="text-xs text-on-surface-variant">
                {garment.top_tags?.garment_type?.replaceAll('_', ' ') || garment.series_code}
              </p>
            </div>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-12 gap-3">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-on-surface-variant">Finding similar pieces…</span>
            </div>
          )}

          {!loading && data && (
            <>
              {data.possible_duplicates.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[9px] font-bold uppercase tracking-widest text-tertiary">Possible Duplicates</h3>
                    <span className="text-[9px] font-bold text-tertiary/70">
                      {Math.round(data.possible_duplicates[0]?.similarity_score * 100)}% similarity
                    </span>
                  </div>
                  <div className="space-y-2">
                    {data.possible_duplicates.map((item) => <SimilarCard key={item.garment_id} item={item} isDuplicate />)}
                  </div>
                </section>
              )}

              {data.similar.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant">Similar Pieces</h3>
                  <div className="space-y-2">
                    {data.similar.slice(0, 5).map((item) => <SimilarCard key={item.garment_id} item={item} isDuplicate={false} />)}
                  </div>
                </section>
              )}

              {data.similar.length === 0 && data.possible_duplicates.length === 0 && (
                <p className="text-center text-sm text-on-surface-variant py-12">No similar pieces found yet.</p>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 flex-shrink-0" style={{ borderTop: '1px solid rgba(0,0,0,0.06)', background: 'rgba(255,255,255,0.45)' }}>
          <button
            onClick={() => canCompare && setCompareOpen(true)}
            disabled={!canCompare}
            className="w-full h-11 bg-primary text-on-primary rounded-full font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {canCompare
              ? `Compare All ${(data?.similar.length ?? 0) + (data?.possible_duplicates.length ?? 0) + 1} Items`
              : 'Compare All Items'}
          </button>
        </div>
      </aside>

      {compareOpen && data && (
        <CompareOverlay garment={garment} data={data} onClose={() => setCompareOpen(false)} />
      )}
    </>
  );
}
