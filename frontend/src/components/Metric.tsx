interface MetricProps {
  label: string;
  value: string | number;
  accent?: string;
}

export function Metric({ label, value, accent = "bg-white" }: MetricProps) {
  return (
    <div className={`${accent} rounded-lg border border-ink/10 p-4 shadow-sm`}>
      <p className="text-sm font-semibold text-ink/60">{label}</p>
      <p className="mt-1 text-2xl font-black">{value}</p>
    </div>
  );
}
