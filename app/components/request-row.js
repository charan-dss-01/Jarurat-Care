function SeverityBadge({ severity }) {
  const style =
    severity === "High"
      ? "border-red-300/40 bg-red-500/15 text-red-200"
      : severity === "Medium"
        ? "border-amber-300/40 bg-amber-500/15 text-amber-200"
        : "border-emerald-300/40 bg-emerald-500/15 text-emerald-200";

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide uppercase ${style}`}
    >
      {severity}
    </span>
  );
}

export default function RequestRow({ request }) {
  return (
    <div className="grid gap-2 rounded-xl border border-white/10 bg-gray-800/55 p-4 transition-all duration-300 hover:scale-[1.01] hover:border-cyan-300/30 hover:shadow-lg hover:shadow-cyan-900/15 sm:grid-cols-[1.2fr_2fr_auto] sm:items-center sm:gap-3">
      <p className="text-sm font-semibold text-white">{request.name}</p>
      <p className="text-sm text-gray-300">{request.issue}</p>
      <SeverityBadge severity={request.severity} />
    </div>
  );
}
