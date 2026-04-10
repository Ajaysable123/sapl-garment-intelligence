import { useState, useMemo } from 'react';
import type { NLResult } from '../api/client';
import { nlSearch, imageUrl } from '../api/client';
import FeatureBanner from '../components/FeatureBanner';

const SUGGESTIONS = [
  'romantic feminine pieces',
  'gingham check blouses',
  'ruffles in dark tones',
  'heritage check plaid',
  'classic minimal tops',
];

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NLResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refineOpen, setRefineOpen] = useState(false);
  const [refineFilters, setRefineFilters] = useState<Record<string, string>>({});

  const filterOptions = useMemo(() => {
    const dna = new Set<string>(), type = new Set<string>(), color = new Set<string>();
    for (const r of results) {
      if (r.garment.top_tags?.design_dna) dna.add(r.garment.top_tags.design_dna);
      if (r.garment.top_tags?.garment_type) type.add(r.garment.top_tags.garment_type);
      if (r.garment.top_tags?.color_family) color.add(r.garment.top_tags.color_family);
    }
    return { dna: [...dna], type: [...type], color: [...color] };
  }, [results]);

  const filteredResults = useMemo(() => {
    if (Object.keys(refineFilters).length === 0) return results;
    return results.filter((r) => {
      const tags = r.garment.top_tags || {};
      return Object.entries(refineFilters).every(([k, v]) => tags[k] === v);
    });
  }, [results, refineFilters]);

  function toggleRefine(key: string, value: string) {
    setRefineFilters(prev => {
      const next = { ...prev };
      if (next[key] === value) delete next[key];
      else next[key] = value;
      return next;
    });
  }

  async function doSearch(q: string) {
    if (!q.trim()) return;
    setQuery(q);
    setLoading(true);
    setSearched(true);
    setRefineFilters({});
    try {
      const data = await nlSearch(q);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-on-background">
      <main className="pt-24 pb-20 px-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-editorial text-on-surface-variant/50 mb-3">Semantic Search</p>
          <h1 className="font-display font-medium text-5xl text-on-surface mb-3" style={{ letterSpacing: '-0.03em', lineHeight: 1.05 }}>
            The Digital Atelier
          </h1>
          <p className="text-on-surface-variant text-[13.5px] font-light">Search the collection by silhouette, texture, or story</p>
        </div>

        <FeatureBanner
          badge="Semantic Search"
          title="Natural Language Garment Search"
          description="Describe what you're looking for in plain English — 'romantic ruffled blouses in dark tones' or 'heritage check co-ords'. The AI converts your query into a vector and finds the closest garments by design DNA, not just keywords."
          stats={[
            { icon: 'search', label: 'Vector Search' },
            { icon: 'tune', label: 'Refine by DNA & Colour' },
            { icon: 'speed', label: 'Sub-second Results' },
          ]}
          icon="manage_search"
        />

        {/* Search bar */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="flex items-center bg-surface-container-lowest border border-outline-variant/60 rounded-full px-6 py-3.5 transition-all"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.06)' }}
            onFocus={() => {}} onBlur={() => {}}>
            <span className="material-symbols-outlined text-on-surface-variant mr-3">search</span>
            <input
              className="bg-transparent border-none outline-none text-base w-full text-on-surface placeholder-outline"
              placeholder="Search for silhouettes, textures, or stories..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && doSearch(query)}
            />
            <button
              onClick={() => doSearch(query)}
              className="ml-3 p-2 rounded-full bg-primary text-on-primary hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-lg">auto_awesome</span>
            </button>
          </div>

          {/* Suggestions */}
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50 self-center mr-1">Try:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => doSearch(s)}
                className="px-4 py-1.5 rounded-full bg-surface-container border border-outline-variant text-xs font-medium text-on-surface-variant hover:text-primary hover:border-primary/40 transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Results metadata */}
        {searched && !loading && (
          <div className="flex justify-between items-center mb-6 border-b border-outline-variant/40 pb-4">
            <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Results</span>
            <span className="text-sm font-semibold text-primary">
              {filteredResults.length}{filteredResults.length !== results.length ? ` of ${results.length}` : ''} matches
            </span>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-on-surface-variant">Scanning Visual DNA…</span>
          </div>
        ) : filteredResults.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filteredResults.map((r, idx) => {
              const pct = Math.round(r.similarity_score * 100);
              const imgUrl = imageUrl(r.garment.image_path);
              const tags = r.garment.top_tags || {};
              const tagLine = [tags.print_pattern, tags.color_family, tags.design_dna]
                .filter(Boolean).map((v) => v!.replaceAll('_', ' ')).join(' · ');

              return (
                <div
                  key={r.garment.id}
                  className="group cursor-pointer animate-in fade-in slide-in-from-bottom-4 duration-500"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <div
                    className="relative aspect-[3/4] overflow-hidden rounded-xl bg-surface-container mb-3 transition-all duration-300"
                    style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.05)' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06), 0 12px 32px rgba(0,0,0,0.09)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.05)'; }}
                  >
                    {imgUrl ? (
                      <img src={imgUrl} alt={r.garment.style_number} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-6xl text-outline-variant/60">checkroom</span>
                      </div>
                    )}
                    {/* Match badge */}
                    <div className="absolute top-3 right-3">
                      <span
                        className="px-2.5 py-1 rounded-full text-[9px] font-semibold uppercase tracking-wider"
                        style={{
                          background: pct >= 90 ? 'rgba(0,90,180,0.9)' : pct >= 80 ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.72)',
                          color: pct >= 90 ? '#ffffff' : '#141210',
                          backdropFilter: 'blur(8px)',
                        }}
                      >
                        {pct}%
                      </span>
                    </div>
                  </div>
                  {/* Card footer */}
                  <div className="px-1">
                    <h3 className="font-display font-medium text-[15px] text-on-surface group-hover:text-primary transition-colors tracking-tight" style={{ letterSpacing: '-0.01em' }}>
                      {r.garment.style_number}
                    </h3>
                    {tagLine && <p className="text-[11.5px] text-on-surface-variant font-light mt-0.5">{tagLine}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : searched && results.length > 0 ? (
          <div className="text-center py-24">
            <p className="text-sm text-on-surface-variant mb-3">No results match active filters</p>
            <button onClick={() => setRefineFilters({})} className="text-primary text-sm font-semibold hover:underline">Clear filters</button>
          </div>
        ) : searched ? (
          <div className="text-center py-32">
            <span className="material-symbols-outlined text-7xl block mb-4 text-outline-variant">search_off</span>
            <p className="text-sm text-on-surface-variant mb-6">No garments found matching this narrative</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => doSearch(s)}
                  className="px-4 py-1.5 rounded-full bg-surface-container border border-outline-variant text-xs text-on-surface-variant hover:text-primary hover:border-primary/40 transition-all">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {filteredResults.length > 0 && (
          <div className="mt-16 flex justify-center">
            <button className="px-10 py-3 bg-surface-container border border-outline-variant rounded-full text-sm font-semibold text-on-surface-variant hover:text-primary hover:border-primary/40 transition-all">
              Expand Search Scope
            </button>
          </div>
        )}
      </main>

      {/* Floating Refine Panel */}
      {searched && results.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-3">
          {refineOpen && (
            <div className="rounded-2xl px-8 py-6 w-[600px] max-w-[95vw] animate-in fade-in slide-in-from-bottom-4 duration-300"
              style={{ background: 'rgba(248,246,242,0.97)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 8px 40px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.06)' }}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Refine Parameters</span>
                {Object.keys(refineFilters).length > 0 && (
                  <button onClick={() => setRefineFilters({})} className="text-xs font-semibold text-primary hover:underline">Clear all</button>
                )}
              </div>
              <div className="space-y-4">
                {filterOptions.dna.length > 0 && (
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/50 mb-2">Design DNA</p>
                    <div className="flex flex-wrap gap-2">
                      {filterOptions.dna.map((v) => (
                        <button key={v} onClick={() => toggleRefine('design_dna', v)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${refineFilters.design_dna === v ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary/40 hover:text-primary'}`}>
                          {v.replaceAll('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {filterOptions.type.length > 0 && (
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/50 mb-2">Garment Type</p>
                    <div className="flex flex-wrap gap-2">
                      {filterOptions.type.map((v) => (
                        <button key={v} onClick={() => toggleRefine('garment_type', v)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${refineFilters.garment_type === v ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary/40 hover:text-primary'}`}>
                          {v.replaceAll('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {filterOptions.color.length > 0 && (
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/50 mb-2">Colour Family</p>
                    <div className="flex flex-wrap gap-2">
                      {filterOptions.color.map((v) => (
                        <button key={v} onClick={() => toggleRefine('color_family', v)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${refineFilters.color_family === v ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary/40 hover:text-primary'}`}>
                          {v.replaceAll('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 rounded-full px-8 py-3.5"
            style={{ background: 'rgba(248,246,242,0.97)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 4px 20px rgba(0,0,0,0.1), 0 1px 4px rgba(0,0,0,0.05)' }}>
            <span className="material-symbols-outlined text-primary">tune</span>
            <span className="text-sm font-semibold text-on-surface">
              {Object.keys(refineFilters).length > 0 ? `${Object.keys(refineFilters).length} filter${Object.keys(refineFilters).length > 1 ? 's' : ''} active` : 'Precision DNA Filters'}
            </span>
            <div className="w-px h-4 bg-outline-variant" />
            <button onClick={() => setRefineOpen((o) => !o)} className={`text-sm font-semibold transition-colors ${refineOpen ? 'text-on-surface-variant' : 'text-primary hover:text-on-surface'}`}>
              {refineOpen ? 'Close' : 'Refine Parameters'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
