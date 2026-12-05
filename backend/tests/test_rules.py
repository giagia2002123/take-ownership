from backend.app.rules import calc_shipping, calc_total, validate_stock


def test_shipping_499999():
    assert calc_shipping(499_999) == 30_000


def test_shipping_500000():
    assert calc_shipping(500_000) == 0


def test_shipping_500001():
    assert calc_shipping(500_001) == 0


def test_shipping_free_above_threshold():
    assert calc_shipping(600_000) == 0


def test_shipping_zero_subtotal():
    assert calc_shipping(0) == 30_000


def test_total_with_shipping():
    fee, total = calc_total(400_000)
    assert fee == 30_000
    assert total == 430_000


def test_total_free_shipping():
    fee, total = calc_total(500_000)
    assert fee == 0
    assert total == 500_000


def test_stock_ok():
    assert validate_stock(5, 3) is None


def test_stock_exact():
    assert validate_stock(5, 5) is None


def test_stock_zero():
    err = validate_stock(0, 1)
    assert err is not None


def test_stock_over():
    err = validate_stock(3, 5)
    assert err is not None
    assert "3" in err


def test_stock_zero_quantity():
    err = validate_stock(5, 0)
    assert err is not None


def test_stock_negative_quantity():
    err = validate_stock(5, -1)
    assert err is not None
