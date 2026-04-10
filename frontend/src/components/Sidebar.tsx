import { useState } from 'react';
import type { Taxonomy } from '../types';

interface SidebarProps {
  activeDna?: string;
  onDnaClick?: (dna: string) => void;
  taxonomy?: Taxonomy | null;
  activeFilters?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;
}

const dnaItems = [
  { key: 'romantic_feminine',   label: 'Romantic Feminine', color: 'bg-pink-400' },
  { key: 'heritage_check_plaid',label: 'Heritage Check',    color: 'bg-amber-600' },
  { key: 'classic_minimal',     label: 'Classic Minimal',   color: 'bg-slate-400' },
  { key: 'animal_elevated',     label: 'Animal Elevated',   color: 'bg-orange-500' },
  { key: 'mixed',               label: 'Mixed',             color: 'bg-slate-500' },
];

const filterSections = [
  { key: 'garment_type',  label: 'Silhouettes',    icon: 'checkroom' },
  { key: 'color_family',  label: 'Colour',         icon: 'palette' },
  { key: 'print_pattern', label: 'Print / Pattern',icon: 'texture' },
  { key: 'sleeve_type',   label: 'Sleeve',         icon: 'straighten' },
  { key: 'series_code',   label: 'Series',         icon: 'inventory_2' },
];

const seriesOptions = ['W_series', 'CS_series'];

// ── Create Collection Modal ───────────────────────────────────────────────────

interface CreateCollectionModalProps {
  onClose: () => void;
}

