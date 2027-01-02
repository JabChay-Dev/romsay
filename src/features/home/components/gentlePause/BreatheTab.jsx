import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { BREATH_PATTERNS, getBreathState } from './gentlePauseData';
import { playGentleChime } from './gentlePauseChime';

export default function BreatheTab({ visible, soundEnabled, onToggleSound, onActiveChange }) {
  const [patternId, setPatternId] = useState(BREATH_PATTERNS[0].id);
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const startedAtRef = useRef(null);
  const accumulatedRef = useRef(0);
  const lastCycleRef = useRef(0);

  useEffect(() => {
    onActiveChange?.(running);
  }, [running, onActiveChange]);

  useEffect(() => {
    if (!running) return undefined;

    const sync = () => {
      if (startedAtRef.current == null) return;
      const nextElapsed = accumulatedRef.current + (Date.now() - startedAtRef.current);
      setElapsedMs(nextElapsed);

      const { completedCycles } = getBreathState(nextElapsed, patternId);
      if (completedCycles > lastCycleRef.current) {
        lastCycleRef.current = completedCycles;
        if (soundEnabled) playGentleChime('cycle');
      }
    };

    const intervalId = window.setInterval(sync, 60);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    sync();

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [running, patternId, soundEnabled]);

  function handleSelectPattern(nextId) {
    if (nextId === patternId) return;
    startedAtRef.current = null;
    accumulatedRef.current = 0;
    lastCycleRef.current = 0;
    setRunning(false);
    setElapsedMs(0);
    setPatternId(nextId);
  }

  function pause() {
    if (startedAtRef.current != null) {
      accumulatedRef.current += Date.now() - startedAtRef.current;
      startedAtRef.current = null;
    }
    setElapsedMs(accumulatedRef.current);
    setRunning(false);
  }

  useEffect(() => {
    if (!visible && running) pause();
  }, [visible, running]);

  function handleToggle() {
    if (running) return pause();
    startedAtRef.current = Date.now();
    setRunning(true);
  }

  function handleReset() {
    startedAtRef.current = null;
    accumulatedRef.current = 0;
    lastCycleRef.current = 0;
    setRunning(false);
    setElapsedMs(0);
  }

  const hasStarted = elapsedMs > 0 || running;
  const { pattern, phaseIndex, phase, progress, secondsLeft, completedCycles, cycleProgress, orbScale } =
    getBreathState(elapsedMs, patternId);
  const phaseLabel = running ? phase.label : hasStarted ? 'Paused' : 'Ready';
  const phaseCue = running ? phase.cue : hasStarted ? `Resume with ${phase.label.toLowerCase()} when you’re ready.` : pattern.summary;
  const cycleProgressPercent = Math.round(cycleProgress * 100);
  const liveAnnouncement = running ? `${phase.label} for ${Math.round(phase.durationMs / 1000)} seconds. ${phase.cue}` : '';

  return (
    <div className="gp-pane gp-breathe">
      <div className="gp-pattern-row" role="group" aria-label="Breathing rhythm">
        {BREATH_PATTERNS.map((item) => {
          const active = item.id === patternId;
          return (
            <button
              type="button"
              key={item.id}
              className={`gp-pattern-pill ${active ? 'is-active' : ''}`}
              disabled={running && !active}
              aria-pressed={active}
              onClick={() => handleSelectPattern(item.id)}
            >
              <span>{item.label}</span>
              <small>{item.ratio}</small>
            </button>
          );
        })}
      </div>

      <div className="gp-orb-stage">
        <span className="gp-orb-ring" aria-hidden="true" />
        <div
          className={`gp-orb ${running ? 'is-running' : ''}`}
          style={{ '--gp-scale': hasStarted ? orbScale.toFixed(4) : '0.94' }}
          aria-hidden="true"
        >
          <span className="gp-orb-core" />
        </div>
        <div className="gp-orb-readout">
          <span className="gp-phase-label">{phaseLabel}</span>
          <strong className={`gp-phase-count ${hasStarted ? '' : 'gp-phase-count--compact'}`}>
            {hasStarted ? secondsLeft : pattern.ratio}
          </strong>
        </div>
      </div>

      <p className="gp-cue">{phaseCue}</p>
      <span className="gp-sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </span>

      <div
        className="gp-box-track"
        style={{ gridTemplateColumns: `repeat(${pattern.phases.length}, 1fr)` }}
        role="list"
        aria-label={`${pattern.label} breathing phases`}
      >
        {pattern.phases.map((step, index) => (
          <div
            role="listitem"
            key={`${pattern.id}-${step.key}`}
            className={`gp-box-step ${hasStarted && index === phaseIndex ? 'is-active' : ''} ${
              hasStarted && index < phaseIndex ? 'is-done' : ''
            }`}
          >
            <span className="gp-box-bar">
              <i
                style={{
                  width: !hasStarted
                    ? '0%'
                    : index < phaseIndex
                      ? '100%'
                      : index === phaseIndex
                        ? `${Math.round(progress * 100)}%`
                        : '0%',
                }}
              />
            </span>
            <small>
              {step.label} {Math.round(step.durationMs / 1000)}s
            </small>
          </div>
        ))}
      </div>

      <div className="gp-progress-summary">
        <span>{hasStarted ? `${cycleProgressPercent}% of cycle` : 'One cycle'}</span>
        <span>
          {hasStarted ? `${completedCycles} ${completedCycles === 1 ? 'cycle' : 'cycles'} completed` : `${pattern.phases.reduce((sum, step) => sum + step.durationMs, 0) / 1000} seconds`}
        </span>
      </div>

      <div className="gp-controls">
        <button type="button" className="gp-btn gp-btn--primary" onClick={handleToggle}>
          {running ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {running ? 'Pause' : elapsedMs > 0 ? 'Resume' : 'Start'}
        </button>
        <button
          type="button"
          className="gp-btn gp-btn--ghost"
          onClick={handleReset}
          disabled={!hasStarted}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Reset
        </button>
        <button
          type="button"
          className={`gp-icon-toggle ${soundEnabled ? 'is-on' : ''}`}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Mute gentle chime' : 'Enable gentle chime on each cycle'}
          title={soundEnabled ? 'Soft chime on' : 'Soft chime off'}
          onClick={onToggleSound}
        >
          {soundEnabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
