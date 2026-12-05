import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import insert


@pytest.fixture
def client(tmp_path):
    db_file = str(tmp_path / "test.db")
    os.environ["DB_PATH"] = db_file

    # Import AFTER setting env var so db.py picks it up fresh
    import importlib
    import backend.app.db as db_module
    import backend.app.main as main_module

    importlib.reload(db_module)
    importlib.reload(main_module)

    from backend.app.db import metadata, products, get_engine
    from backend.app.main import app

    eng = get_engine(db_file)
    metadata.drop_all(eng)
    metadata.create_all(eng)

    with eng.connect() as conn:
        conn.execute(insert(products).values(
            id="t01", name="Test Laptop", category="laptop",
            grade="A", battery=90, price=10_000_000, stock=5,
            description="Test", image=None,
        ))
        conn.execute(insert(products).values(
            id="t02", name="Sold Out Phone", category="dien-thoai",
            grade="B", battery=80, price=5_000_000, stock=0,
            description="Sold", image=None,
        ))
        conn.execute(insert(products).values(
            id="t03", name="Accessory", category="phu-kien",
            grade="A", battery=None, price=100_000, stock=10,
            description="Acc", image=None,
        ))
        conn.commit()

    with TestClient(app) as c:
        yield c

    del os.environ["DB_PATH"]
