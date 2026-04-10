import { useEffect, useState } from 'react';
import type { ReviewStats } from '../types';
import type { ReviewItem } from '../api/client';
import { getReviewQueue, getReviewStats, approveReviewItem, correctReviewItem, imageUrl } from '../api/client';
import Sidebar from '../components/Sidebar';
import FeatureBanner from '../components/FeatureBanner';

export default function Review() {
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [correctingId, setCorrectingId] = useState<string | null>(null);
  const [correctValue, setCorrectValue] = useState('');

  useEffect(() => {
    Promise.all([getReviewQueue(), getReviewStats()])
      .then(([q, s]) => { setItems(q); setStats(s); })
      .finally(() => setLoading(false));
  }, []);

  async function handleApprove(id: string) {
    await approveReviewItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    setStats((s) => s ? { ...s, pending: Math.max(0, s.pending - 1), approved: s.approved + 1 } : s);
  }

  async function handleCorrect(id: string) {
    if (!correctValue.trim()) return;
    await correctReviewItem(id, correctValue);
    setItems((prev) => prev.filter((i) => i.id !== id));
    setStats((s) => s ? { ...s, pending: Math.max(0, s.pending - 1), corrected: s.corrected + 1 } : s);
    setCorrectingId(null);
    setCorrectValue('');
  }

  return (
    <div className="min-h-screen bg-background text-on-background">
      <Sidebar />

      <main className="lg:pl-72 pt-20 pb-12 px-6 min-h-screen">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <header className="mb-8">
            <p className="text-[10px] font-semibold uppercase tracking-editorial text-on-surface-variant/50 mb-2">Quality Control</p>
            <h1 className="font-display font-medium text-4xl text-on-surface mb-2" style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              Review Queue
            </h1>
            <p className="text-[13.5px] text-on-surface-variant font-light">Approve or correct AI-generated tags before they're finalised</p>
          </header>

          <FeatureBanner
            badge="Human-in-the-Loop"
            title="AI Quality Audit"
            description="Tags with confidence below 85% are automatically queued for human review. Approve correct predictions or override with the right value — your corrections re-train the system's confidence model over time."
            stats={[
              { icon: 'verified_user', label: 'Confidence Scoring' },
              { icon: 'rate_review', label: 'One-click Approve' },
              { icon: 'edit_note', label: 'Inline Correction' },
            ]}
            icon="fact_check"
          />

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Pending',   value: stats?.pending   ?? '—', color: 'text-tertiary' },
              { label: 'Approved',  value: stats?.approved  ?? '—', color: 'text-primary' },
              { label: 'Corrected', value: stats?.corrected ?? '—', color: 'text-secondary' },
            ].map(({ label, value, color }) => (
              <div
                key={label}
                className="bg-surface-container-lowest rounded-xl px-5 pt-4 pb-5 overflow-hidden"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.06)' }}
              >
                <p className="text-[9px] font-bold uppercase tracking-editorial text-on-surface-variant/50 mb-2">{label}</p>
                <p className={`font-display font-medium text-[28px] ${color}`} style={{ letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-32 gap-3">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-on-surface-variant">Loading queue…</span>
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 overflow-hidden" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.04), 0 8px 32px rgba(0,0,0,0.06)' }}>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: 'rgba(242,240,235,0.6)' }}>
                    {['Visual', 'Style No', 'Field', 'AI Prediction', 'Confidence', 'Actions'].map((h, i) => (
                      <th key={h} className={`py-4 text-[9px] font-bold uppercase tracking-editorial text-on-surface-variant/60 ${i === 0 ? 'px-6' : i === 5 ? 'px-6 text-right' : 'px-4'}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {items.map((item) => {
                    const pct = Math.round(item.ai_confidence * 100);
                    const isHigh = item.ai_confidence >= 0.85;
                    const isMed = item.ai_confidence >= 0.65;
                    const barClass = isHigh ? 'bg-primary' : isMed ? 'bg-secondary' : 'bg-tertiary';
                    const labelColor = isHigh ? 'text-primary' : isMed ? 'text-secondary' : 'text-tertiary';
                    const imgUrl = imageUrl(item.image_path);

                    return (
                      <tr key={item.id} className="hover:bg-surface-container-low transition-colors">
                        <td className="py-4 px-6">
                          <div className="w-12 h-12 rounded-lg bg-surface-container border border-outline-variant/40 overflow-hidden">
                            {imgUrl ? (
                              <img src={imgUrl} alt={item.style_number} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <span className="material-symbols-outlined text-outline-variant">checkroom</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm font-semibold text-primary">{item.style_number || item.garment_id.slice(0, 8)}</td>
                        <td className="py-4 px-4 text-xs uppercase tracking-wider text-on-surface-variant">
                          {item.field_name.replaceAll('_', ' ')}
                        </td>
                        <td className="py-4 px-4 text-sm text-on-surface">
                          {item.human_value ? (
                            <>
                              <span className="line-through text-on-surface-variant/50 mr-2">{item.ai_value.replaceAll('_', ' ')}</span>
                              <span className="text-primary font-medium">{item.human_value.replaceAll('_', ' ')}</span>
                            </>
                          ) : item.ai_value.replaceAll('_', ' ')}
                        </td>
                        <td className="py-4 px-4 w-44">
                          <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                            <div className={`${barClass} h-full rounded-full`} style={{ width: `${pct}%` }} />
                          </div>
                          <span className={`text-[9px] font-bold uppercase tracking-widest mt-1 inline-block ${labelColor}`}>{pct}%</span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          {item.status === 'approved' || item.status === 'corrected' ? (
                            <div className="flex justify-end items-center gap-1.5 text-primary">
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                              <span className="text-[10px] font-bold uppercase tracking-widest">Verified</span>
                            </div>
                          ) : correctingId === item.id ? (
                            <div className="flex items-center justify-end gap-2">
                              <input
                                className="bg-surface-container border border-outline-variant rounded-full px-3 py-1.5 text-xs text-on-surface w-32 focus:outline-none focus:border-primary"
                                placeholder="New value..."
                                value={correctValue}
                                onChange={(e) => setCorrectValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleCorrect(item.id)}
                                autoFocus
                              />
                              <button onClick={() => handleCorrect(item.id)} className="px-3 py-1.5 bg-primary text-on-primary rounded-full text-[10px] font-bold uppercase tracking-widest">Save</button>
                              <button onClick={() => { setCorrectingId(null); setCorrectValue(''); }} className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant">
                                <span className="material-symbols-outlined text-sm">close</span>
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleApprove(item.id)}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-primary/30 text-primary text-[10px] font-bold uppercase tracking-widest hover:bg-primary/10 transition-colors"
                              >
                                <span className="material-symbols-outlined text-sm">done</span>
                                Approve
                              </button>
                              <button
                                onClick={() => { setCorrectingId(item.id); setCorrectValue(item.ai_value); }}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-outline-variant text-on-surface-variant text-[10px] font-bold uppercase tracking-widest hover:bg-surface-container transition-colors"
                              >
                                Correct
                                <span className="material-symbols-outlined text-sm">edit</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-24 text-center">
                        <span className="material-symbols-outlined text-5xl block mb-3 text-outline-variant">done_all</span>
                        <p className="text-sm text-on-surface-variant">Queue clear — all items reviewed</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
