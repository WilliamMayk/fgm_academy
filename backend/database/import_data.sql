-- =====================================================
-- FGM Academy - CSV Data Import Script
-- Converts Base44 hex IDs to UUIDs and handles data type conversions
-- =====================================================

-- Create a function to convert hex string to UUID
-- We'll use a deterministic method: pad hex string and convert to UUID format
CREATE OR REPLACE FUNCTION hex_to_uuid(hex_string TEXT)
RETURNS UUID AS $$
DECLARE
    padded_hex TEXT;
    uuid_string TEXT;
BEGIN
    -- Remove any existing hyphens
    hex_string := REPLACE(hex_string, '-', '');
    
    -- Pad to 32 characters (UUID length without hyphens)
    padded_hex := LPAD(hex_string, 32, '0');
    
    -- Format as UUID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    uuid_string := 
        SUBSTRING(padded_hex, 1, 8) || '-' ||
        SUBSTRING(padded_hex, 9, 4) || '-' ||
        SUBSTRING(padded_hex, 13, 4) || '-' ||
        SUBSTRING(padded_hex, 17, 4) || '-' ||
        SUBSTRING(padded_hex, 21, 12);
    
    RETURN uuid_string::UUID;
EXCEPTION
    WHEN OTHERS THEN
        -- If conversion fails, generate a deterministic UUID from the hex string
        RETURN md5(hex_string)::UUID;
END;
$$ LANGUAGE plpgsql;

-- Create temporary tables for importing CSV data (with original types)
-- This allows us to import raw CSV data first, then transform it

-- =====================================================
-- 1. Import BATCHES (must be first due to foreign key dependencies)
-- =====================================================

-- Create temp table for batches
CREATE TEMP TABLE temp_batches (
    batch_name TEXT,
    school TEXT,
    admission_open_date TEXT,
    admission_close_date TEXT,
    start_date TEXT,
    end_date TEXT,
    is_active TEXT,
    id TEXT,
    created_date TEXT,
    updated_date TEXT,
    created_by_id TEXT,
    created_by TEXT,
    is_sample TEXT
);

