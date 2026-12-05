from fastapi import APIRouter
from sqlalchemy import select, func
from ..db import get_connection, orders, products

router = APIRouter(prefix="/overview", tags=["overview"])


@router.get("")
def get_overview():
    with get_connection() as conn:
        # Revenue = sum of totals for non-cancelled orders
        rev_row = conn.execute(
            select(func.coalesce(func.sum(orders.c.total), 0))
            .where(orders.c.status != "Cancelled")
        ).fetchone()
        revenue = rev_row[0] if rev_row else 0

        # Order count (non-cancelled)
        count_row = conn.execute(
            select(func.count()).select_from(orders)
            .where(orders.c.status != "Cancelled")
        ).fetchone()
        order_count = count_row[0] if count_row else 0

        # Low stock: stock <= 3 (includes 0)
        low_rows = conn.execute(
            select(products).where(products.c.stock <= 3).order_by(products.c.stock.asc())
        ).fetchall()
        low_stock = [dict(r._mapping) for r in low_rows]

    return {"revenue": revenue, "order_count": order_count, "low_stock": low_stock}
