import { useState } from 'react';
import type { GarmentDict, SimilarItem } from '../api/client';
import { imageUrl, getSimilar } from '../api/client';
import SimilarDrawer from './SimilarDrawer';

interface Props {
  garment: GarmentDict;
}

function getTopTagBadges(tags: Record<string, string>): Array<{ label: string }> {
  const preferred = ['garment_type', 'color_family', 'design_dna', 'print_pattern', 'embellishment'];
  const result: Array<{ label: string }> = [];
  for (const key of preferred) {
    if (tags[key]) result.push({ label: tags[key] });
    if (result.length >= 3) break;
  }
  for (const v of Object.values(tags)) {
    if (result.length >= 3) break;
    if (!result.find((t) => t.label === v)) result.push({ label: v });
  }
  return result;
}

export default function GarmentCard({ garment }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [similar, setSimilar] = useState<{ similar: SimilarItem[]; possible_duplicates: SimilarItem[] } | null>(null);
  const [loadingSimilar, setLoadingSimilar] = useState(false);

  const imgUrl = imageUrl(garment.image_path);
  const topTags = getTopTagBadges(garment.top_tags || {});
  const hasReview = garment.review_status === 'pending_human_review';

  async function handleFindSimilar(e: React.MouseEvent) {
    e.stopPropagation();
    setDrawerOpen(true);
    if (!similar) {
      setLoadingSimilar(true);
      try {
        const data = await getSimilar(garment.id);
        setSimilar(data);
      } catch {
        setSimilar({ similar: [], possible_duplicates: [] });
      } finally {
        setLoadingSimilar(false);
      }
    }
  }

  return (
    <>
      <div
        className="group relative bg-surface-container-lowest rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.05)' }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06), 0 12px 32px rgba(0,0,0,0.09)'; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.05)'; }}
      >
        {/* Image */}
        <div className="aspect-[3/4] overflow-hidden bg-surface-container relative">
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={garment.style_number}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-104"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-surface-container-high">
              <span className="material-symbols-outlined text-5xl text-outline-variant/60">checkroom</span>
              <span className="text-[9px] font-mono tracking-widest text-outline mt-2 uppercase">{garment.series_code}</span>
            </div>
          )}

          {/* Review badge */}
          {hasReview && (
            <div className="absolute top-3 right-3">
              <span className="w-2 h-2 bg-primary rounded-full block" style={{ boxShadow: '0 0 0 3px rgba(0,90,180,0.2)' }} />
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)' }}>
            <div className="flex flex-wrap gap-1 mb-3 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              {topTags.map((tag) => (
                <span
                  key={tag.label}
                  className="px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider rounded-full text-white/90"
                  style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}
                >
                  {tag.label.replaceAll('_', ' ')}
                </span>
              ))}
            </div>
            <button
              onClick={handleFindSimilar}
              className="w-full py-2.5 bg-white/95 text-on-surface rounded-full text-[10px] font-semibold uppercase tracking-wider hover:bg-white transition-all duration-200 active:scale-95 translate-y-2 group-hover:translate-y-0"
              style={{ transition: 'all 0.25s ease' }}
            >
              Find Similar
            </button>
          </div>
        </div>

        {/* Card footer */}
        <div className="px-4 py-3 border-t border-outline-variant/30">
          <p className="text-[13px] font-medium text-on-surface truncate tracking-tight">{garment.style_number}</p>
          <p className="text-[11px] text-on-surface-variant font-light mt-0.5">{garment.season}</p>
        </div>
      </div>

      {drawerOpen && (
        <SimilarDrawer
          garment={garment}
          data={similar}
          loading={loadingSimilar}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </>
  );
}
