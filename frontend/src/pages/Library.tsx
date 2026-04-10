import { useEffect, useState } from 'react';
import type { Stats, Taxonomy } from '../types';
import type { GarmentDict } from '../api/client';
import { listGarments, getStats, getTaxonomy } from '../api/client';
import Sidebar from '../components/Sidebar';
import GarmentCard from '../components/GarmentCard';
import FeatureBanner from '../components/FeatureBanner';

export default function Library() {
  const [garments, setGarments] = useState<GarmentDict[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [taxonomy, setTaxonomy] = useState<Taxonomy | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDna, setActiveDna] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  useEffect(() => {
    getTaxonomy().then(setTaxonomy);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { ...activeFilters };
    if (activeDna) params.design_dna = activeDna;
    Promise.all([listGarments(params), getStats()])
      .then(([g, s]) => { setGarments(g); setStats(s); })
      .finally(() => setLoading(false));
  }, [activeDna, activeFilters]);

  function handleDnaClick(dna: string) { setActiveDna(dna); }

  function handleFilterChange(key: string, value: string) {
    setActiveFilters(prev => {
      const next = { ...prev };
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });
  }

  const activeDnaLabel = activeDna
    ? activeDna.replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : '';

  return (
    <div className="min-h-screen bg-background text-on-background">
      <Sidebar
        activeDna={activeDna}
        onDnaClick={handleDnaClick}
        taxonomy={taxonomy}
        activeFilters={activeFilters}
        onFilterChange={handleFilterChange}
      />

      <main className="lg:pl-72 pt-20 p-6 min-h-screen">
        {/* Header */}
        <header className="mb-8">
          <p className="text-[10px] font-semibold uppercase tracking-editorial text-on-surface-variant/50 mb-2">Atelier Intelligence</p>
          <h1 className="font-display font-medium text-4xl text-on-surface mb-2" style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            Garment Library
          </h1>
        </header>

        <FeatureBanner
          badge="Design Intelligence"
          title="AI-Powered Garment Library"
          description="Every garment is automatically tagged across 13 taxonomy fields using GPT-5 Vision and embedded as a 1536-dimensional vector — enabling semantic search, duplicate detection, and design DNA filtering in real time."
          stats={[
            { icon: 'checkroom', label: '19 Garments' },
            { icon: 'auto_awesome', label: '4 DNA Narratives' },
            { icon: 'hub', label: '1536-dim Embeddings' },
          ]}
          icon="style"
        />

        {/* Stats strip */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Inventory',       value: stats?.total_garments ?? '—', suffix: 'Garments' },
            { label: 'Collection',      value: 'AW26',                        suffix: 'TRANS' },
            { label: activeDna ? 'Active Story' : 'Core DNA',
              value: activeDna ? (stats?.by_design_dna[activeDna] ?? 0) : (stats?.by_design_dna?.romantic_feminine ?? '—'),
              suffix: activeDna ? activeDnaLabel : 'romantic feminine' },
            { label: 'Pending Review',  value: stats?.pending_review_items ?? '—', suffix: 'items' },
          ].map(({ label, value, suffix }, i) => (
            <div
              key={label}
              className="bg-surface-container-lowest rounded-xl px-5 pt-4 pb-5 overflow-hidden relative"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.06)' }}
            >
              {/* Top accent line — only on first card */}
              {i === 0 && <div className="absolute top-0 left-0 right-0 h-[2px] bg-primary rounded-t-xl" />}
              <p className="text-[9px] font-bold uppercase tracking-editorial text-on-surface-variant/50 mb-2">{label}</p>
              <p className="font-display font-medium text-[28px] text-on-surface" style={{ letterSpacing: '-0.03em', lineHeight: 1 }}>
                {value}
              </p>
              <p className="text-[11px] text-on-surface-variant font-light mt-1">{suffix}</p>
            </div>
          ))}
        </section>

        {/* Active filter chips */}
        {(activeDna || Object.keys(activeFilters).length > 0) && (
          <div className="mb-6 flex flex-wrap gap-2">
            {activeDna && (
              <button
                onClick={() => handleDnaClick('')}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold hover:bg-primary hover:text-on-primary transition-all"
              >
                Story: {activeDnaLabel}
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
            {Object.entries(activeFilters).map(([key, value]) => (
              <button
                key={key}
                onClick={() => handleFilterChange(key, '')}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold hover:bg-primary hover:text-on-primary transition-all"
              >
                {value.replaceAll('_', ' ')}
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            ))}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-on-surface-variant">Loading collection…</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 pb-20">
            {garments.map((g, idx) => (
              <div
                key={g.id}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
                style={{ animationDelay: `${idx * 40}ms` }}
              >
                <GarmentCard garment={g} />
              </div>
            ))}
            {garments.length === 0 && (
              <div className="col-span-full text-center py-32">
                <span className="material-symbols-outlined text-6xl block mb-4 text-outline-variant">search_off</span>
                <p className="text-sm text-on-surface-variant">No garments found in this narrative</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
