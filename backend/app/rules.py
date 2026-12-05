"""Shipping and stock rules — single source of truth."""

SHIPPING_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000         # VND
FREE_SHIPPING = 0


def calc_shipping(subtotal: int) -> int:
    """Return shipping fee for a given subtotal."""
    return FREE_SHIPPING if subtotal >= SHIPPING_THRESHOLD else SHIPPING_FEE


def calc_total(subtotal: int) -> tuple[int, int]:
    """Return (shipping_fee, total) for a given subtotal."""
    fee = calc_shipping(subtotal)
    return fee, subtotal + fee


def validate_stock(available: int, requested: int) -> str | None:
    """Return an error string if the quantity cannot be fulfilled, else None."""
    if available <= 0:
        return "Sản phẩm đã hết hàng"
    if requested > available:
        return f"Chỉ còn {available} sản phẩm trong kho"
    if requested <= 0:
        return "Số lượng phải lớn hơn 0"
    return None
