---
name: fe-code-style
description: Use before writing, editing or reviewing any file in frontend/src. Folder layout (features + shared layers) and the plain, hand-written code style this project uses.
---

# Frontend code style

Mẫu tham chiếu là code viết tay kiểu wayfare: ngắn, thẳng, đọc là hiểu.

## Thư mục

```
src/
  main.jsx, App.jsx
  routes/      AppRoutes, ProtectRoute (chặn theo role), NotFound, Forbidden
  layouts/     AdminLayout, DashboardLayout, Sidebar
  contexts/    AuthContext, useAuth, useSession
  apis/        apiClient, apiError, apiResponse, authApi, session
  components/  Button, Input, Card, Badge, ConfirmModal, PageHeader, ListPagination...
  hooks/       hook dùng chung (usePagedRows, useServerPage, useResponsiveSidebar)
  utils/       format ngày, tiền, lỗi, env
  features/<tên>/   mọi thứ riêng của một chức năng
```

- Đồ của một chức năng nằm trong `features/<tên>/`, test để cạnh file.
- Chỉ đưa lên `components/`, `hooks/`, `utils/` khi **2 feature trở lên** cùng dùng.
- Chia theo chức năng, không chia theo role. Role chỉ xuất hiện ở `routes/` và sidebar.

### Cách chia file trong feature (mẫu: `features/accounts/`)

- **Mỗi màn hình (một URL) là một file** `XxxPage.jsx` / `XxxView.jsx`.
- **Component tách ra file riêng** (bảng, bộ lọc, modal, panel...), kể cả khi chỉ một màn dùng. Helper nhỏ chỉ component đó dùng thì để chung file với nó.
- **Không có file utils riêng** trong feature. Code không phải component gom vào các loại file sau:
  - `xxxApi.js`: gọi API.
  - `xxxData.js`: hằng số, nhãn và hàm định dạng hiển thị.
  - `useXxx.js`: tải dữ liệu, cùng các hàm chuyển dữ liệu API mà hook dùng.
  - `useXxxForm.js`: state form, **kiểm tra (validate)** và đổi lỗi server thành thông báo.

## Cách viết

- Import thẳng file. Không tạo `index.js` gom export, không tạo file chỉ re-export file khác.
- Hàm thường, `fetch` thường. Không viết class khi một hàm là đủ.
- Hook kiểu đơn giản: `useState` + `handleChange` + `handleSubmit`, `try/catch/finally` cho `loading`/`error`.
- Không thêm `useMemo`/`useCallback` trừ khi có lý do cụ thể (danh sách lớn, phụ thuộc của effect).
- File quá dài thì tách tiếp thành component con.
- Comment ngắn, tiếng Việt, chỉ giải thích **vì sao** ở chỗ khó. Không JSDoc kể lại code, không comment đánh số bước hiển nhiên.
- Tên biến, hàm rõ nghĩa và bình thường; không đặt tên "kỹ sư hóa" (`assertRelativeApiPath`, `fetchImplementation`).
- Không thêm thư viện, lớp trừu tượng hay cấu hình khi chưa cần.

## Kiểm tra

Chạy `npm run verify` trong `frontend/` (lint + test + build) sau mỗi thay đổi.
