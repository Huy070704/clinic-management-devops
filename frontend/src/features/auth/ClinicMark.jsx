/** Clinic mark shown in the top-left corner. */
export function ClinicMark({ theme }) {
    return (
      <div className="flex items-center gap-2.5">
        {/* A solid cross on a white disc */}
        <svg width="38" height="38" viewBox="0 0 24 24" className="shrink-0 drop-shadow-[0_2px_6px_rgb(14_107_103/0.25)]" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="11.5" fill="#FFFFFF"/>
          <path d="M9.6 5.5h4.8v4.1h4.1v4.8h-4.1v4.1H9.6v-4.1H5.5V9.6h4.1z" fill={theme.cross}/>
        </svg>
        <span className="leading-tight">
          <span className={`block text-sm font-bold tracking-wide ${theme.strong}`}>METPH</span>
          <span className={`block text-xs ${theme.muted}`}>Phòng khám Đa khoa</span>
        </span>
      </div>
    );
}
