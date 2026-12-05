"""Reset the database to seed data."""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from backend.app.db import create_tables, engine, metadata, products, orders, order_items, get_engine
from sqlalchemy import text, delete, insert

SEED_FILE = Path(__file__).parent.parent / "seed" / "seed-products.json"


def seed(db_path=None):
    from backend.app import db as db_module
    if db_path:
        eng = get_engine(db_path)
        db_module.engine = eng
    else:
        eng = db_module.engine

    # Drop and recreate
    metadata.drop_all(eng)
    metadata.create_all(eng)

    data = json.loads(SEED_FILE.read_text())
    with eng.connect() as conn:
        for p in data["products"]:
            conn.execute(insert(products).values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p.get("battery"),
                price=p["price"],
                stock=p["stock"],
                description=p.get("description"),
                image=p.get("image"),
            ))
        conn.commit()
    print("Database seeded.")


if __name__ == "__main__":
    seed()
