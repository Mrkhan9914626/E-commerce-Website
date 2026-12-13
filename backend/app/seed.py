"""Seed the database with initial admin user and sample reviews."""

import os
import sys

from pwdlib import PasswordHash
from sqlmodel import Session, select
from app.db import engine
from app.models.admin import Admin
from app.models.review import Review

password_hash = PasswordHash.recommended()

SAMPLE_REVIEWS = [
    {
        "customer_name": "Ahmed Hassan",
        "rating": 5,
        "title": "Absolutely exquisite",
        "content": "I've been a customer for years and the quality never disappoints. Oud Al-Noor is the most beautiful fragrance I've ever worn. The longevity is incredible — a single spray lasts all day.",
    },
    {
        "customer_name": "Fatima Zafar",
        "rating": 5,
        "title": "True Arabian luxury",
        "content": "Gifted the Royal Attar set to my husband and he hasn't worn anything else since. The packaging alone is a work of art. Worth every rupee.",
    },
    {
        "customer_name": "Omar Rahim",
        "rating": 4,
        "title": "Beautiful scents, fast delivery",
        "content": "Ordered on a Monday and it arrived Wednesday in perfect condition. The Mishal perfume has a warm, woody depth that's hard to find elsewhere. Will definitely order again.",
    },
    {
        "customer_name": "Zainab Ali",
        "rating": 5,
        "title": "The real deal",
        "content": "So many places sell diluted attars but Al-Noor is genuine. You can smell the quality the moment you open the bottle. Pure ingredients make all the difference.",
    },
    {
        "customer_name": "Bilal Khan",
        "rating": 5,
        "title": "Cash on delivery made my day",
        "content": "I'm always hesitant ordering online but the cash-on-delivery option made it stress-free. The perfume exceeded my expectations. My new go-to shop for fragrances.",
    },
    {
        "customer_name": "Sana Mir",
        "rating": 5,
        "title": "Incredible craftsmanship",
        "content": "You can tell every bottle is made with care. The scent profile is complex but not overwhelming — perfect for both day and evening wear. Received so many compliments.",
    },
]


def seed_admin():
    """Create the initial admin user if it doesn't exist.

    The password comes from ADMIN_INITIAL_PASSWORD so it is never committed to
    the repository. The account is flagged must_change_password, which the API
    enforces on every admin route until a new password is set.
    """
    initial_password = os.environ.get("ADMIN_INITIAL_PASSWORD", "")
    if len(initial_password) < 12:
        print(
            "[ERROR] Set ADMIN_INITIAL_PASSWORD to at least 12 characters "
            "before seeding.\n"
            '        e.g. ADMIN_INITIAL_PASSWORD="$(openssl rand -base64 18)" '
            "python -m app.seed",
            file=sys.stderr,
        )
        raise SystemExit(1)

    with Session(engine) as session:
        existing = session.exec(select(Admin).where(Admin.username == "admin")).first()
        if existing:
            print("[OK] Admin user already exists.")
            return

        admin = Admin(
            username="admin",
            password_hash=password_hash.hash(initial_password),
            must_change_password=True,
        )
        session.add(admin)
        session.commit()
        print("[OK] Admin user seeded successfully.")
        print("  Username: admin")
        print("  Password: (the ADMIN_INITIAL_PASSWORD you supplied)")
        print("  NOTE: The admin panel stays locked until you change it.")


def seed_reviews():
    """Seed sample approved reviews if none exist."""
    with Session(engine) as session:
        existing = session.exec(select(Review).limit(1)).first()
        if existing:
            print("[OK] Reviews already exist.")
            return

        for data in SAMPLE_REVIEWS:
            review = Review(
                customer_name=data["customer_name"],
                rating=data["rating"],
                title=data["title"],
                content=data["content"],
                is_approved=True,
            )
            session.add(review)
        session.commit()
        print(f"[OK] Seeded {len(SAMPLE_REVIEWS)} sample reviews.")


def main():
    seed_admin()
    seed_reviews()


if __name__ == "__main__":
    main()
