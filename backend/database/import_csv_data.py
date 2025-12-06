#!/usr/bin/env python3
"""
FGM Academy - CSV Data Import Script
Converts Base44 hex IDs to UUIDs and imports data into PostgreSQL
"""

import csv
import psycopg2
import uuid
import json
import os
from datetime import datetime
from pathlib import Path

# Database connection settings
DB_CONFIG = {
    'host': 'localhost',
    'port': 5432,
    'database': 'fgm',  # Change to your database name
    'user': 'postgres',  # Change to your username
    'password': 'Herojech'  # Change to your password
}

def hex_to_uuid(hex_string):
    """Convert hex string to UUID format"""
    if not hex_string or hex_string == '':
        return None
    
    # Remove any hyphens
    hex_string = hex_string.replace('-', '')
    
    # Pad to 32 characters (UUID length without hyphens)
    padded_hex = hex_string.ljust(32, '0')
    
    # Format as UUID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    try:
        uuid_string = f"{padded_hex[0:8]}-{padded_hex[8:12]}-{padded_hex[12:16]}-{padded_hex[16:20]}-{padded_hex[20:32]}"
        return uuid.UUID(uuid_string)
    except:
        # If conversion fails, generate deterministic UUID from hash
        return uuid.uuid5(uuid.NAMESPACE_DNS, hex_string)

def parse_boolean(value):
    """Parse boolean string to boolean"""
    if not value:
        return False
    return str(value).lower() in ('true', '1', 'yes', 't')

def parse_timestamp(value):
    """Parse ISO timestamp string"""
    if not value or value == '':
        return None
    try:
        # Handle ISO format with or without timezone
        if 'T' in value:
            # Remove microseconds if present
            value = value.split('.')[0] if '.' in value else value
            # Add timezone if missing
            if '+' not in value and 'Z' not in value:
                value = value + '+00:00'
            return datetime.fromisoformat(value.replace('Z', '+00:00'))
        return datetime.strptime(value, '%Y-%m-%d')
    except:
        return None

def parse_date(value):
    """Parse date string"""
    if not value or value == '':
        return None
    try:
        return datetime.strptime(value, '%Y-%m-%d').date()
    except:
        return None

def parse_json_array(value):
    """Parse JSON array string to Python list"""
    if not value or value == '' or value == '[]':
        return []
    try:
        # Try parsing as JSON first
        parsed = json.loads(value)
        if isinstance(parsed, list):
            return parsed
        return []
    except:
        # If not valid JSON, try parsing as comma-separated string
        if value.startswith('[') and value.endswith(']'):
            value = value[1:-1]
        return [item.strip().strip('"') for item in value.split(',') if item.strip()]

def import_batches(conn, csv_path):
    """Import batches from CSV"""
    print("Importing batches...")
    cur = conn.cursor()
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        count = 0
        
        for row in reader:
            try:
                cur.execute("""
                    INSERT INTO batches (
                        id, batch_name, school, admission_open_date, admission_close_date,
                        start_date, end_date, is_active, created_date, updated_date,
                        created_by_id, created_by, is_sample
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                    ) ON CONFLICT (id) DO NOTHING
                """, (
                    hex_to_uuid(row['id']),
                    row['batch_name'],
                    row['school'],
                    parse_date(row['admission_open_date']),
                    parse_date(row['admission_close_date']),
                    parse_date(row['start_date']),
                    parse_date(row['end_date']),
                    parse_boolean(row['is_active']),
                    parse_timestamp(row['created_date']),
                    parse_timestamp(row['updated_date']),
                    hex_to_uuid(row.get('created_by_id')) if row.get('created_by_id') else None,
                    row.get('created_by'),
                    parse_boolean(row.get('is_sample', 'false'))
                ))
                count += 1
            except Exception as e:
                print(f"Error importing batch {row.get('id')}: {e}")
                conn.rollback()
                continue
        
        conn.commit()
        print(f"Imported {count} batches")

