/** A secondary monitor channel that scrolls slowly behind everything. */
export function MonitorWave({ d, color, opacity, className, offset }) {
    return (
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[100px]" style={{ transform: `translateY(calc(-50% + ${offset}px))` }} aria-hidden="true">
        <svg className="h-full w-full" viewBox="0 0 2400 100" preserveAspectRatio="xMidYMid slice" focusable="false">
          <g className={className}>
            <path d={d} fill="none" stroke={color} strokeOpacity={opacity} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" style={{ transition: 'stroke 700ms ease' }}/>
          </g>
        </svg>
      </div>
    );
}
