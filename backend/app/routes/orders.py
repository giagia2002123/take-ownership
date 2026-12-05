from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from sqlalchemy import select, insert, update
from ..db import get_connection, products, orders, order_items
from ..rules import calc_total, validate_stock
import uuid, datetime, random, string

import re

router = APIRouter(prefix="/orders", tags=["orders"])

PHONE_RE = re.compile(r'^0[0-9]{9}$')
EMAIL_RE = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')


class OrderItem(BaseModel):
    product_id: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: List[OrderItem]


def gen_code():
    return "TO-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=8))


def row_to_dict(row):
    return dict(row._mapping)


@router.post("", status_code=201)
def create_order(body: OrderCreate):
    # Validate required fields
    if not body.customer_name.strip():
        raise HTTPException(status_code=422, detail="Name is required")
    if not PHONE_RE.match(body.customer_phone.strip()):
        raise HTTPException(status_code=422, detail="Phone must be 10 digits starting with 0")
    if not EMAIL_RE.match(body.customer_email.strip()):
        raise HTTPException(status_code=422, detail="Invalid email address")
    if not body.customer_address.strip():
        raise HTTPException(status_code=422, detail="Address is required")
    with get_connection() as conn:
        # Validate & compute subtotal
        subtotal = 0
        resolved = []
        for item in body.items:
            row = conn.execute(select(products).where(products.c.id == item.product_id)).fetchone()
            if not row:
                raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
            p = row_to_dict(row)
            err = validate_stock(p["stock"], item.quantity)
            if err:
                raise HTTPException(status_code=422, detail=err)
            subtotal += p["price"] * item.quantity
            resolved.append((p, item.quantity))

        shipping_fee, total = calc_total(subtotal)
        order_id = uuid.uuid4().hex
        code = gen_code()
        now = datetime.datetime.now(datetime.UTC).isoformat()

        conn.execute(insert(orders).values(
            id=order_id,
            code=code,
            customer_name=body.customer_name,
            customer_phone=body.customer_phone,
            customer_email=body.customer_email,
            customer_address=body.customer_address,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
            created_at=now,
        ))

        for p, qty in resolved:
            conn.execute(insert(order_items).values(
                order_id=order_id,
                product_id=p["id"],
                product_name=p["name"],
                quantity=qty,
                unit_price=p["price"],
            ))
            # Deduct stock
            conn.execute(
                update(products)
                .where(products.c.id == p["id"])
                .values(stock=p["stock"] - qty)
            )

        conn.commit()

    return {"code": code, "total": total, "order_id": order_id}


@router.get("")
def list_orders():
    with get_connection() as conn:
        rows = conn.execute(select(orders).order_by(orders.c.created_at.desc())).fetchall()
        result = []
        for row in rows:
            o = row_to_dict(row)
            items = conn.execute(
                select(order_items).where(order_items.c.order_id == o["id"])
            ).fetchall()
            o["items"] = [row_to_dict(i) for i in items]
            result.append(o)
    return result


@router.get("/{order_id}")
def get_order(order_id: str):
    with get_connection() as conn:
        row = conn.execute(select(orders).where(orders.c.id == order_id)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Not found")
        o = row_to_dict(row)
        items = conn.execute(
            select(order_items).where(order_items.c.order_id == order_id)
        ).fetchall()
        o["items"] = [row_to_dict(i) for i in items]
    return o


@router.patch("/{order_id}/status")
def update_order_status(order_id: str, body: dict):
    new_status = body.get("status")
    valid = ["New", "Shipping", "Completed", "Cancelled"]
    if new_status not in valid:
        raise HTTPException(status_code=400, detail="Invalid status")

    with get_connection() as conn:
        row = conn.execute(select(orders).where(orders.c.id == order_id)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Not found")
        o = row_to_dict(row)
        old_status = o["status"]

        conn.execute(update(orders).where(orders.c.id == order_id).values(status=new_status))

        # Restore stock if cancelling
        if new_status == "Cancelled" and old_status != "Cancelled":
            items = conn.execute(
                select(order_items).where(order_items.c.order_id == order_id)
            ).fetchall()
            for item in items:
                i = row_to_dict(item)
                prod_row = conn.execute(
                    select(products).where(products.c.id == i["product_id"])
                ).fetchone()
                if prod_row:
                    p = row_to_dict(prod_row)
                    conn.execute(
                        update(products)
                        .where(products.c.id == i["product_id"])
                        .values(stock=p["stock"] + i["quantity"])
                    )

        conn.commit()
        updated = conn.execute(select(orders).where(orders.c.id == order_id)).fetchone()
    return row_to_dict(updated)
