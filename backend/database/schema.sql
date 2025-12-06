-- =====================================================
-- FGM Academy Database Schema
-- PostgreSQL
-- Generated from CSV analysis
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. BATCHES TABLE (Program Batches) - Created first to avoid circular dependency
-- =====================================================
CREATE TABLE batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    batch_name VARCHAR(255) NOT NULL,
    school VARCHAR(10) NOT NULL CHECK (school IN ('ICDS', 'KAS')),
    admission_open_date DATE NOT NULL,
    admission_close_date DATE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID, -- Will add FK constraint after users table is created
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE,
    CONSTRAINT check_admission_dates CHECK (admission_close_date >= admission_open_date),
    CONSTRAINT check_program_dates CHECK (end_date >= start_date)
);

-- Indexes for batches
CREATE INDEX idx_batches_school ON batches(school);
CREATE INDEX idx_batches_is_active ON batches(is_active);
CREATE INDEX idx_batches_admission_dates ON batches(admission_open_date, admission_close_date);

-- =====================================================
-- 2. USERS TABLE (Authentication & Profiles)
-- =====================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    school VARCHAR(10) CHECK (school IN ('ICDS', 'KAS')),
    batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
    batch_name VARCHAR(255),
    approval_status VARCHAR(20) DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'suspended')),
    program_status VARCHAR(20) DEFAULT 'active' CHECK (program_status IN ('active', 'completed', 'dropped', 'suspended')),
    completed_programs TEXT[],
    admin_notes TEXT,
    viewed_approval BOOLEAN DEFAULT FALSE,
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255)
);

-- Indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_school ON users(school);
CREATE INDEX idx_users_batch_id ON users(batch_id);
CREATE INDEX idx_users_approval_status ON users(approval_status);

-- Add foreign key constraint for batches.created_by_id after users table exists
ALTER TABLE batches 
    ADD CONSTRAINT fk_batches_created_by 
    FOREIGN KEY (created_by_id) REFERENCES users(id) ON DELETE SET NULL;

-- =====================================================
-- 3. APPLICATIONS TABLE (Student Applications)
-- =====================================================
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    school VARCHAR(10) NOT NULL CHECK (school IN ('ICDS', 'KAS')),
    title VARCHAR(20),
    surname VARCHAR(255) NOT NULL,
    other_names VARCHAR(255) NOT NULL,
    picture_url TEXT,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    address_line TEXT,
    city VARCHAR(255) NOT NULL,
    region VARCHAR(255),
    country VARCHAR(255) NOT NULL,
    born_again_status VARCHAR(100) NOT NULL,
    church_established_status VARCHAR(100) NOT NULL,
    church_name VARCHAR(255),
    occupation_type VARCHAR(20) CHECK (occupation_type IN ('Student', 'Worker')),
    profession VARCHAR(255),
    why_applying TEXT NOT NULL,
    agreed_to_terms BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_notes TEXT,
    batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
    batch_name VARCHAR(255),
    processed BOOLEAN DEFAULT FALSE,
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE
);

-- Indexes for applications
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_email ON applications(email);
CREATE INDEX idx_applications_school ON applications(school);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_batch_id ON applications(batch_id);

-- =====================================================
-- 4. ATTENDANCES TABLE (Check-in/Check-out Records)
-- =====================================================
CREATE TABLE attendances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_name VARCHAR(255) NOT NULL,
    student_email VARCHAR(255) NOT NULL,
    school VARCHAR(10) NOT NULL CHECK (school IN ('ICDS', 'KAS')),
    check_in_time TIMESTAMP WITH TIME ZONE NOT NULL,
    check_out_time TIMESTAMP WITH TIME ZONE,
    latitude VARCHAR(50),
    longitude VARCHAR(50),
    location_address TEXT,
    session_date DATE NOT NULL,
    photo_url TEXT,
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE
);

-- Add foreign key constraint after users table exists
-- Note: This will be added after users table is created
ALTER TABLE attendances 
    ADD CONSTRAINT fk_attendance_student 
    FOREIGN KEY (student_email) REFERENCES users(email) ON DELETE CASCADE;

