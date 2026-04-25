type InsightCardProps = {
  summary: string;
  suggestions: string;
  generatedAt?: string;
};

export function InsightCard({ summary, suggestions, generatedAt }: InsightCardProps) {
  const rows = suggestions
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <section className="panel card-glow p-5">
      <h3 className="text-lg font-semibold text-slate-900">AI Insight</h3>
      <p className="mt-3 text-sm leading-6 text-slate-700">{summary}</p>
      <ul className="mt-4 space-y-2 text-sm text-slate-700">
        {rows.map((row, index) => (
          <li key={`${row}-${index}`} className="rounded-lg bg-slate-100 px-3 py-2">
            {row}
          </li>
        ))}
      </ul>
      {generatedAt ? (
        <p className="mt-4 text-xs uppercase tracking-[0.15em] text-slate-500">
          Generated {new Date(generatedAt).toLocaleString()}
        </p>
      ) : null}
    </section>
  );
}