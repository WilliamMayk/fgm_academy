# CSV Data Import Guide

## Problem
The CSV files contain Base44 hex IDs (e.g., `691e62707cd477979b29d9ce`) which are not valid PostgreSQL UUIDs. PostgreSQL expects UUIDs in the format: `550e8400-e29b-41d4-a716-446655440000`.

## Solution
Two import methods are provided:

### Method 1: Python Script (Recommended)
**Easier to use and handles all conversions automatically**

#### Prerequisites
```bash
pip install psycopg2-binary
```

#### Steps
1. **Update database credentials** in `import_csv_data.py`:
   ```python
   DB_CONFIG = {
       'host': 'localhost',
       'port': 5432,
       'database': 'fgm',  # Your database name
       'user': 'postgres',  # Your username
       'password': 'your_password'  # Your password
   }
   ```

2. **Run the script**:
   ```bash
   cd database
   python import_csv_data.py
   ```

The script will:
- Convert all hex IDs to UUIDs
- Convert boolean strings ("true"/"false") to actual booleans
- Parse dates and timestamps
- Parse JSON fields (questions, answers)
- Handle NULL values
- Import data in the correct order (respecting foreign keys)
- Create users from application data automatically

### Method 2: SQL Script
**For those who prefer SQL**

#### Steps
1. **Update file paths** in `import_data.sql` if your CSV files are in a different location
2. **Run the SQL script** in pgAdmin or psql:
   ```sql
   \i database/import_data.sql
   ```

## Import Order
Data is imported in this order to respect foreign key dependencies:
1. **Batches** (no dependencies)
2. **Applications** (creates users automatically)
3. **Attendances** (depends on users)
4. **Examinations** (depends on users)
5. **Site Settings** (depends on users)

## Important Notes

### User Passwords
⚠️ **IMPORTANT**: All imported users will have a temporary password hash. You **MUST** reset all user passwords after import!

To reset passwords, you can:
1. Use your application's password reset feature
2. Or run SQL to set new passwords (using bcrypt):
   ```sql
   -- Example: Set password for a user
   UPDATE users 
   SET password_hash = '$2b$10$YourBcryptHashHere' 
   WHERE email = 'user@example.com';
   ```

### ID Conversion
- Hex IDs are converted to UUIDs using a deterministic method
- The same hex ID will always produce the same UUID
- This preserves relationships between tables

### Data Type Conversions
- **Booleans**: "true"/"false" strings → PostgreSQL BOOLEAN
- **Dates**: ISO date strings → DATE type
- **Timestamps**: ISO timestamp strings → TIMESTAMP WITH TIME ZONE
- **JSON**: JSON strings → JSONB type
- **Arrays**: JSON array strings → TEXT[] arrays

## Troubleshooting

### Error: "invalid input syntax for type uuid"
- **Cause**: Trying to import CSV directly without conversion
- **Solution**: Use one of the import scripts provided

### Error: "relation does not exist"
- **Cause**: Tables haven't been created yet
- **Solution**: Run `database/schema.sql` first to create all tables

### Error: "foreign key constraint violation"
- **Cause**: Importing data in wrong order
- **Solution**: Use the provided scripts which handle order automatically

### Error: "duplicate key value"
- **Cause**: Data already imported
- **Solution**: Scripts use `ON CONFLICT DO NOTHING` to skip duplicates

## Verification

After import, verify the data:

```sql
-- Check counts
SELECT 'users' as table_name, COUNT(*) FROM users
UNION ALL
SELECT 'applications', COUNT(*) FROM applications
UNION ALL
SELECT 'batches', COUNT(*) FROM batches
UNION ALL
SELECT 'attendances', COUNT(*) FROM attendances
UNION ALL
SELECT 'examinations', COUNT(*) FROM examinations
UNION ALL
SELECT 'site_settings', COUNT(*) FROM site_settings;

-- Check a sample record
SELECT id, email, full_name, role, school FROM users LIMIT 5;
SELECT id, email, school, status FROM applications LIMIT 5;
```

## Next Steps

After successful import:
1. ✅ Verify data integrity
2. ⏭️ Reset all user passwords
3. ⏭️ Create admin users if needed
4. ⏭️ Test the application

