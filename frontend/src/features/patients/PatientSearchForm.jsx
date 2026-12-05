import { SEARCH_TYPES } from './usePatientForm';
import { Search } from 'lucide-react';

const inputClass =
    'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100';

export function PatientSearchForm({ clearSearch, handleSearch, keyword, keywordError, lastSearch, loading, searchType, selectedType, setKeyword, setKeywordError, setSearchType }) {
  return (
    <form onSubmit={handleSearch} noValidate className="grid grid-cols-1 gap-3 md:grid-cols-[200px_1fr_auto]">
        <div>
            <label htmlFor="patient-search-type" className="text-xs font-semibold text-slate-600">Tìm theo</label>
            <select
                id="patient-search-type"
                value={searchType}
                onChange={(event) => {
                    setSearchType(event.target.value);
                    setKeywordError('');
                }}
                className={`${inputClass} mt-1`}
            >
                {SEARCH_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                ))}
            </select>
        </div>

        <div>
            <label htmlFor="patient-search-keyword" className="text-xs font-semibold text-slate-600">Từ khóa</label>
            <span className="relative mt-1 block">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    id="patient-search-keyword"
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder={selectedType?.placeholder}
                    aria-invalid={keywordError ? 'true' : undefined}
                    aria-describedby={keywordError ? 'patient-search-error' : undefined}
                    className={`${inputClass} pl-10 ${keywordError ? 'border-red-400' : ''}`}
                />
            </span>
            {keywordError && (
                <span id="patient-search-error" role="alert" className="mt-1 block text-xs font-medium text-red-600">
                    {keywordError}
                </span>
            )}
        </div>

        <div className="flex items-end gap-2">
            <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#0F9D9A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
            >
                {loading ? 'Đang tìm…' : 'Tìm kiếm'}
            </button>
            {lastSearch && (
                <button
                    type="button"
                    onClick={clearSearch}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                    Xóa tìm kiếm
                </button>
            )}
        </div>
    </form>
  );
}
