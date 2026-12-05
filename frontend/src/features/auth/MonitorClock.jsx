import { WEEKDAYS } from './loginData';

/** Live clock in the top-right corner, styled like a monitor readout. */
export function MonitorClock({ now, theme }) {
    const pad = (value) => String(value).padStart(2, '0');
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const date = `${WEEKDAYS[now.getDay()]}, ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    return (
      <div className="text-right leading-tight" aria-hidden="true">
        <span className={`block font-['JetBrains_Mono',ui-monospace,Consolas,monospace] text-lg font-medium tabular-nums tracking-wider ${theme.strong}`}>{time}</span>
        <span className={`block text-xs ${theme.muted}`}>{date}</span>
      </div>
    );
}
