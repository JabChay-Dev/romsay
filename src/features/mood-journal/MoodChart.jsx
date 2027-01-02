import { useState } from 'react';
import Dropdown from '../../components/Dropdown';
import { getMoods } from './storage';

const chartRanges = [[7, 'Weekly'], [30, 'Monthly']];
const moodNames = ['Very low', 'Low', 'Okay', 'Good', 'Great'];
const faceColors = ['#b7a4e0', '#f0a482', '#d5bfb6', '#f5cf6b', '#a9c79a'];
const mouths = ['M11 27q9-9 18 0', 'M12 26q8-5 16 0', 'M12 25h16', 'M12 23q8 7 16 0', 'M11 22q9 12 18 0'];

// One item per day, oldest first, using the latest mood of each day
function getDays(count) {
  const moods = getMoods();
  return Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - 1 - i));
    const found = moods.find(
      (m) => new Date(m.createdAt).toDateString() === date.toDateString(),
    );
    return { date, mood: found ? found.mood : null };
  });
}

const weekday = (date) => date.toLocaleDateString('en-GB', { weekday: 'short' });
const fullDate = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const dateRange = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });
const moodType = (mood) => (mood >= 4 ? 'positive' : mood === 3 ? 'neutral' : 'negative');

function Face({ mood }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {mood ? (
        <>
          <circle cx="20" cy="20" r="19" fill={faceColors[mood - 1]} />
          <circle cx="14" cy="15" r="2.5" fill="#342b31" />
          <circle cx="26" cy="15" r="2.5" fill="#342b31" />
          <path d={mouths[mood - 1]} fill="none" stroke="#342b31" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <circle cx="20" cy="20" r="18" fill="none" stroke="#d9c5cc" strokeDasharray="4 4" />
      )}
    </svg>
  );
}

export default function MoodChart() {
  const [range, setRange] = useState(7);
  const [selected, setSelected] = useState(6);
  const bars = getDays(range);
  const week = getDays(7);
  const day = week[selected];

  return (
    <div className="mood-card">
      <div className="chart-top">
        <div className="chart-legend">
          <span className="positive">Positive</span>
          <span className="neutral">Okay</span>
          <span className="negative">Negative</span>
        </div>
        <Dropdown
          title="Chart range"
          options={chartRanges}
          value={range}
          onChange={setRange}
          empty={null}
          searchable={false}
        />
      </div>

      {range === 30 && (
        <p className="chart-period">
          Last 30 days · {dateRange.formatRange(bars[0].date, bars.at(-1).date)}
        </p>
      )}
      <div className={range === 7 ? 'chart' : 'chart chart--month'}>
        {bars.map(({ date, mood }, i) => (
          <div className="chart-day" key={date.toDateString()}>
            <div
              className="chart-track"
              role="img"
              aria-label={`${fullDate(date)}: ${mood ? moodNames[mood - 1] : 'no mood'}`}
            >
              {mood && <div className={`chart-bar ${moodType(mood)}`} style={{ height: `${mood * 20}%` }} />}
            </div>
            {range === 7 && <small>{weekday(date)}</small>}
            {range === 30 && i % 10 === 0 && <small>{fullDate(date)}</small>}
            {range === 30 && i === range - 1 && <small>Today</small>}
          </div>
        ))}
      </div>

      <div className="mood-history">
        <h2>Mood history</h2>
        <div className="faces">
          {week.map(({ date, mood }, i) => (
            <button
              key={date.toDateString()}
              className="face-day"
              aria-pressed={selected === i}
              aria-label={`${fullDate(date)}: ${mood ? moodNames[mood - 1] : 'no mood'}`}
              onClick={() => setSelected(i)}
            >
              <Face key={mood} mood={mood} />
              <span>{weekday(date)}</span>
            </button>
          ))}
        </div>
        <p>
          {fullDate(day.date)}: {day.mood ? moodNames[day.mood - 1] : 'No mood saved'}
        </p>
      </div>
    </div>
  );
}