def import_applications(conn, csv_path):
    """Import applications from CSV and create users"""
    print("Importing applications and creating users...")
    cur = conn.cursor()
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        app_count = 0
        user_count = 0
        
        for row in reader:
            try:
                user_id = hex_to_uuid(row.get('user_id')) or hex_to_uuid(row['id'])
                email = row['email']
                full_name = f"{row.get('title', '')} {row.get('surname', '')} {row.get('other_names', '')}".strip()
                if not full_name:
                    full_name = email
                
                # Create or update user
                cur.execute("""
                    INSERT INTO users (
                        id, email, password_hash, full_name, role, school,
                        batch_id, batch_name, approval_status, created_date, updated_date,
                        created_by_id, created_by
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                    ) ON CONFLICT (email) DO UPDATE SET
                        full_name = EXCLUDED.full_name,
                        school = EXCLUDED.school,
                        batch_id = EXCLUDED.batch_id,
                        batch_name = EXCLUDED.batch_name,
                        approval_status = EXCLUDED.approval_status
                """, (
                    user_id,
                    email,
                    '$2b$10$defaultpasswordhashwillneedtobereset',  # TEMPORARY - must be reset
                    full_name,
                    'user',
                    row['school'],
                    hex_to_uuid(row.get('batch_id')) if row.get('batch_id') else None,
                    row.get('batch_name'),
                    'approved' if row.get('status') == 'approved' else 'pending',
                    parse_timestamp(row.get('created_date')),
                    parse_timestamp(row.get('updated_date')),
                    hex_to_uuid(row.get('created_by_id')) if row.get('created_by_id') else None,
                    row.get('created_by')
                ))
                user_count += 1
                
                # Insert application
                cur.execute("""
                    INSERT INTO applications (
                        id, user_id, school, title, surname, other_names, picture_url,
                        email, phone, address_line, city, region, country,
                        born_again_status, church_established_status, church_name,
                        occupation_type, profession, why_applying, agreed_to_terms,
                        status, admin_notes, batch_id, batch_name, processed,
                        created_date, updated_date, created_by_id, created_by, is_sample
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                    ) ON CONFLICT (id) DO NOTHING
                """, (
                    hex_to_uuid(row['id']),
                    user_id,
                    row['school'],
                    row.get('title'),
                    row.get('surname'),
                    row.get('other_names'),
                    row.get('picture_url'),
                    email,
                    row.get('phone'),
                    row.get('address_line'),
                    row.get('city'),
                    row.get('region'),
                    row.get('country'),
                    row.get('born_again_status'),
                    row.get('church_established_status'),
                    row.get('church_name'),
                    row.get('occupation_type'),
                    row.get('profession'),
                    row.get('why_applying'),
                    parse_boolean(row.get('agreed_to_terms', 'false')),
                    row.get('status', 'pending'),
                    row.get('admin_notes'),
                    hex_to_uuid(row.get('batch_id')) if row.get('batch_id') else None,
                    row.get('batch_name'),
                    parse_boolean(row.get('processed', 'false')),
                    parse_timestamp(row.get('created_date')),
                    parse_timestamp(row.get('updated_date')),
                    hex_to_uuid(row.get('created_by_id')) if row.get('created_by_id') else None,
                    row.get('created_by'),
                    parse_boolean(row.get('is_sample', 'false'))
                ))
                app_count += 1
                
            except Exception as e:
                print(f"Error importing application {row.get('id')}: {e}")
                conn.rollback()
                continue
        
        conn.commit()
        print(f"Created/updated {user_count} users")
        print(f"Imported {app_count} applications")

def import_attendances(conn, csv_path):
    """Import attendances from CSV"""
    print("Importing attendances...")
    cur = conn.cursor()
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        count = 0
        
        for row in reader:
            try:
                cur.execute("""
                    INSERT INTO attendances (
                        id, student_name, student_email, school, check_in_time,
                        check_out_time, latitude, longitude, location_address,
                        session_date, photo_url, created_date, updated_date,
                        created_by_id, created_by, is_sample
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                    ) ON CONFLICT (id) DO NOTHING
                """, (
                    hex_to_uuid(row['id']),
                    row.get('student_name'),
                    row.get('student_email'),
                    row.get('school'),
                    parse_timestamp(row.get('check_in_time')),
                    parse_timestamp(row.get('check_out_time')) if row.get('check_out_time') else None,
                    row.get('latitude'),
                    row.get('longitude'),
                    row.get('location_address'),
                    parse_date(row.get('session_date')),
                    row.get('photo_url'),
                    parse_timestamp(row.get('created_date')),
                    parse_timestamp(row.get('updated_date')),
                    hex_to_uuid(row.get('created_by_id')) if row.get('created_by_id') else None,
                    row.get('created_by'),
                    parse_boolean(row.get('is_sample', 'false'))
                ))
                count += 1
            except Exception as e:
                print(f"Error importing attendance {row.get('id')}: {e}")
                conn.rollback()
                continue
        
        conn.commit()
        print(f"Imported {count} attendance records")

