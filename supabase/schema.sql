| table_name  | column_name       | data_type                | is_nullable | column_default     |
| ----------- | ----------------- | ------------------------ | ----------- | ------------------ |
| profiles    | id                | uuid                     | NO          | null               |
| profiles    | full_name         | text                     | YES         | null               |
| profiles    | avatar_url        | text                     | YES         | null               |
| profiles    | subscription_tier | text                     | YES         | 'free'::text       |
| profiles    | created_at        | timestamp with time zone | YES         | now()              |
| profiles    | updated_at        | timestamp with time zone | YES         | now()              |
| scan_issues | id                | uuid                     | NO          | uuid_generate_v4() |
| scan_issues | scan_id           | uuid                     | NO          | null               |
| scan_issues | timestamp_start   | double precision         | YES         | null               |
| scan_issues | timestamp_end     | double precision         | YES         | null               |
| scan_issues | severity          | text                     | YES         | null               |
| scan_issues | category          | text                     | YES         | null               |
| scan_issues | description       | text                     | NO          | null               |
| scan_issues | ai_suggestion     | text                     | YES         | null               |
| scan_issues | created_at        | timestamp with time zone | YES         | now()              |
| scans       | id                | uuid                     | NO          | uuid_generate_v4() |
| scans       | user_id           | uuid                     | NO          | null               |
| scans       | file_name         | text                     | NO          | null               |
| scans       | file_size         | bigint                   | YES         | null               |
| scans       | file_url          | text                     | YES         | null               |
| scans       | duration_seconds  | integer                  | YES         | null               |
| scans       | status            | text                     | YES         | 'uploading'::text  |
| scans       | compliance_score  | integer                  | YES         | null               |
| scans       | created_at        | timestamp with time zone | YES         | now()              |
| scans       | updated_at        | timestamp with time zone | YES         | now()              |