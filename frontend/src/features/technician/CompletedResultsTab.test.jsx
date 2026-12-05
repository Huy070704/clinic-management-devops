import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CompletedResultsTab } from './CompletedResultsTab';
import { PRINT_OWNER_ONLY, clinicDate } from './technicianData';

const mine = {
  id: 'detail-1', orderCode: 'CD0001-01', roomId: 'room-1', patientId: 'BN-0001', patientName: 'Nguyễn Văn Bình',
  birthYear: 1980, gender: 'Nam', insuranceType: 'BHYT', insuranceNumber: 'DN4010123456789', cccd: null,
  serviceName: 'Siêu âm ổ bụng tổng quát', doctorRoom: 'Phòng khám Nội', performerId: 'tech-me',
  performerName: 'Lê Thị Mai', submittedAt: '2026-11-08T02:05:00Z', canPrint: true,
};
const colleagues = {
  ...mine, id: 'detail-2', orderCode: 'CD0002-01', patientId: 'BN-0002', patientName: 'Trần Thị Cúc',
  insuranceType: 'Dịch vụ', performerId: 'tech-2', performerName: 'Trần Văn An', canPrint: false,
};

function response(rows, total = rows.length) {
  return {
    results: { content: rows, page: { number: 0, size: 20, totalElements: total, totalPages: Math.ceil(total / 20) } },
    performers: [
      { id: 'tech-me', name: 'Lê Thị Mai', current: true },
      { id: 'tech-2', name: 'Trần Văn An', current: false },
    ],
    doctorRooms: ['Phòng khám Ngoại', 'Phòng khám Nội'],
  };
}

function ResultScreen() {
  const location = useLocation();
  return <p>Phiếu {location.pathname} {location.state?.reprint ? 'in lại' : 'xem'}</p>;
}