def import_examinations(conn, csv_path):
    """Import examinations from CSV"""
    print("Importing examinations...")
    cur = conn.cursor()
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        count = 0
        
        for row in reader:
            try:
                # Parse questions JSON
                questions_json = json.loads(row['questions']) if row.get('questions') else []
                
                # Parse assigned_batches array
                assigned_batches = parse_json_array(row.get('assigned_batches', ''))
                
                cur.execute("""
                    INSERT INTO examinations (
                        id, title, school, description, exam_type, duration_minutes,
                        total_marks, passing_marks, questions, is_active,
                        assigned_batches, show_results_immediately,
                        randomize_questions, randomize_options, created_date,
                        updated_date, created_by_id, created_by, is_sample
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                    ) ON CONFLICT (id) DO NOTHING
                """, (
                    hex_to_uuid(row['id']),
                    row.get('title'),
                    row.get('school'),
                    row.get('description'),
                    row.get('exam_type'),
                    int(row.get('duration_minutes', 0)) if row.get('duration_minutes') else None,
                    float(row.get('total_marks')) if row.get('total_marks') and row.get('total_marks') != '' else None,
                    float(row.get('passing_marks', 0)) if row.get('passing_marks') else 0,
                    json.dumps(questions_json),
                    parse_boolean(row.get('is_active', 'true')),
                    assigned_batches,
                    parse_boolean(row.get('show_results_immediately', 'false')),
                    parse_boolean(row.get('randomize_questions', 'false')),
                    parse_boolean(row.get('randomize_options', 'false')),
                    parse_timestamp(row.get('created_date')),
                    parse_timestamp(row.get('updated_date')),
                    hex_to_uuid(row.get('created_by_id')) if row.get('created_by_id') else None,
                    row.get('created_by'),
                    parse_boolean(row.get('is_sample', 'false'))
                ))
                count += 1
            except Exception as e:
                print(f"Error importing examination {row.get('id')}: {e}")
                print(f"  Row data: {row.get('title', 'N/A')}")
                conn.rollback()
                continue
        
        conn.commit()
        print(f"Imported {count} examinations")

def import_site_settings(conn, csv_path):
    """Import site settings from CSV"""
    print("Importing site settings...")
    cur = conn.cursor()
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        count = 0
        
        for row in reader:
            try:
                cur.execute("""
                    INSERT INTO site_settings (
                        id, setting_key, setting_value, setting_type,
                        created_date, updated_date, created_by_id, created_by, is_sample
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s, %s
                    ) ON CONFLICT (setting_key) DO UPDATE SET
                        setting_value = EXCLUDED.setting_value,
                        setting_type = EXCLUDED.setting_type,
                        updated_date = EXCLUDED.updated_date
                """, (
                    hex_to_uuid(row['id']),
                    row.get('setting_key'),
                    row.get('setting_value'),
                    row.get('setting_type', 'text'),
                    parse_timestamp(row.get('created_date')),
                    parse_timestamp(row.get('updated_date')),
                    hex_to_uuid(row.get('created_by_id')) if row.get('created_by_id') else None,
                    row.get('created_by'),
                    parse_boolean(row.get('is_sample', 'false'))
                ))
                count += 1
            except Exception as e:
                print(f"Error importing setting {row.get('setting_key')}: {e}")
                conn.rollback()
                continue
        
        conn.commit()
        print(f"Imported {count} site settings")

def main():
    """Main import function"""
    # Get the directory where this script is located
    script_dir = Path(__file__).parent
    database_dir = script_dir.parent.parent / 'database'
    
    # Connect to database
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        print("Connected to database successfully")
    except Exception as e:
        print(f"Error connecting to database: {e}")
        print("Please update DB_CONFIG in the script with your database credentials")
        return
    
    try:
        # Import in order (respecting foreign key dependencies)
        if os.path.exists(database_dir / 'Batch_export.csv'):
            import_batches(conn, database_dir / 'Batch_export.csv')
        
        if os.path.exists(database_dir / 'Application_export.csv'):
            import_applications(conn, database_dir / 'Application_export.csv')
        
        if os.path.exists(database_dir / 'Attendance_export.csv'):
            import_attendances(conn, database_dir / 'Attendance_export.csv')
        
        if os.path.exists(database_dir / 'Examination_export.csv'):
            import_examinations(conn, database_dir / 'Examination_export.csv')
        
        if os.path.exists(database_dir / 'SiteSettings_export.csv'):
            import_site_settings(conn, database_dir / 'SiteSettings_export.csv')
        
        print("\nImport completed successfully!")
        
    except Exception as e:
        print(f"Error during import: {e}")
        conn.rollback()
    finally:
        conn.close()
        print("Database connection closed")

if __name__ == '__main__':
    main()

