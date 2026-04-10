import { useState, useRef, useCallback } from 'react';
import type { SimilarItem } from '../api/client';
import { uploadGarment, imageUrl } from '../api/client';
import Sidebar from '../components/Sidebar';
import FeatureBanner from '../components/FeatureBanner';

type UploadState = 'idle' | 'uploading' | 'tagging' | 'results';

interface TagEntry { value: string; confidence: number; }

interface UploadResponse {
  garment_id: string;
  style_number: string;
  tags: {
    auto_saved: Record<string, TagEntry>;
    needs_review: Record<string, TagEntry>;
    rejected: Record<string, TagEntry>;
  };
  tagging_notes: string[];
  possible_duplicates: SimilarItem[];
  similar: SimilarItem[];
}

function confidenceBadge(confidence: number): string {
  if (confidence >= 0.85) return 'bg-primary/8 text-primary border-primary/20';
  if (confidence >= 0.65) return 'bg-tertiary/10 text-tertiary border-tertiary/25';
  return 'bg-error/8 text-error border-error/20';
}

export default function Upload() {
  const [state, setState] = useState<UploadState>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [styleNumber, setStyleNumber] = useState('');
  const [fabric, setFabric] = useState('');
  const [season, setSeason] = useState('AW26');
  const [teamCity, setTeamCity] = useState('unknown');
  const [collection, setCollection] = useState('TRANS AW26 Womenswear');
  const [description, setDescription] = useState('');
  const [isCoord, setIsCoord] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFile(f: File) {
    if (!f.type.startsWith('image/')) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setState('idle');
    setError(null);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  async function handleSubmit() {
    if (!file) return;
    setError(null);
    setState('uploading');
    const fd = new FormData();
    fd.append('image', file);
    fd.append('style_number', styleNumber || `DRAFT-${Date.now()}`);
    fd.append('fabric_composition', fabric);
    fd.append('season', season);
    fd.append('design_team_city', teamCity);
    fd.append('collection_name', collection);
    fd.append('description', description);
    fd.append('is_co_ord_set', String(isCoord));
    setState('tagging');
    try {
      const res = await uploadGarment(fd) as unknown as UploadResponse;
      setResult(res);
      setState('results');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: { error?: string } } } })?.response?.data?.detail?.error
        ?? (err instanceof Error ? err.message : 'Upload failed. Ensure backend is running.');
      setError(msg);
      setState('idle');
    }
  }

  function handleDiscard() {
    setFile(null); setPreview(null); setResult(null); setState('idle');
    setStyleNumber(''); setFabric(''); setDescription(''); setError(null);
  }

  const hasDuplicates = result && result.possible_duplicates.length > 0;
  const isProcessing = state === 'uploading' || state === 'tagging';

  // Premium editorial input — thin border, refined, not pill-shaped
  const inputClass = 'w-full px-4 py-3 bg-surface-container-lowest rounded-md border border-outline-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/12 text-on-surface text-[13.5px] placeholder:text-outline/70 transition-all outline-none font-light tracking-wide';
  const labelClass = 'block text-[10px] font-semibold uppercase tracking-editorial text-on-surface-variant/70 mb-2';

  return (
    <div className="min-h-screen bg-background text-on-background">
      <Sidebar />

      <main className="lg:pl-72 pt-24 pb-12 px-6 min-h-screen">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <header className="mb-10">
            <p className="text-[10px] font-semibold uppercase tracking-editorial text-on-surface-variant/60 mb-2">
              Atelier Intelligence
            </p>
            <h1 className="font-display font-medium text-4xl text-on-surface mb-3" style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              Upload Garment
            </h1>
            <p className="text-on-surface-variant text-[13.5px] font-light leading-relaxed max-w-xl">
              Digitalize your physical inventory. Our AI extracts silhouettes, fabric patterns, and design DNA — automatically.
            </p>
          </header>

          <FeatureBanner
            badge="New Feature"
            title="Auto-Tag Generation"
            description="Upload any garment photo and our AI will automatically extract silhouette, colour, print, fabric texture, sleeve type, design DNA, and 7 more taxonomy fields — with confidence scores for each prediction."
            stats={[
              { icon: 'verified', label: '13 Tag Fields' },
              { icon: 'bolt', label: 'Instant Analysis' },
              { icon: 'search', label: 'Auto Duplicate Detection' },
            ]}
            icon="photo_camera"
          />

          {/* Error */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-error-container/60 text-on-error-container text-sm border border-error/15 font-light">
              {error}
            </div>
          )}

          {/* Duplicate alert */}
          {hasDuplicates && (
            <div className="mb-6 p-6 rounded-xl border border-tertiary-fixed/40 flex items-start gap-4"
              style={{ background: 'rgba(140,107,0,0.05)' }}>
              <span className="material-symbols-outlined text-tertiary mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
              <div>
                <h3 className="text-sm font-semibold text-tertiary mb-1 tracking-wide">Similar Piece Detected</h3>
                <p className="text-on-surface-variant text-[13px] font-light mb-4">
                  Found <strong className="text-tertiary font-semibold">{result!.possible_duplicates.length} similar piece{result!.possible_duplicates.length !== 1 ? 's' : ''}</strong> already in the library.
                </p>
                <div className="flex gap-3">
                  {result!.possible_duplicates.slice(0, 4).map((d: SimilarItem) => (
                    <div key={d.garment_id} className="text-center">
                      <div className="w-14 rounded-lg bg-surface-container border border-outline-variant/40 overflow-hidden" style={{ height: 72 }}>
                        {d.image_path ? (
                          <img src={imageUrl(d.image_path)} alt={d.style_number} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="material-symbols-outlined text-outline-variant text-sm">checkroom</span>
                          </div>
                        )}
                      </div>
                      <p className="text-[9px] font-medium mt-1.5 text-tertiary truncate max-w-[56px]">{d.style_number}</p>
                      <p className="text-[9px] text-on-surface-variant font-light">{Math.round(d.similarity_score * 100)}%</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

            {/* Drop Zone */}
            <div className="relative group">
              <div
                className={`aspect-[4/5] w-full rounded-xl flex flex-col items-center justify-center p-8 text-center transition-all duration-300 cursor-pointer overflow-hidden ${
                  dragging
                    ? 'border-2 border-primary/50 bg-primary/4'
                    : preview
                    ? 'border-0'
                    : 'border border-dashed border-outline-variant/70 hover:border-primary/40 bg-surface-container-low hover:bg-surface-container-lowest'
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => !preview && fileInputRef.current?.click()}
              >
                {preview ? (
                  <>
                    <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-cover rounded-xl" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 rounded-xl flex items-center justify-center">
                      <button
                        onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                        className="px-6 py-2.5 bg-white/95 text-on-surface rounded-full text-[12px] font-semibold tracking-wide opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white shadow-float"
                      >
                        Change Image
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-105">
                      <span className="material-symbols-outlined text-on-surface-variant text-3xl">cloud_upload</span>
                    </div>
                    <h3 className="text-base font-semibold text-on-surface mb-2 tracking-tight">Drop garment here</h3>
                    <p className="text-on-surface-variant text-[12.5px] font-light mb-8 leading-relaxed">
                      JPEG, PNG, WebP<br />High resolution recommended
                    </p>
                    <button
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                      className="px-7 py-2.5 bg-surface-container-lowest border border-outline-variant text-on-surface rounded-full text-[12.5px] font-medium tracking-wide hover:border-primary/50 hover:text-primary transition-all duration-200"
                    >
                      Browse Files
                    </button>
                  </>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              </div>

              {isProcessing && (
                <div className="mt-4 p-4 rounded-xl border border-primary/15 flex items-center gap-3"
                  style={{ background: 'rgba(0,90,180,0.04)' }}>
                  <div className="w-4 h-4 border-[1.5px] border-primary border-t-transparent rounded-full animate-spin flex-shrink-0" />
                  <p className="text-[13px] font-medium text-primary tracking-wide">
                    {state === 'tagging' ? 'Analyzing with AI Vision…' : 'Uploading…'}
                  </p>
                </div>
              )}

              {state === 'results' && result && (
                <div className="mt-4 p-4 rounded-xl border border-primary/15 flex items-center gap-3"
                  style={{ background: 'rgba(0,90,180,0.04)' }}>
                  <span className="material-symbols-outlined text-primary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  <p className="text-[13px] font-medium text-primary">Ingestion complete — {result.style_number}</p>
                </div>
              )}
            </div>

            {/* Metadata Form — Premium Card */}
            <div
              className="rounded-xl overflow-hidden"
              style={{
                background: '#FFFFFF',
                boxShadow: '0 1px 4px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.07)',
              }}
            >
              {/* Card header strip */}
              <div className="px-8 py-5 border-b border-outline-variant/40 flex items-center justify-between"
                style={{ background: 'linear-gradient(to right, rgba(248,246,242,0.8), rgba(255,255,255,0.8))' }}>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-editorial text-on-surface-variant/50 mb-0.5">Input</p>
                  <h2 className="font-display font-medium text-xl text-on-surface tracking-tighter">Metadata</h2>
                </div>
                {hasDuplicates && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-wide border border-tertiary/30 text-tertiary"
                    style={{ background: 'rgba(140,107,0,0.07)' }}>
                    <span className="material-symbols-outlined text-[13px]">warning</span>
                    Similar found
                  </span>
                )}
              </div>

              <div className="px-8 py-7 space-y-6">
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>Style No.</label>
                    <input className={inputClass} placeholder="SA W675A" value={styleNumber} onChange={(e) => setStyleNumber(e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Fabric</label>
                    <input className={inputClass} placeholder="82% Rayon 18% Nylon" value={fabric} onChange={(e) => setFabric(e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>Season</label>
                    <select className={inputClass} value={season} onChange={(e) => setSeason(e.target.value)}>
                      {['AW26', 'SS26', 'AW25', 'SS25'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Design City</label>
                    <select className={inputClass} value={teamCity} onChange={(e) => setTeamCity(e.target.value)}>
                      {['unknown', 'mumbai', 'bangalore', 'spain', 'delhi', 'chennai', 'kolkata'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Collection</label>
                  <input className={inputClass} value={collection} onChange={(e) => setCollection(e.target.value)} />
                </div>

                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    className="w-full px-4 py-3 bg-surface-container-lowest rounded-md border border-outline-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/12 text-on-surface text-[13.5px] placeholder:text-outline/70 transition-all outline-none resize-none font-light tracking-wide leading-relaxed"
                    placeholder="Hand-finished details, construction notes, inspiration..."
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                {/* Toggle */}
                <div className="flex items-center justify-between py-3 border-t border-outline-variant/30">
                  <div>
                    <p className="text-[13px] font-medium text-on-surface">Co-ord piece available</p>
                    <p className="text-[11px] text-on-surface-variant font-light">Part of a matching set</p>
                  </div>
                  <button
                    onClick={() => setIsCoord(!isCoord)}
                    className={`w-11 h-6 rounded-full relative transition-all duration-300 ${isCoord ? 'bg-primary' : 'bg-outline-variant'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-300 ${isCoord ? 'left-6' : 'left-1'}`} />
                  </button>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-1">
                  <button onClick={handleDiscard} className="text-[12.5px] font-medium text-on-surface-variant/70 hover:text-on-surface transition-colors tracking-wide">
                    Clear
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!file || isProcessing}
                    className="px-8 py-3 bg-on-surface text-surface-container-lowest rounded-full font-semibold text-[13px] tracking-wide shadow-card hover:opacity-90 active:scale-95 transition-all disabled:opacity-30 disabled:scale-100"
                  >
                    {state === 'tagging' ? 'Analyzing…' : state === 'uploading' ? 'Uploading…' : state === 'results' ? 'Re-analyze' : 'Process Upload'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* AI Audit Results */}
          {result && state === 'results' && (
            <div className="mt-10 rounded-xl border border-outline-variant/40 overflow-hidden"
              style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.06)' }}>

              {/* Header */}
              <div className="px-8 py-5 border-b border-outline-variant/40 flex items-center gap-3"
                style={{ background: 'linear-gradient(to right, rgba(248,246,242,0.8), rgba(255,255,255,0.8))' }}>
                <span className="material-symbols-outlined text-primary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                <h3 className="font-display font-medium text-lg text-on-surface tracking-tight">AI Intelligence Audit</h3>
              </div>

              <div className="px-8 py-7 bg-white space-y-7">
                {Object.keys(result.tags.auto_saved).length > 0 && (
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-editorial text-primary/70 mb-3">Auto-Tagged — High Confidence</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(result.tags.auto_saved).map(([k, v]) => (
                        <span key={k} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-light ${confidenceBadge(v.confidence)}`}>
                          {v.value.replaceAll('_', ' ')}
                          <span className="opacity-50 font-mono text-[10px]">{Math.round(v.confidence * 100)}%</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {Object.keys(result.tags.needs_review).length > 0 && (
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-editorial text-tertiary/70 mb-3">Needs Review — Mid Confidence</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(result.tags.needs_review).map(([k, v]) => (
                        <span key={k} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-light ${confidenceBadge(v.confidence)}`}>
                          {v.value.replaceAll('_', ' ')}
                          <span className="material-symbols-outlined text-[11px] opacity-60">help</span>
                          <span className="opacity-50 font-mono text-[10px]">{Math.round(v.confidence * 100)}%</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {Object.keys(result.tags.rejected).length > 0 && (
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-editorial text-error/70 mb-3">Flagged — Low Confidence</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(result.tags.rejected).map(([k, v]) => (
                        <span key={k} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-light ${confidenceBadge(v.confidence)}`}>
                          {v.value.replaceAll('_', ' ')}
                          <span className="material-symbols-outlined text-[11px] opacity-60">report</span>
                          <span className="opacity-50 font-mono text-[10px]">{Math.round(v.confidence * 100)}%</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(result.tagging_notes) && result.tagging_notes.length > 0 && (
                  <div className="border-t border-outline-variant/30 pt-6">
                    <p className="text-[9px] font-bold uppercase tracking-editorial text-on-surface-variant/50 mb-3">Model Notes</p>
                    <ul className="space-y-2">
                      {result.tagging_notes.map((note, i) => (
                        <li key={i} className="text-[13px] text-on-surface-variant font-light flex items-start gap-2.5 leading-relaxed">
                          <span className="text-outline mt-0.5 flex-shrink-0 text-sm">—</span>
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
