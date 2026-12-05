import { AlertTriangle, Printer } from 'lucide-react';

export function StatusCard({ title, message, actionLabel, onAction, secondaryLabel, onSecondary }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-10 text-center">
      <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h2 className="text-lg! font-bold! text-[#1b2533] mt-4">{title}</h2>
      <p role="alert" className="text-sm text-slate-500 mt-1 max-w-xl mx-auto">{message}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {secondaryLabel && (
          <button
            type="button"
            onClick={onSecondary}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            {secondaryLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-[#127e7a] hover:bg-[#0e6b67] rounded-xl cursor-pointer"
        >
          {actionLabel}
        </button>
      </div>
    </section>
  );
}