function CreateCollectionModal({ onClose }: CreateCollectionModalProps) {
  const [name, setName] = useState('');
  const [season, setSeason] = useState('AW26');
  const [dna, setDna] = useState('');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  function handleCreate() {
    if (!name.trim()) return;
    // TODO: wire to POST /api/collections when backend endpoint exists
    setSaved(true);
    setTimeout(onClose, 1600);
  }

  const inputClass = 'w-full px-4 py-2.5 bg-surface-container-lowest rounded-lg border border-outline-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/12 text-on-surface text-[13px] placeholder:text-outline/60 transition-all outline-none font-light';
  const labelClass = 'block text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/60 mb-1.5';

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[90] bg-on-surface/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="fixed z-[100] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] max-w-[92vw] rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        style={{
          background: 'rgba(248,246,242,0.97)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid rgba(0,0,0,0.07)',
        }}
      >
        {/* Header */}
        <div
          className="px-7 py-5 flex items-center justify-between"
          style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: 'rgba(255,255,255,0.6)' }}
        >
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/50 mb-0.5">New</p>
            <h2 className="font-display font-medium text-xl text-on-surface" style={{ letterSpacing: '-0.02em' }}>
              Create Collection
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-on-surface-variant/50 hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Body */}
        {saved ? (
          <div className="px-7 py-10 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(0,90,180,0.1)' }}>
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </div>
            <p className="font-display font-medium text-lg text-on-surface" style={{ letterSpacing: '-0.02em' }}>Collection Created</p>
            <p className="text-[12.5px] text-on-surface-variant font-light text-center">
              <span className="font-medium text-on-surface">"{name}"</span> has been added to your library.
            </p>
          </div>
        ) : (
          <div className="px-7 py-6 space-y-5">
            <div>
              <label className={labelClass}>Collection Name *</label>
              <input
                className={inputClass}
                placeholder="e.g. TRANS AW26 Womenswear"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              />
            </div>

            <div>
              <label className={labelClass}>Season</label>
              <select className={inputClass} value={season} onChange={(e) => setSeason(e.target.value)}>
                {['AW26', 'SS26', 'AW25', 'SS25'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className={labelClass}>Design Story</label>
              <div className="flex flex-wrap gap-2">
                {dnaItems.map(({ key, label, color }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDna(dna === key ? '' : key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all ${
                      dna === key
                        ? 'bg-primary/10 border-primary/30 text-primary'
                        : 'bg-surface-container border-outline-variant/50 text-on-surface-variant hover:border-primary/30'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${color}`} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea
                className="w-full px-4 py-2.5 bg-surface-container-lowest rounded-lg border border-outline-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/12 text-on-surface text-[13px] placeholder:text-outline/60 transition-all outline-none resize-none font-light leading-relaxed"
                placeholder="Mood, references, direction..."
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={onClose}
                className="text-[12.5px] font-medium text-on-surface-variant/60 hover:text-on-surface transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!name.trim()}
                className="px-7 py-2.5 bg-on-surface text-surface-container-lowest rounded-full font-semibold text-[12.5px] tracking-wide hover:opacity-90 active:scale-95 transition-all disabled:opacity-30 disabled:scale-100"
              >
                Create Collection
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────

export default function Sidebar({ activeDna, onDnaClick, taxonomy, activeFilters = {}, onFilterChange }: SidebarProps) {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  function getOptions(key: string): string[] {
    if (key === 'series_code') return seriesOptions;
    if (!taxonomy) return [];
    return (taxonomy as unknown as Record<string, string[]>)[key] ?? [];
  }

  function toggleSection(key: string) {
    setOpenSection(prev => (prev === key ? null : key));
  }

  return (
    <>
      <aside className="fixed left-0 top-16 h-[calc(100vh-64px)] w-64 bg-surface-container-low border-r border-outline-variant/60 flex flex-col p-4 gap-2 overflow-y-auto z-40 hidden lg:flex">
        {/* Header */}
        <div className="px-2 mb-2">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-on-surface">Filters</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">Refine Library</p>
        </div>

        {/* Design DNA */}
        <div className="px-2 mb-1">
          <p className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/60 mb-2">Design Story</p>
          <div className="space-y-1">
            {dnaItems.map(({ key, label, color }) => (
              <button
                key={key}
                onClick={() => onDnaClick?.(activeDna === key ? '' : key)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeDna === key
                    ? 'bg-primary/10 text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${color}`} />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-outline-variant/30 my-1" />

        {/* Filter sections */}
        <nav className="flex flex-col gap-0.5">
          {filterSections.map(({ key, label, icon }) => {
            const isOpen = openSection === key;
            const activeValue = activeFilters[key];
            const options = getOptions(key);
            return (
              <div key={key}>
                <button
                  onClick={() => toggleSection(key)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    activeValue
                      ? 'bg-primary/10 text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-lg">{icon}</span>
                    <span>{label}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {activeValue && (
                      <span
                        onClick={(e) => { e.stopPropagation(); onFilterChange?.(key, ''); }}
                        className="material-symbols-outlined text-sm text-primary hover:text-on-surface transition-colors"
                      >close</span>
                    )}
                    <span className={`material-symbols-outlined text-sm transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                      expand_more
                    </span>
                  </div>
                </button>

                {isOpen && options.length > 0 && (
                  <div className="ml-3 mb-1 space-y-0.5 border-l-2 border-outline-variant/30 pl-4 mt-1">
                    {options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          onFilterChange?.(key, activeValue === opt ? '' : opt);
                          setOpenSection(null);
                        }}
                        className={`w-full text-left py-1.5 px-2 rounded-full text-xs transition-all duration-200 ${
                          activeValue === opt
                            ? 'text-primary font-semibold bg-primary/5'
                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        {opt.replaceAll('_', ' ')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Create Collection CTA */}
        <div className="mt-auto p-2 pt-4">
          <button
            onClick={() => setCreateOpen(true)}
            className="w-full py-3 bg-on-surface text-surface-container-lowest rounded-full font-semibold text-[12.5px] tracking-wide hover:opacity-90 transition-all active:scale-95"
          >
            Create Collection
          </button>
        </div>
      </aside>

      {createOpen && <CreateCollectionModal onClose={() => setCreateOpen(false)} />}
    </>
  );
}
