import { useAuth } from '../../../../auth/AuthContext';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Flower2, Hand, PenLine, Timer, Wind } from 'lucide-react';
import BreatheTab from './BreatheTab';
import BreakTimerTab from './BreakTimerTab';
import ReflectTab from './ReflectTab';
import GroundTab from './GroundTab';
import {
  CHECK_IN_OPTIONS,
  TIMER_PRESETS,
  computeRemainingMs,
  formatRemaining,
  recordDailyPause,
} from './gentlePauseData';
import { playGentleChime } from './gentlePauseChime';
import '../../styles/gentle-pause.css';

const TABS = [
  { id: 'breathe', label: 'Breathe', icon: Wind },
  { id: 'timer', label: 'Timer', icon: Timer },
  { id: 'reflect', label: 'Reflect', icon: PenLine },
  { id: 'ground', label: 'Ground', icon: Hand },
];

export default function GentlePausePage() {
  const counted = useRef(false);
  const [dailyPauseCount, setDailyPauseCount] = useState(null);

  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    setDailyPauseCount(recordDailyPause());
  }, []);

  const [activeTab, setActiveTab] = useState('breathe');
  const [checkIn, setCheckIn] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [breatheRunning, setBreatheRunning] = useState(false);
  const { user, loading } = useAuth();
  const [history, setHistory] = useState(null);
  const owner = user?.id ?? null;
  const savedCount = !loading && history?.owner === owner ? history.count : 0;

  // Lift Break Timer state so tab badges and hidden-tab completion banners stay live.
  const [presetId, setPresetId] = useState(TIMER_PRESETS[1].id);
  const preset = TIMER_PRESETS.find((item) => item.id === presetId) || TIMER_PRESETS[1];
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);
  const [remainingMs, setRemainingMs] = useState(preset.durationMs);
  const endTimeRef = useRef(null);

  const tabRefs = useRef([]);
  const selectedOption = CHECK_IN_OPTIONS.find((item) => item.id === checkIn);

  useEffect(() => {
    if (!timerRunning) return undefined;

    const sync = () => {
      const left = computeRemainingMs(endTimeRef.current, Date.now());
      setRemainingMs(left);
      if (left <= 0) {
        endTimeRef.current = null;
        setTimerRunning(false);
        setTimerCompleted(true);
        if (soundEnabled) playGentleChime('timer');
      }
    };

    const intervalId = window.setInterval(sync, 250);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    sync();

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [timerRunning, soundEnabled]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playGentleChime('cycle');
      return next;
    });
  }, []);

  const updateCount = useCallback((owner, count) => setHistory({ owner, count }), []);

  function handleSelectPreset(nextPreset) {
    endTimeRef.current = null;
    setTimerRunning(false);
    setTimerCompleted(false);
    setPresetId(nextPreset.id);
    setRemainingMs(nextPreset.durationMs);
  }

  function handleToggleTimer() {
    if (timerRunning) {
      const left = computeRemainingMs(endTimeRef.current, Date.now());
      endTimeRef.current = null;
      setRemainingMs(left);
      setTimerRunning(false);
      return;
    }

    const base = timerCompleted || remainingMs <= 0 ? preset.durationMs : remainingMs;
    setTimerCompleted(false);
    setRemainingMs(base);
    endTimeRef.current = Date.now() + base;
    setTimerRunning(true);
  }

  function handleResetTimer() {
    endTimeRef.current = null;
    setTimerRunning(false);
    setTimerCompleted(false);
    setRemainingMs(preset.durationMs);
  }

  function handleTabKeyDown(event, index) {
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = TABS.length - 1;

    if (nextIndex === null) return;
    event.preventDefault();
    setActiveTab(TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  const showGlobalTimerBanner = timerCompleted && activeTab !== 'timer';

  return (
    <div className="gp-shell">
      <header className="gp-header">
        <div className="gp-title-group">
          <span className="gp-icon" aria-hidden="true">
            <Flower2 size={21} strokeWidth={1.7} />
          </span>
          <div>
            <p className="gp-eyebrow">Relax &amp; Recharge</p>
            <h1 id="gentle-pause-title">
              Take a <em>gentle pause.</em>
            </h1>
            <p id="gentle-pause-subtitle" className="gp-subtitle">
              Choose an activity and go at your own pace.
            </p>
          </div>
        </div>
      </header>

      <div className="gp-tablist" role="tablist" aria-label="Gentle Pause activities">
        {TABS.map(({ id, label, icon: Icon }, index) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`gp-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`gp-panel-${id}`}
              tabIndex={selected ? 0 : -1}
              className={`gp-tab ${selected ? 'is-active' : ''}`}
              onClick={() => setActiveTab(id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
              {id === 'breathe' && breatheRunning && (
                <span className="gp-tab-dot" aria-label="active" />
              )}
              {id === 'timer' && timerRunning && (
                <span className="gp-tab-pill">{formatRemaining(remainingMs)}</span>
              )}
              {id === 'timer' && !timerRunning && timerCompleted && (
                <span className="gp-tab-dot gp-tab-dot--done" aria-label="complete" />
              )}
              {id === 'reflect' && savedCount > 0 && (
                <span className="gp-tab-count">{savedCount}</span>
              )}
            </button>
          );
        })}
      </div>

      {showGlobalTimerBanner && (
        <div className="gp-banner gp-banner--floating" role="status">
          <span className="gp-banner-icon" aria-hidden="true">
            <Check size={14} strokeWidth={2.5} />
          </span>
          <p>Your {preset.label} break timer is complete.</p>
          <button
            type="button"
            className="gp-banner-link"
            onClick={() => setActiveTab('timer')}
          >
            View
          </button>
        </div>
      )}

      <div className="gp-panels">
        <section
          id="gp-panel-breathe"
          role="tabpanel"
          aria-labelledby="gp-tab-breathe"
          hidden={activeTab !== 'breathe'}
        >
          <BreatheTab
            visible={activeTab === 'breathe'}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onActiveChange={setBreatheRunning}
          />
        </section>
        <section
          id="gp-panel-timer"
          role="tabpanel"
          aria-labelledby="gp-tab-timer"
          hidden={activeTab !== 'timer'}
        >
          <BreakTimerTab
            preset={preset}
            running={timerRunning}
            completed={timerCompleted}
            remainingMs={remainingMs}
            soundEnabled={soundEnabled}
            onSelectPreset={handleSelectPreset}
            onToggle={handleToggleTimer}
            onReset={handleResetTimer}
            onToggleSound={handleToggleSound}
          />
        </section>
        <section
          id="gp-panel-reflect"
          role="tabpanel"
          aria-labelledby="gp-tab-reflect"
          hidden={activeTab !== 'reflect'}
        >
          {loading ? <p role="status">Loading reflections…</p> : (
            <ReflectTab key={owner ?? 'guest'} owner={owner} currentMood={checkIn} onCount={updateCount} />
          )}
        </section>
        <section
          id="gp-panel-ground"
          role="tabpanel"
          aria-labelledby="gp-tab-ground"
          hidden={activeTab !== 'ground'}
        >
          <GroundTab />
        </section>
      </div>

      <footer className="gp-checkin">
        <div className="gp-checkin-row">
          <div className="gp-checkin-title">
            <span className="gp-checkin-label">How do you feel right now?</span>
            {dailyPauseCount && (
              <span className="gp-pause-meta">
                {dailyPauseCount === 1
                  ? 'First gentle pause today'
                  : `Pause #${dailyPauseCount} today`}
              </span>
            )}
          </div>
          <div className="gp-checkin-options" role="group" aria-label="Post-pause check-in">
            {CHECK_IN_OPTIONS.map((option) => {
              const selected = checkIn === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  className={`gp-chip ${selected ? 'is-selected' : ''}`}
                  onClick={() => setCheckIn(selected ? null : option.id)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
        {selectedOption && (
          <div className="gp-checkin-reply" role="status">
            <p>{selectedOption.message}</p>
            {selectedOption.showSupportLinks && (
              <div className="gp-support-links">
                <a href="/sora">
                  Talk with Sora <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a href="/support">
                  Find support <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </footer>
    </div>
  );
}