-- Indexes for attendances
CREATE INDEX idx_attendances_student_email ON attendances(student_email);
CREATE INDEX idx_attendances_school ON attendances(school);
CREATE INDEX idx_attendances_session_date ON attendances(session_date);
CREATE INDEX idx_attendances_check_in_time ON attendances(check_in_time);

-- =====================================================
-- 5. EXAMINATIONS TABLE (Exam Definitions)
-- =====================================================
CREATE TABLE examinations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    school VARCHAR(10) NOT NULL CHECK (school IN ('ICDS', 'KAS', 'both')),
    description TEXT,
    exam_type VARCHAR(20) NOT NULL CHECK (exam_type IN ('objective', 'written', 'mixed')),
    duration_minutes INTEGER NOT NULL,
    total_marks DECIMAL(10, 2),
    passing_marks DECIMAL(10, 2) NOT NULL,
    questions JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    assigned_batches TEXT[],
    assigned_to TEXT[],
    show_results_immediately BOOLEAN DEFAULT FALSE,
    randomize_questions BOOLEAN DEFAULT FALSE,
    randomize_options BOOLEAN DEFAULT FALSE,
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE
);

-- Indexes for examinations
CREATE INDEX idx_examinations_school ON examinations(school);
CREATE INDEX idx_examinations_is_active ON examinations(is_active);
CREATE INDEX idx_examinations_exam_type ON examinations(exam_type);
CREATE INDEX idx_examinations_questions ON examinations USING GIN (questions);

-- =====================================================
-- 6. EXAM_RESULTS TABLE (Student Exam Submissions)
-- =====================================================
CREATE TABLE exam_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
    exam_title VARCHAR(255) NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    student_email VARCHAR(255) NOT NULL,
    score DECIMAL(10, 2) NOT NULL,
    total_marks DECIMAL(10, 2) NOT NULL,
    percentage DECIMAL(5, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending_review' CHECK (status IN ('passed', 'failed', 'pending_review')),
    answers JSONB NOT NULL,
    time_taken_minutes INTEGER NOT NULL,
    completed_date TIMESTAMP WITH TIME ZONE NOT NULL,
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE
);

-- Add foreign key constraint after users table exists
ALTER TABLE exam_results 
    ADD CONSTRAINT fk_exam_result_student 
    FOREIGN KEY (student_email) REFERENCES users(email) ON DELETE CASCADE;

-- Indexes for exam_results
CREATE INDEX idx_exam_results_exam_id ON exam_results(exam_id);
CREATE INDEX idx_exam_results_student_email ON exam_results(student_email);
CREATE INDEX idx_exam_results_status ON exam_results(status);
CREATE INDEX idx_exam_results_completed_date ON exam_results(completed_date);
CREATE INDEX idx_exam_results_answers ON exam_results USING GIN (answers);

-- =====================================================
-- 7. ANNOUNCEMENTS TABLE (School Announcements)
-- =====================================================
CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    school VARCHAR(10) NOT NULL CHECK (school IN ('ICDS', 'KAS', 'both')),
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('normal', 'important', 'urgent')),
    batch_ids TEXT[],
    is_active BOOLEAN DEFAULT TRUE,
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE
);

-- Indexes for announcements
CREATE INDEX idx_announcements_school ON announcements(school);
CREATE INDEX idx_announcements_is_active ON announcements(is_active);
CREATE INDEX idx_announcements_priority ON announcements(priority);
CREATE INDEX idx_announcements_created_date ON announcements(created_date);
CREATE INDEX idx_announcements_batch_ids ON announcements USING GIN (batch_ids);

-- =====================================================
-- 8. MESSAGES TABLE (Messaging System)
-- =====================================================
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_name VARCHAR(255) NOT NULL,
    sender_email VARCHAR(255) NOT NULL,
    recipient_name VARCHAR(255) NOT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    recipient_type VARCHAR(20) DEFAULT 'individual' CHECK (recipient_type IN ('individual', 'admin_all')),
    subject VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    parent_message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
    message_type VARCHAR(20) CHECK (message_type IN ('inbox', 'sent')),
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE
);

-- Add foreign key constraints after users table exists
ALTER TABLE messages 
    ADD CONSTRAINT fk_message_sender 
    FOREIGN KEY (sender_email) REFERENCES users(email) ON DELETE CASCADE;

