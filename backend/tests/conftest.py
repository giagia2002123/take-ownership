import pytest
from fastapi.testclient import TestClient
from sqlalchemy import insert
from backend.app import db as db_module
from backend.app.db import get_engine, create_tables, metadata, products, orders, order_items
from backend.app.main import app


@pytest.fixture
def client():
    eng = get_engine(":memory:")
    db_module.engine = eng
    metadata.drop_all(eng)
    metadata.create_all(eng)

    # Seed test products
    with eng.connect() as conn:
        conn.execute(insert(products).values(
            id="t01", name="Test Laptop", category="laptop",
            grade="A", battery=90, price=10_000_000, stock=5,
            description="Test", image=None
        ))
        conn.execute(insert(products).values(
            id="t02", name="Sold Out Phone", category="dien-thoai",
            grade="B", battery=80, price=5_000_000, stock=0,
            description="Sold", image=None
        ))
        conn.execute(insert(products).values(
            id="t03", name="Accessory", category="phu-kien",
            grade="A", battery=None, price=100_000, stock=10,
            description="Acc", image=None
        ))
        conn.commit()

    with TestClient(app) as c:
        yield c

    db_module.engine = get_engine()
