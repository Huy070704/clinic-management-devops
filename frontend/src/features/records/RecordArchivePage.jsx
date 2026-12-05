// quan ly kho luu tru ho so benh an
import { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Archive,
  } from 'lucide-react';
import {  } from 'sonner';
import { AdminLayout } from '../../layouts/AdminLayout';
import { recordArchiveApi } from './recordArchiveApi';
import { AdminMedicalRecordExportModal } from './AdminMedicalRecordExportModal';
import { ArchiveTable } from './ArchiveTable';
import { ArchiveSearchForm } from './ArchiveSearchForm';



export function RecordArchivePage({ currentAdmin, onLogout, onChangePassword }) {
  const [archives, setArchives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [category, setCategory] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Pagination
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal export
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [selectedArchive, setSelectedArchive] = useState(null);

  /**
   * Gọi API tìm kiếm và phân trang danh sách kho lưu trữ hồ sơ bệnh án (recordArchiveApi.searchArchives).
   * Hỗ trợ tìm kiếm theo từ khóa (mã bệnh nhân, tên, số BA, số lưu trữ, mã lượt khám),
   * danh mục thời hạn bảo quản (tiêu chuẩn 10 năm, mạn tính 15 năm, nghiên cứu 20 năm, vĩnh viễn),
   * và khoảng ngày hết hạn lưu trữ.
   */
  const fetchArchives = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await recordArchiveApi.searchArchives({
        keyword: searchKeyword || undefined,
        category: category !== 'ALL' ? category : undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
        page,
        size: pageSize,
      });

      setArchives(result?.content || []);
      setTotalPages(result?.page?.totalPages || 1);
      setTotalElements(result?.page?.totalElements || 0);
    } catch (err) {
      console.error('Lỗi tải danh sách lưu trữ hồ sơ:', err);
      setError('Không thể tải danh sách lưu trữ hồ sơ bệnh án. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  }, [searchKeyword, category, fromDate, toDate, page, pageSize]);

  // Tự động tải lại dữ liệu danh sách hồ sơ khi bộ lọc, từ khóa hoặc trang thay đổi
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchArchives();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchArchives]);

  /**
   * Xử lý sự kiện gửi form tìm kiếm:
   * Reset trang hiển thị về trang đầu tiên (page 0) và gán giá trị ô nhập liệu vào searchKeyword
   * để kích hoạt hàm fetchArchives.
   * 
   * @param {React.FormEvent} e - Sự kiện submit form
   */
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    setSearchKeyword(keyword);
  };

  /**
   * Đặt lại toàn bộ các trường lọc về giá trị ban đầu:
   * Xóa từ khóa tìm kiếm, đặt loại bảo quản về 'ALL', xóa khoảng ngày lọc và quay về trang đầu tiên (page 0).
   */
  const handleResetFilters = () => {
    setKeyword('');
    setSearchKeyword('');
    setCategory('ALL');
    setFromDate('');
    setToDate('');
    setPage(0);
  };

  /**
   * Kích hoạt mở modal kết xuất dữ liệu điện tử (XML / JSON) cho hồ sơ bệnh án được chọn:
   * Lưu thông tin bản ghi được nhấn vào state selectedArchive và đặt exportModalOpen = true.
   * 
   * @param {Object} archive - Bản ghi lưu trữ hồ sơ bệnh án từ bảng
   */
  const handleOpenExport = (archive) => {
    setSelectedArchive(archive);
    setExportModalOpen(true);
  };

  return (
    <AdminLayout
      currentAdmin={currentAdmin}
      onLogout={onLogout}
      onChangePassword={onChangePassword}
      activeKey="record-archive"
    >
      <div className="space-y-6 pb-12">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#127e7a]/10 text-[#127e7a]">
                <Archive className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Lưu trữ Hồ sơ Bệnh án EMR
                </h1>
                <p className="text-xs text-slate-500">
                  Quản lý kho lưu trữ điện tử, kiểm soát tính toàn vẹn (SHA-256) và kết xuất dữ liệu theo Công văn 365/TTYQG
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchArchives}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-2xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
          <ArchiveSearchForm
            category={category}
            fromDate={fromDate}
            handleResetFilters={handleResetFilters}
            handleSearchSubmit={handleSearchSubmit}
            keyword={keyword}
            searchKeyword={searchKeyword}
            setCategory={setCategory}
            setFromDate={setFromDate}
            setKeyword={setKeyword}
            setPage={setPage}
            setToDate={setToDate}
            toDate={toDate}
          />
        </div>

        {/* Content Table */}
        <ArchiveTable
          archives={archives}
          error={error}
          fetchArchives={fetchArchives}
          handleOpenExport={handleOpenExport}
          loading={loading}
          page={page}
          setPage={setPage}
          totalElements={totalElements}
          totalPages={totalPages}
        />

        {/* Modal kết xuất EMR theo chuẩn Công văn 365 */}
        {selectedArchive && (
          <AdminMedicalRecordExportModal
            isOpen={exportModalOpen}
            onClose={() => {
              setExportModalOpen(false);
              setSelectedArchive(null);
            }}
            recordId={selectedArchive.medicalRecordId}
            recordNumber={selectedArchive.soba}
            visitCode={selectedArchive.visitCode}
            patientName={selectedArchive.patientName}
            patientCccd={selectedArchive.patientCccd}
          />
        )}
      </div>
    </AdminLayout>
  );
}

export default RecordArchivePage;

