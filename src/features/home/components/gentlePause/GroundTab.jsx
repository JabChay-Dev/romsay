import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { GROUNDING_STEPS } from './gentlePauseData';

const TOTAL_TAPS = GROUNDING_STEPS.reduce((sum, step) => sum + step.count, 0);

function createEmptyCounts() {
  return Object.fromEntries(GROUNDING_STEPS.map((step) => [step.id, 0]));
}

export default function GroundTab() {
  const [counts, setCounts] = useState(createEmptyCounts);

  const completedTotal = GROUNDING_STEPS.reduce((sum, step) => sum + (counts[step.id] || 0), 0);
  const allDone = completedTotal >= TOTAL_TAPS;
  const percent = Math.round((completedTotal / TOTAL_TAPS) * 100);

  function handleStepTap(step) {
    setCounts((prev) => {
      const current = prev[step.id] || 0;
      const next = current >= step.count ? 0 : current + 1;
      return { ...prev, [step.id]: next };
    });
  }

  function handleReset() {
    setCounts(createEmptyCounts());
  }

  return (
    <div className="gp-pane gp-ground">
      <div className="gp-ground-head">
        <div>
          <p className="gp-ground-title">Sensory grounding</p>
          <p className="gp-ground-sub">Tap each row as you gently notice one thing around you.</p>
        </div>
        <span className="gp-ground-score" aria-live="polite">
          {completedTotal}/{TOTAL_TAPS}
        </span>
      </div>

      <div className="gp-ground-progress" aria-hidden="true">
        <i style={{ width: `${percent}%` }} />
      </div>

      <div className="gp-ground-list" role="list" aria-label="Grounding steps">
        {GROUNDING_STEPS.map((step) => {
          const done = counts[step.id] || 0;
          const isComplete = done >= step.count;
          return (
            <button
              type="button"
              role="listitem"
              key={step.id}
              className={`gp-ground-row ${isComplete ? 'is-complete' : ''}`}
              onClick={() => handleStepTap(step)}
              aria-label={`${step.label}. ${done} of ${step.count} noticed. ${step.prompt}`}
            >
              <span className="gp-ground-badge" aria-hidden="true">
                {isComplete ? <Check size={14} strokeWidth={2.5} /> : step.count}
              </span>
              <span className="gp-ground-copy">
                <strong>
                  {step.label}
                </strong>
                <small>{step.prompt}</small>
              </span>
              <span className="gp-ground-dots" aria-hidden="true">
                {Array.from({ length: step.count }, (_, idx) => (
                  <i key={idx} className={idx < done ? 'is-filled' : ''} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {allDone ? (
        <div className="gp-banner" role="status">
          <span className="gp-banner-icon" aria-hidden="true">
            <Check size={15} strokeWidth={2.5} />
          </span>
          <p>You checked in with all five senses. Notice how you feel right now.</p>
        </div>
      ) : null}

      <div className="gp-ground-foot">
        <button
          type="button"
          className="gp-btn gp-btn--ghost"
          onClick={handleReset}
          disabled={completedTotal === 0}
        >
          <RotateCcw size={15} aria-hidden="true" />
          Reset checklist
        </button>
      </div>
    </div>
  );
}
