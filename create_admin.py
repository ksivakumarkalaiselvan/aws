import sqlite3, bcrypt, os

db_path = os.path.join('backend', 'grievance.db')
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Admin credentials
name = 'Test Admin'
email = 'admin@test.com'
password = 'admin123'
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

# Insert if not exists
cursor.execute("SELECT id FROM users WHERE email=?", (email,))
if not cursor.fetchone():
    cursor.execute("INSERT INTO users (name, email, password, role, department) VALUES (?, ?, ?, 'admin', 'IT')", 
                   (name, email, hashed))
    conn.commit()
    print(f"Admin {email} created successfully.")
else:
    print(f"Admin {email} already exists.")

conn.close()
