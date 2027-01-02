import { Check, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { TIMER_PRESETS, formatRemaining } from './gentlePauseData';

const RING_RADIUS = 72;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function BreakTimerTab({
  preset,
  running,
  completed,
  remainingMs,
  soundEnabled,
  onSelectPreset,
  onToggle,
  onReset,
  onToggleSound,
}) {
  const ratio = preset.durationMs > 0 ? Math.min(1, Math.max(0, remainingMs / preset.durationMs)) : 0;
  const dashOffset = RING_CIRCUMFERENCE * (1 - ratio);
  const isAtStart = !running && !completed && remainingMs === preset.durationMs;

  return (
    <div className="gp-pane gp-timer">
      <div className="gp-presets" role="group" aria-label="Break duration presets">
        {TIMER_PRESETS.map((item) => {
          const active = item.id === preset.id;
          return (
            <button
              type="button"
              key={item.id}
              className={`gp-preset ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => onSelectPreset(item)}
            >
              <strong>{item.label}</strong>
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      <div className="gp-ring-wrap">
        <svg className="gp-ring" viewBox="0 0 170 170" aria-hidden="true">
          <circle className="gp-ring-track" cx="85" cy="85" r={RING_RADIUS} />
          <circle
            className="gp-ring-progress"
            cx="85"
            cy="85"
            r={RING_RADIUS}
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="gp-ring-readout">
          <span className="gp-phase-label">{completed ? 'Complete' : running ? 'Pausing' : preset.name}</span>
          <strong className="gp-time-display">{formatRemaining(remainingMs)}</strong>
        </div>
      </div>

      {completed ? (
        <div className="gp-banner">
          <span className="gp-banner-icon" aria-hidden="true">
            <Check size={15} strokeWidth={2.5} />
          </span>
          <p>
            Your {preset.label} pause is complete. Take a quiet second before stepping back in.
          </p>
        </div>
      ) : (
        <p className="gp-cue">
          {running
            ? 'Feel free to switch tabs or step away — your timer keeps ticking accurately.'
            : 'Step away from the screen if you like — the timer stays accurate in the background.'}
        </p>
      )}

      <div className="gp-controls">
        <button type="button" className="gp-btn gp-btn--primary" onClick={onToggle}>
          {running ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {running ? 'Pause' : completed ? 'Start again' : remainingMs < preset.durationMs ? 'Resume' : 'Start'}
        </button>
        <button
          type="button"
          className="gp-btn gp-btn--ghost"
          onClick={onReset}
          disabled={isAtStart}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Reset
        </button>
        <button
          type="button"
          className={`gp-icon-toggle ${soundEnabled ? 'is-on' : ''}`}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Mute completion chime' : 'Enable soft chime when timer finishes'}
          title={soundEnabled ? 'Soft chime on' : 'Soft chime off'}
          onClick={onToggleSound}
        >
          {soundEnabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