ALTER TABLE messages 
    ADD CONSTRAINT fk_message_recipient 
    FOREIGN KEY (recipient_email) REFERENCES users(email) ON DELETE CASCADE;

-- Indexes for messages
CREATE INDEX idx_messages_sender_email ON messages(sender_email);
CREATE INDEX idx_messages_recipient_email ON messages(recipient_email);
CREATE INDEX idx_messages_is_read ON messages(is_read);
CREATE INDEX idx_messages_parent_message_id ON messages(parent_message_id);
CREATE INDEX idx_messages_created_date ON messages(created_date);
CREATE INDEX idx_messages_message_type ON messages(message_type);

-- =====================================================
-- 9. RESOURCES TABLE (Library/Learning Materials)
-- =====================================================
CREATE TABLE resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    school VARCHAR(10) NOT NULL CHECK (school IN ('ICDS', 'KAS', 'both')),
    file_url TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE
);

-- Indexes for resources
CREATE INDEX idx_resources_school ON resources(school);
CREATE INDEX idx_resources_category ON resources(category);
CREATE INDEX idx_resources_is_active ON resources(is_active);

-- =====================================================
-- 10. SITE_SETTINGS TABLE (Configuration Key-Value)
-- =====================================================
CREATE TABLE site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    setting_type VARCHAR(50) DEFAULT 'text',
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(255),
    is_sample BOOLEAN DEFAULT FALSE
);

-- Indexes for site_settings
CREATE UNIQUE INDEX idx_site_settings_key ON site_settings(setting_key);

-- =====================================================
-- 11. ASSETS TABLE (File Uploads Metadata)
-- =====================================================
CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT,
    uploaded_by VARCHAR(255),
    created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_sample BOOLEAN DEFAULT FALSE
);

-- Add foreign key constraint after users table exists
ALTER TABLE assets 
    ADD CONSTRAINT fk_asset_uploader 
    FOREIGN KEY (uploaded_by) REFERENCES users(email) ON DELETE SET NULL;

-- Indexes for assets
CREATE INDEX idx_assets_uploaded_by ON assets(uploaded_by);
CREATE INDEX idx_assets_file_type ON assets(file_type);

-- =====================================================
-- TRIGGERS: Auto-update updated_date
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_date_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_date = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_date
CREATE TRIGGER update_users_updated_date BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_batches_updated_date BEFORE UPDATE ON batches
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_applications_updated_date BEFORE UPDATE ON applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_attendances_updated_date BEFORE UPDATE ON attendances
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_examinations_updated_date BEFORE UPDATE ON examinations
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_exam_results_updated_date BEFORE UPDATE ON exam_results
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_announcements_updated_date BEFORE UPDATE ON announcements
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_messages_updated_date BEFORE UPDATE ON messages
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_resources_updated_date BEFORE UPDATE ON resources
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_site_settings_updated_date BEFORE UPDATE ON site_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

CREATE TRIGGER update_assets_updated_date BEFORE UPDATE ON assets
    FOR EACH ROW EXECUTE FUNCTION update_updated_date_column();

-- =====================================================
-- Add remaining foreign key constraints that depend on users table
-- =====================================================
-- Note: Some constraints are added inline, others added here for clarity

-- =====================================================
-- COMMENTS (Documentation)
-- =====================================================
COMMENT ON TABLE users IS 'User accounts for authentication and profiles';
COMMENT ON TABLE batches IS 'Program batches with admission periods';
COMMENT ON TABLE applications IS 'Student application forms';
COMMENT ON TABLE attendances IS 'Student check-in/check-out attendance records';
COMMENT ON TABLE examinations IS 'Exam definitions with questions stored as JSONB';
COMMENT ON TABLE exam_results IS 'Student exam submissions and results';
COMMENT ON TABLE announcements IS 'School announcements with batch targeting';
COMMENT ON TABLE messages IS 'Messaging system between users with reply support';
COMMENT ON TABLE resources IS 'Learning materials and library resources';
COMMENT ON TABLE site_settings IS 'Site configuration key-value pairs';
COMMENT ON TABLE assets IS 'File uploads metadata';

