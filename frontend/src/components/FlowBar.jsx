import { STAGES } from "../constants";

// Shows how many tasks are in each stage
function FlowBar({ counts }) {
  const total = STAGES.reduce((sum, s) => sum + (counts[s.id] || 0), 0);

  return (
    <div>
      <div className="flex h-4 gap-1 overflow-hidden rounded-full bg-line">
        {STAGES.map((s) =>
          counts[s.id] ? (
            <div key={s.id} className={s.color} style={{ width: `${(counts[s.id] / total) * 100}%` }} />
          ) : null
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {STAGES.map((s) => (
          <li key={s.id} className="flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${s.color}`} />
            {s.label}
            <b>{counts[s.id] || 0}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default FlowBar;
