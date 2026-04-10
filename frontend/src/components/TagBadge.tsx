interface Props {
  label: string;
  value: string;
  confidence?: number;
  confidenceLabel?: 'high' | 'medium' | 'low';
  humanVerified?: boolean;
}

export default function TagBadge({ label, value, confidenceLabel, humanVerified }: Props) {
  let color = 'bg-primary-fixed/10 text-primary-fixed-dim border-primary-fixed-dim/30';
  if (confidenceLabel === 'medium') color = 'bg-secondary/10 text-secondary-fixed-dim border-secondary-fixed-dim/30';
  if (confidenceLabel === 'low') color = 'bg-tertiary/10 text-tertiary-fixed-dim border-tertiary-fixed-dim/30';

  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 text-[10px] rounded-full border font-medium ${color}`}>
      <span className="text-[9px] uppercase tracking-widest opacity-70">{label}:</span>
      <span>{value.replace(/_/g, ' ')}</span>
      {humanVerified && (
        <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
      )}
    </span>
  );
}