-- Import CSV data
\copy temp_batches(batch_name, school, admission_open_date, admission_close_date, start_date, end_date, is_active, id, created_date, updated_date, created_by_id, created_by, is_sample) FROM 'database/Batch_export.csv' WITH (FORMAT csv, DELIMITER ',', HEADER, ENCODING 'UTF8', QUOTE '"', ESCAPE '''');

-- Insert into actual batches table with conversions
INSERT INTO batches (
    id,
    batch_name,
    school,
    admission_open_date,
    admission_close_date,
    start_date,
    end_date,
    is_active,
    created_date,
    updated_date,
    created_by_id,
    created_by,
    is_sample
)
SELECT 
    hex_to_uuid(id) as id,
    batch_name,
    school::VARCHAR(10),
    admission_open_date::DATE,
    admission_close_date::DATE,
    start_date::DATE,
    end_date::DATE,
    CASE 
        WHEN LOWER(is_active) = 'true' THEN TRUE 
        ELSE FALSE 
    END as is_active,
    created_date::TIMESTAMP WITH TIME ZONE,
    updated_date::TIMESTAMP WITH TIME ZONE,
    CASE 
        WHEN created_by_id IS NOT NULL AND created_by_id != '' 
        THEN hex_to_uuid(created_by_id) 
        ELSE NULL 
    END as created_by_id,
    created_by,
    CASE 
        WHEN LOWER(is_sample) = 'true' THEN TRUE 
        ELSE FALSE 
    END as is_sample
FROM temp_batches
ON CONFLICT (id) DO NOTHING;

DROP TABLE temp_batches;

-- =====================================================
-- 2. Create a mapping table to track ID conversions
-- =====================================================
CREATE TEMP TABLE id_mapping (
    old_id TEXT PRIMARY KEY,
    new_uuid UUID NOT NULL,
    table_name TEXT NOT NULL
);

-- Store batch ID mappings
INSERT INTO id_mapping (old_id, new_uuid, table_name)
SELECT id::TEXT, hex_to_uuid(id), 'batches'
FROM batches;

-- =====================================================
-- 3. Import USERS (create from applications data)
-- =====================================================
-- Note: Users table doesn't exist in CSV, we'll create users from applications
-- This will be done after importing applications

-- =====================================================
-- 4. Import APPLICATIONS
-- =====================================================

CREATE TEMP TABLE temp_applications (
    school TEXT,
    title TEXT,
    surname TEXT,
    other_names TEXT,
    picture_url TEXT,
    email TEXT,
    phone TEXT,
    address_line TEXT,
    city TEXT,
    region TEXT,
    country TEXT,
    born_again_status TEXT,
    church_established_status TEXT,
    church_name TEXT,
    occupation_type TEXT,
    profession TEXT,
    why_applying TEXT,
    agreed_to_terms TEXT,
    status TEXT,
    admin_notes TEXT,
    batch_id TEXT,
    batch_name TEXT,
    user_id TEXT,
    processed TEXT,
    id TEXT,
    created_date TEXT,
    updated_date TEXT,
    created_by_id TEXT,
    created_by TEXT,
    is_sample TEXT
);

\copy temp_applications(school, title, surname, other_names, picture_url, email, phone, address_line, city, region, country, born_again_status, church_established_status, church_name, occupation_type, profession, why_applying, agreed_to_terms, status, admin_notes, batch_id, batch_name, user_id, processed, id, created_date, updated_date, created_by_id, created_by, is_sample) FROM 'database/Application_export.csv' WITH (FORMAT csv, DELIMITER ',', HEADER, ENCODING 'UTF8', QUOTE '"', ESCAPE '''');

-- First, create users from application data
INSERT INTO users (
    id,
    email,
    password_hash, -- Will need to be set separately or use a default
    full_name,
    role,
    school,
    batch_id,
    batch_name,
    approval_status,
    created_date,
    updated_date,
    created_by_id,
    created_by
)
SELECT DISTINCT ON (email)
    COALESCE(hex_to_uuid(user_id), hex_to_uuid(id)) as id,
    email,
    '$2b$10$defaultpasswordhashwillneedtobereset' as password_hash, -- TEMPORARY - must be reset
    COALESCE(
        TRIM(CONCAT_WS(' ', title, surname, other_names)),
        email
    ) as full_name,
    'user' as role,
    school::VARCHAR(10),
    CASE 
        WHEN batch_id IS NOT NULL AND batch_id != '' 
        THEN hex_to_uuid(batch_id) 
        ELSE NULL 
    END as batch_id,
    batch_name,
    CASE 
        WHEN status = 'approved' THEN 'approved'
        WHEN status = 'rejected' THEN 'suspended'
        ELSE 'pending'
    END as approval_status,
    created_date::TIMESTAMP WITH TIME ZONE,
    updated_date::TIMESTAMP WITH TIME ZONE,
    CASE 
        WHEN created_by_id IS NOT NULL AND created_by_id != '' 
        THEN hex_to_uuid(created_by_id) 
        ELSE NULL 
    END as created_by_id,
    created_by
FROM temp_applications
WHERE email IS NOT NULL AND email != ''
ON CONFLICT (email) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    school = EXCLUDED.school,
    batch_id = EXCLUDED.batch_id,
    batch_name = EXCLUDED.batch_name,
    approval_status = EXCLUDED.approval_status;

-- Store user ID mappings
INSERT INTO id_mapping (old_id, new_uuid, table_name)
SELECT DISTINCT 
    COALESCE(user_id, id) as old_id,
    COALESCE(hex_to_uuid(user_id), hex_to_uuid(id)) as new_uuid,
    'users'
FROM temp_applications
WHERE COALESCE(user_id, id) IS NOT NULL
ON CONFLICT (old_id) DO NOTHING;

-- Now insert applications
INSERT INTO applications (
    id,
    user_id,
    school,
    title,
    surname,
    other_names,
    picture_url,
    email,
    phone,
    address_line,
    city,
    region,
    country,
    born_again_status,
    church_established_status,
    church_name,
    occupation_type,
    profession,
    why_applying,
    agreed_to_terms,
    status,
    admin_notes,
    batch_id,
    batch_name,
    processed,
    created_date,
    updated_date,
    created_by_id,
    created_by,
    is_sample
)
SELECT 
    hex_to_uuid(id) as id,
    COALESCE(hex_to_uuid(user_id), hex_to_uuid(id)) as user_id,
    school::VARCHAR(10),
    title,
    surname,
    other_names,
    picture_url,
    email,
    phone,
    address_line,
    city,
    region,
    country,
    born_again_status,
    church_established_status,
    church_name,
    occupation_type,
    profession,
    why_applying,
    CASE 
        WHEN LOWER(agreed_to_terms) = 'true' THEN TRUE 
        ELSE FALSE 
    END as agreed_to_terms,
    COALESCE(status, 'pending')::VARCHAR(20),
    admin_notes,
    CASE 
        WHEN batch_id IS NOT NULL AND batch_id != '' 
        THEN hex_to_uuid(batch_id) 
        ELSE NULL 
    END as batch_id,
    batch_name,
    CASE 
        WHEN LOWER(processed) = 'true' THEN TRUE 
        ELSE FALSE 
    END as processed,
    created_date::TIMESTAMP WITH TIME ZONE,
    updated_date::TIMESTAMP WITH TIME ZONE,
    CASE 
        WHEN created_by_id IS NOT NULL AND created_by_id != '' 
        THEN hex_to_uuid(created_by_id) 
        ELSE NULL 
    END as created_by_id,
    created_by,
    CASE 
        WHEN LOWER(is_sample) = 'true' THEN TRUE 
        ELSE FALSE 
    END as is_sample
FROM temp_applications
ON CONFLICT (id) DO NOTHING;

DROP TABLE temp_applications;

-- =====================================================
-- 5. Import ATTENDANCES
-- =====================================================

CREATE TEMP TABLE temp_attendances (
    student_name TEXT,
    student_email TEXT,
    school TEXT,
    check_in_time TEXT,
    check_out_time TEXT,
    latitude TEXT,
    longitude TEXT,
    location_address TEXT,
    session_date TEXT,
    photo_url TEXT,
    id TEXT,
    created_date TEXT,
    updated_date TEXT,
    created_by_id TEXT,
    created_by TEXT,
    is_sample TEXT
);

\copy temp_attendances(student_name, student_email, school, check_in_time, check_out_time, latitude, longitude, location_address, session_date, photo_url, id, created_date, updated_date, created_by_id, created_by, is_sample) FROM 'database/Attendance_export.csv' WITH (FORMAT csv, DELIMITER ',', HEADER, ENCODING 'UTF8', QUOTE '"', ESCAPE '''');

INSERT INTO attendances (
    id,
    student_name,
    student_email,
    school,
    check_in_time,
    check_out_time,
    latitude,
    longitude,
    location_address,
    session_date,
    photo_url,
    created_date,
    updated_date,
    created_by_id,
    created_by,
    is_sample
)
SELECT 
    hex_to_uuid(id) as id,
    student_name,
    student_email,
    school::VARCHAR(10),
    check_in_time::TIMESTAMP WITH TIME ZONE,
    CASE 
        WHEN check_out_time IS NOT NULL AND check_out_time != '' 
        THEN check_out_time::TIMESTAMP WITH TIME ZONE 
        ELSE NULL 
    END as check_out_time,
    latitude,
    longitude,
    location_address,
    session_date::DATE,
    photo_url,
    created_date::TIMESTAMP WITH TIME ZONE,
    updated_date::TIMESTAMP WITH TIME ZONE,
    CASE 
        WHEN created_by_id IS NOT NULL AND created_by_id != '' 
        THEN hex_to_uuid(created_by_id) 
        ELSE NULL 
    END as created_by_id,
    created_by,
    CASE 
        WHEN LOWER(is_sample) = 'true' THEN TRUE 
        ELSE FALSE 
    END as is_sample
FROM temp_attendances
ON CONFLICT (id) DO NOTHING;

DROP TABLE temp_attendances;

-- =====================================================
-- 6. Import EXAMINATIONS
-- =====================================================

CREATE TEMP TABLE temp_examinations (
    title TEXT,
    school TEXT,
    description TEXT,
    exam_type TEXT,
    duration_minutes TEXT,
    total_marks TEXT,
    passing_marks TEXT,
    questions TEXT, -- JSON string
    is_active TEXT,
    assigned_batches TEXT, -- JSON array string
    show_results_immediately TEXT,
    randomize_questions TEXT,
    randomize_options TEXT,
    id TEXT,
    created_date TEXT,
    updated_date TEXT,
    created_by_id TEXT,
    created_by TEXT,
    is_sample TEXT
);

\copy temp_examinations(title, school, description, exam_type, duration_minutes, total_marks, passing_marks, questions, is_active, assigned_batches, show_results_immediately, randomize_questions, randomize_options, id, created_date, updated_date, created_by_id, created_by, is_sample) FROM 'database/Examination_export.csv' WITH (FORMAT csv, DELIMITER ',', HEADER, ENCODING 'UTF8', QUOTE '"', ESCAPE '''');

INSERT INTO examinations (
    id,
    title,
    school,
    description,
    exam_type,
    duration_minutes,
    total_marks,
    passing_marks,
    questions,
    is_active,
    assigned_batches,
    show_results_immediately,
    randomize_questions,
    randomize_options,
    created_date,
    updated_date,
    created_by_id,
    created_by,
    is_sample
)
SELECT 
    hex_to_uuid(id) as id,
    title,
    school::VARCHAR(10),
    description,
    exam_type::VARCHAR(20),
    duration_minutes::INTEGER,
    CASE 
        WHEN total_marks IS NOT NULL AND total_marks != '' 
        THEN total_marks::DECIMAL(10, 2) 
        ELSE NULL 
    END as total_marks,
    passing_marks::DECIMAL(10, 2),
    questions::JSONB,
    CASE 
        WHEN LOWER(is_active) = 'true' THEN TRUE 
        ELSE FALSE 
    END as is_active,
    CASE 
        WHEN assigned_batches IS NOT NULL AND assigned_batches != '' AND assigned_batches != '[]'
        THEN string_to_array(REPLACE(REPLACE(assigned_batches, '[', ''), ']', ''), ',')::TEXT[]
        ELSE ARRAY[]::TEXT[]
    END as assigned_batches,
    CASE 
        WHEN LOWER(show_results_immediately) = 'true' THEN TRUE 
        ELSE FALSE 
    END as show_results_immediately,
    CASE 
        WHEN LOWER(randomize_questions) = 'true' THEN TRUE 
        ELSE FALSE 
    END as randomize_questions,
    CASE 
        WHEN LOWER(randomize_options) = 'true' THEN TRUE 
        ELSE FALSE 
    END as randomize_options,
    created_date::TIMESTAMP WITH TIME ZONE,
    updated_date::TIMESTAMP WITH TIME ZONE,
    CASE 
        WHEN created_by_id IS NOT NULL AND created_by_id != '' 
        THEN hex_to_uuid(created_by_id) 
        ELSE NULL 
    END as created_by_id,
    created_by,
    CASE 
        WHEN LOWER(is_sample) = 'true' THEN TRUE 
        ELSE FALSE 
    END as is_sample
FROM temp_examinations
ON CONFLICT (id) DO NOTHING;

DROP TABLE temp_examinations;

-- =====================================================
-- 7. Import EXAM_RESULTS (if CSV exists and has data)
-- =====================================================
-- Note: Check if file exists and has data before importing

-- =====================================================
-- 8. Import SITE_SETTINGS
-- =====================================================

CREATE TEMP TABLE temp_site_settings (
    setting_key TEXT,
    setting_value TEXT,
    setting_type TEXT,
    id TEXT,
    created_date TEXT,
    updated_date TEXT,
    created_by_id TEXT,
    created_by TEXT,
    is_sample TEXT
);

\copy temp_site_settings(setting_key, setting_value, setting_type, id, created_date, updated_date, created_by_id, created_by, is_sample) FROM 'database/SiteSettings_export.csv' WITH (FORMAT csv, DELIMITER ',', HEADER, ENCODING 'UTF8', QUOTE '"', ESCAPE '''');

INSERT INTO site_settings (
    id,
    setting_key,
    setting_value,
    setting_type,
    created_date,
    updated_date,
    created_by_id,
    created_by,
    is_sample
)
SELECT 
    hex_to_uuid(id) as id,
    setting_key,
    setting_value,
    COALESCE(setting_type, 'text')::VARCHAR(50),
    created_date::TIMESTAMP WITH TIME ZONE,
    updated_date::TIMESTAMP WITH TIME ZONE,
    CASE 
        WHEN created_by_id IS NOT NULL AND created_by_id != '' 
        THEN hex_to_uuid(created_by_id) 
        ELSE NULL 
    END as created_by_id,
    created_by,
    CASE 
        WHEN LOWER(is_sample) = 'true' THEN TRUE 
        ELSE FALSE 
    END as is_sample
FROM temp_site_settings
ON CONFLICT (setting_key) DO UPDATE SET
    setting_value = EXCLUDED.setting_value,
    setting_type = EXCLUDED.setting_type,
    updated_date = EXCLUDED.updated_date;

DROP TABLE temp_site_settings;

-- =====================================================
-- Cleanup
-- =====================================================
DROP FUNCTION IF EXISTS hex_to_uuid(TEXT);

-- Note: id_mapping temp table will be dropped automatically when session ends
-- You can query it before closing if needed:
-- SELECT * FROM id_mapping;

