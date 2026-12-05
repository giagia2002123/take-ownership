from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from .db import create_tables, engine, get_connection, products
from .routes.products import router as products_router
from .routes.orders import router as orders_router
from sqlalchemy import select
import json

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SEED_FILE = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
IMAGES_DIR = Path(__file__).parent.parent.parent / "seed" / "images"


@app.on_event("startup")
def startup():
    create_tables()
    # Auto-seed if empty
    with get_connection() as conn:
        count = conn.execute(select(products)).fetchall()
        if not count:
            _load_seed(conn)


def _load_seed(conn):
    data = json.loads(SEED_FILE.read_text())
    for p in data["products"]:
        conn.execute(products.insert().values(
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


app.include_router(products_router)
app.include_router(orders_router)

# Serve seed images
if IMAGES_DIR.exists():
    app.mount("/images", StaticFiles(directory=str(IMAGES_DIR)), name="images")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/categories")
def get_categories():
    data = json.loads(SEED_FILE.read_text())
    return data["categories"]


@app.get("/grades")
def get_grades():
    data = json.loads(SEED_FILE.read_text())
    return data["grades"]