function renderTab(api) {
  render(
    <MemoryRouter initialEntries={['/technician/results']}>
      <Routes>
        <Route path="/technician/results" element={<CompletedResultsTab roomId="room-1" api={api} />} />
        <Route path="/technician/results/:orderId" element={<ResultScreen />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function rowOf(name) {
  return (await screen.findByText(name)).closest('tr');
}

describe('CompletedResultsTab – UC-67, UC-68 tab "Đã hoàn thành"', () => {
  let api;

  beforeEach(() => {
    api = { getCompletedResults: vi.fn().mockResolvedValue(response([mine, colleagues])) };
  });

  it('loads today of the room by default and shows the six columns', async () => {
    renderTab(api);

    const row = await rowOf('Nguyễn Văn Bình');
    const today = clinicDate();
    expect(api.getCompletedResults).toHaveBeenCalledWith(
      expect.objectContaining({ roomId: 'room-1', fromDate: today, toDate: today, page: 0, size: 20 }),
      expect.anything(),
    );
    for (const header of ['Mã phiếu / Mã BN', 'Bệnh nhân', 'Dịch vụ', 'KTV thực hiện', 'Thời gian gửi KQ', 'Thao tác']) {
      expect(screen.getByRole('columnheader', { name: header })).toBeInTheDocument();
    }
    // 02:05 UTC = 09:05 gio VN
    expect(within(row).getByText('08/11/2026 09:05')).toBeInTheDocument();
    expect(within(row).getByText('CD0001-01')).toBeInTheDocument();
    expect(within(row).getByText('Lê Thị Mai')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hôm nay' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('lets only the performer reprint; a colleague sees the button disabled with the reason', async () => {
    renderTab(api);

    const own = await rowOf('Nguyễn Văn Bình');
    const other = await rowOf('Trần Thị Cúc');
    expect(within(own).getByRole('button', { name: /In lại \(bản sao\)/ })).toBeEnabled();
    const blocked = within(other).getByRole('button', { name: /In lại \(bản sao\)/ });
    expect(blocked).toBeDisabled();
    expect(blocked.parentElement).toHaveAttribute('title', PRINT_OWNER_ONLY);
  });

  it('opens the result read-only on "Xem kết quả", also for a service of a colleague', async () => {
    const user = userEvent.setup();
    renderTab(api);

    await user.click(within(await rowOf('Trần Thị Cúc')).getByRole('button', { name: /Xem kết quả/ }));
    expect(await screen.findByText('Phiếu /technician/results/detail-2 xem')).toBeInTheDocument();
  });

  it('sends the reprint request for the own service', async () => {
    const user = userEvent.setup();
    renderTab(api);

    await user.click(within(await rowOf('Nguyễn Văn Bình')).getByRole('button', { name: /In lại \(bản sao\)/ }));
    expect(await screen.findByText('Phiếu /technician/results/detail-1 in lại')).toBeInTheDocument();
  });

  it('lists the current technician first as "(Tôi)" and filters by performer and ordering clinic', async () => {
    const user = userEvent.setup();
    renderTab(api);
    await rowOf('Nguyễn Văn Bình');

    const performer = screen.getByLabelText('KTV thực hiện');
    const labels = within(performer).getAllByRole('option').map((option) => option.textContent);
    expect(labels).toEqual(['Tất cả KTV trong phòng', 'Lê Thị Mai (Tôi)', 'Trần Văn An']);

    await user.selectOptions(performer, 'tech-me');
    await user.selectOptions(screen.getByLabelText('Phòng khám chỉ định'), 'Phòng khám Ngoại');

    await waitFor(() => expect(api.getCompletedResults).toHaveBeenLastCalledWith(
      expect.objectContaining({ performerId: 'tech-me', doctorRoom: 'Phòng khám Ngoại', page: 0 }),
      expect.anything(),
    ));
  });

  it('switches to the last 7 days and to a chosen date range', async () => {
    const user = userEvent.setup();
    renderTab(api);
    await rowOf('Nguyễn Văn Bình');

    await user.click(screen.getByRole('button', { name: '7 ngày qua' }));
    await waitFor(() => expect(api.getCompletedResults).toHaveBeenLastCalledWith(
      expect.objectContaining({ fromDate: clinicDate(new Date(), 6), toDate: clinicDate() }),
      expect.anything(),
    ));

    await user.click(screen.getByRole('button', { name: 'Chọn ngày' }));
    const from = screen.getByLabelText('Từ ngày');
    await user.clear(from);
    await user.type(from, '2026-10-01');
    const to = screen.getByLabelText('Đến ngày');
    await user.clear(to);
    await user.type(to, '2026-10-05');

    await waitFor(() => expect(api.getCompletedResults).toHaveBeenLastCalledWith(
      expect.objectContaining({ fromDate: '2026-10-01', toDate: '2026-10-05' }),
      expect.anything(),
    ));
  });

  it('does not query when the chosen from-date is after the to-date', async () => {
    const user = userEvent.setup();
    renderTab(api);
    await rowOf('Nguyễn Văn Bình');

    await user.click(screen.getByRole('button', { name: 'Chọn ngày' }));
    const calls = api.getCompletedResults.mock.calls.length;
    const from = screen.getByLabelText('Từ ngày');
    await user.clear(from);
    await user.type(from, '2099-01-01');

    expect(await screen.findByRole('alert')).toHaveTextContent('Từ ngày không được sau Đến ngày.');
    expect(api.getCompletedResults.mock.calls.length).toBe(calls);
  });

  it('sends the typed search to the server after a short pause', async () => {
    const user = userEvent.setup();
    renderTab(api);
    await rowOf('Nguyễn Văn Bình');

    await user.type(screen.getByLabelText('Tìm kiếm kết quả đã hoàn thành'), 'nguyen van');

    await waitFor(() => expect(api.getCompletedResults).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'nguyen van' }),
      expect.anything(),
    ));
  });

  it('pages on the server using the total count', async () => {
    api.getCompletedResults.mockResolvedValue(response([mine], 45));
    const user = userEvent.setup();
    renderTab(api);
    await rowOf('Nguyễn Văn Bình');

    expect(screen.getByText('Hiển thị 1 – 20 / 45')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Trang 3' }));

    await waitFor(() => expect(api.getCompletedResults).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 2 }),
      expect.anything(),
    ));
  });

  it('groups multiple completed services of the same patient order into one row', async () => {
    const secondService = {
      ...mine,
      id: 'detail-1b',
      orderCode: 'CD0001-02',
      serviceName: 'Bộ đường huyết (Glucose, HbA1c)',
      submittedAt: '2026-11-08T02:15:00Z',
    };
    api.getCompletedResults.mockResolvedValue(response([secondService, mine]));
    renderTab(api);

    await rowOf('Nguyễn Văn Bình');
    expect(screen.getAllByText('Nguyễn Văn Bình')).toHaveLength(1);
    expect(screen.getByText('CD0001')).toBeInTheDocument();
    expect(screen.getByText('+1 dịch vụ khác')).toBeInTheDocument();
    expect(screen.getByText('08/11/2026 09:15')).toBeInTheDocument();
  });
});
