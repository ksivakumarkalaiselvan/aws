import sqlite3
import bcrypt
import os

# Database Path
DB_PATH = os.path.join(os.path.dirname(__file__), "grievance.db")

def get_password_hash(password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def reset_db():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    try:
        # Delete all records from tables
        print("Clearing responses...")
        cursor.execute("DELETE FROM responses")
        
        print("Clearing complaints...")
        cursor.execute("DELETE FROM complaints")
        
        print("Clearing users...")
        cursor.execute("DELETE FROM users")

        # Reset autoincrement sequences (only if they exist)
        try:
            cursor.execute("DELETE FROM sqlite_sequence WHERE name IN ('users', 'complaints', 'responses')")
        except sqlite3.OperationalError:
            print("sqlite_sequence table not present, skipping sequence reset.")
        
        print("Seeding Admin accounts...")
        
        admins = [
            ("Rockstar", "krockstar986380@mail.com", "rockstar", "Main"),
            ("Sivakumar", "sivakumar@nscet.edu", "admin123", "Academic"),
            ("Arjun", "arjun@nscet.edu", "admin123", "Hostel"),
            ("Hari", "hari@nscet.edu", "admin123", "Other")
        ]

        for name, email, password, dept in admins:
            hashed_pwd = get_password_hash(password)
            cursor.execute(
                "INSERT INTO users (name, email, password, role, department) VALUES (?, ?, ?, 'admin', ?)",
                (name, email, hashed_pwd, dept)
            )
            print(f"Created Admin: {name} ({email})")

        conn.commit()
        print("\nDatabase reset and seeding completed successfully!")

    except Exception as e:
        conn.rollback()
        print(f"Error during reset: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    reset_db()
