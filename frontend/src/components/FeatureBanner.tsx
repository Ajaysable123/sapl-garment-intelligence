import { useState } from 'react';

interface Stat {
  icon: string;
  label: string;
}

interface FeatureBannerProps {
  readonly badge?: string;
  readonly title: string;
  readonly description: string;
  readonly stats: Stat[];
  readonly icon: string;
}

export default function FeatureBanner({ badge = 'AI Powered', title, description, stats, icon }: FeatureBannerProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mb-6">
      {/* Compact strip */}
      <div
        className="flex items-center gap-4 px-5 py-3 rounded-xl cursor-pointer transition-all duration-300 group"
        style={{
          background: 'linear-gradient(135deg, rgba(248,246,242,0.95) 0%, rgba(255,255,255,0.8) 100%)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(0,0,0,0.07)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.9)',
        }}
        onClick={() => setExpanded((v) => !v)}
      >
        {/* Icon */}
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(0,90,180,0.08)' }}>
          <span className="material-symbols-outlined text-primary text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            {icon}
          </span>
        </div>

        {/* Badge + title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[8.5px] font-bold uppercase tracking-editorial flex-shrink-0"
            style={{ background: 'rgba(0,90,180,0.1)', color: '#005ab4' }}>
            {badge}
          </span>
          <span className="text-[13px] font-medium text-on-surface tracking-tight truncate">{title}</span>
        </div>

        {/* Stats */}
        <div className="hidden md:flex items-center gap-5 ml-auto flex-shrink-0">
          {stats.map(({ icon: ic, label }) => (
            <div key={label} className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="material-symbols-outlined text-[14px] text-primary">{ic}</span>
              <span className="text-[11.5px] font-light tracking-wide">{label}</span>
            </div>
          ))}
        </div>

        {/* Expand toggle */}
        <span className={`material-symbols-outlined text-on-surface-variant/40 text-[16px] transition-transform duration-300 flex-shrink-0 ml-2 ${expanded ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </div>

      {/* Expanded description */}
      {expanded && (
        <div
          className="mt-1.5 px-5 py-4 rounded-xl animate-in fade-in slide-in-from-top-2 duration-200"
          style={{
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(0,0,0,0.06)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
          }}
        >
          <p className="text-[13px] text-on-surface-variant font-light leading-relaxed">{description}</p>
          <div className="flex flex-wrap gap-4 mt-3">
            {stats.map(({ icon: ic, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-primary">{ic}</span>
                <span className="text-[11.5px] font-medium text-on-surface tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
