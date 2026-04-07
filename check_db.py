import sqlite3
import os

db_path = os.path.join('backend', 'grievance.db')
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check if admin exists
cursor.execute("SELECT id, name, role FROM users WHERE role='admin'")
admins = cursor.fetchall()
print(f"Admins found: {admins}")

if not admins:
    # Create an admin (password is 'admin123' for simplicity, but hashing might be needed)
    # The app seems to use plain text or a specific hash? Let's check auth.py
    pass

conn.close()
