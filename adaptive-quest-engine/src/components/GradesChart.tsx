type GradesChartProps = {
  grades: Array<{
    title: string;
    percentage: number;
  }>;
};

export function GradesChart({ grades }: GradesChartProps) {
  if (grades.length === 0) {
    return (
      <section className="panel card-glow p-5">
        <h3 className="text-lg font-semibold text-slate-900">Grades</h3>
        <p className="mt-4 text-sm text-slate-500">No assignment submissions yet.</p>
      </section>
    );
  }

  return (
    <section className="panel card-glow p-5">
      <h3 className="text-lg font-semibold text-slate-900">Grades</h3>
      <div className="mt-4 space-y-3">
        {grades.map((grade, index) => (
          <div key={`${grade.title}-${index}`}>
            <div className="mb-1 flex items-center justify-between text-sm text-slate-700">
              <span className="truncate pr-3">{grade.title}</span>
              <span>{Math.round(grade.percentage)}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"
                style={{ width: `${Math.max(0, Math.min(100, grade.percentage))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}