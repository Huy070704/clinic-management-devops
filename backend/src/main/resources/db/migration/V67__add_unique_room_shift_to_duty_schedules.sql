-- Đảm bảo mỗi phòng trong 1 ngày & 1 ca trực chỉ có tối đa 1 nhân viên (ngay cả khi 2 Admin lưu đồng thời)
CREATE UNIQUE INDEX uq_duty_schedules_room_date_shift
    ON duty_schedules (work_date, shift, room_id)
    WHERE room_id IS NOT NULL;
