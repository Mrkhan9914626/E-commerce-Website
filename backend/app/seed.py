"""Seed the database with initial admin user."""

from pwdlib import PasswordHash
from sqlmodel import Session, select
from app.db import engine
from app.models.admin import Admin

password_hash = PasswordHash.recommended()


def seed_admin():
    """Create default admin user if it doesn't exist."""
    with Session(engine) as session:
        existing = session.exec(select(Admin).where(Admin.username == "admin")).first()
        if existing:
            print("[OK] Admin user already exists.")
            return

        admin = Admin(
            username="admin",
            password_hash=password_hash.hash("alnoor-admin-2026"),
            must_change_password=True,
        )
        session.add(admin)
        session.commit()
        print("[OK] Admin user seeded successfully.")
        print("  Username: admin")
        print("  Password: alnoor-admin-2026")
        print("  NOTE: Change password on first login.")


def main():
    seed_admin()


if __name__ == "__main__":
    main()
