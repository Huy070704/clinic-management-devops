CREATE TABLE duty_shift_configs (
    id UUID PRIMARY KEY,
    week_start_date DATE NOT NULL UNIQUE,
    morning_start_time VARCHAR(5) NOT NULL,
    morning_end_time VARCHAR(5) NOT NULL,
    afternoon_start_time VARCHAR(5) NOT NULL,
    afternoon_end_time VARCHAR(5) NOT NULL,
    updated_by_account_id UUID REFERENCES staff_accounts(id),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version BIGINT NOT NULL DEFAULT 0
);
