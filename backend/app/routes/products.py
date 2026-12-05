from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
from sqlalchemy import select, insert, update, delete
from ..db import get_connection, products
import uuid

router = APIRouter(prefix="/products", tags=["products"])


class ProductCreate(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: Optional[str] = None
    image: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    grade: Optional[str] = None
    battery: Optional[int] = None
    price: Optional[int] = None
    stock: Optional[int] = None
    description: Optional[str] = None
    image: Optional[str] = None


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_products(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    grade: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
):
    with get_connection() as conn:
        q = select(products)
        if search:
            q = q.where(products.c.name.ilike(f"%{search}%"))
        if category:
            q = q.where(products.c.category == category)
        if grade:
            q = q.where(products.c.grade == grade)
        if sort == "price_asc":
            q = q.order_by(products.c.price.asc())
        elif sort == "price_desc":
            q = q.order_by(products.c.price.desc())
        elif sort == "battery_asc":
            q = q.order_by(products.c.battery.asc())
        elif sort == "battery_desc":
            q = q.order_by(products.c.battery.desc())
        rows = conn.execute(q).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/{product_id}")
def get_product(product_id: str):
    with get_connection() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Not found")
    return row_to_dict(row)


@router.post("", status_code=201)
def create_product(body: ProductCreate):
    new_id = "p" + uuid.uuid4().hex[:8]
    data = body.model_dump()
    data["id"] = new_id
    with get_connection() as conn:
        conn.execute(insert(products).values(**data))
        conn.commit()
    return {**data}


@router.put("/{product_id}")
def update_product(product_id: str, body: ProductUpdate):
    # exclude_unset=False so that explicitly-sent nulls (battery=null, image=null) are written
    data = body.model_dump()
    if not data:
        raise HTTPException(status_code=400, detail="No fields to update")
    with get_connection() as conn:
        result = conn.execute(update(products).where(products.c.id == product_id).values(**data))
        conn.commit()
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Not found")
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
    return row_to_dict(row)


@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: str):
    with get_connection() as conn:
        result = conn.execute(delete(products).where(products.c.id == product_id))
        conn.commit()
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Not found")
