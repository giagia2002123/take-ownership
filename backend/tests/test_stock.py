def test_place_order_reduces_stock(client):
    r = client.post("/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "a@example.com",
        "customer_address": "123 Test St",
        "items": [{"product_id": "t01", "quantity": 2}],
    })
    assert r.status_code == 201

    p = client.get("/products/t01").json()
    assert p["stock"] == 3


def test_cannot_order_sold_out(client):
    r = client.post("/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "a@example.com",
        "customer_address": "123 Test St",
        "items": [{"product_id": "t02", "quantity": 1}],
    })
    assert r.status_code == 422


def test_cannot_order_over_stock(client):
    r = client.post("/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "a@example.com",
        "customer_address": "123 Test St",
        "items": [{"product_id": "t01", "quantity": 99}],
    })
    assert r.status_code == 422


def test_cancel_restores_stock(client):
    r = client.post("/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "a@example.com",
        "customer_address": "123 Test St",
        "items": [{"product_id": "t01", "quantity": 2}],
    })
    order_id = r.json()["order_id"]

    client.patch(f"/orders/{order_id}/status", json={"status": "Cancelled"})

    p = client.get("/products/t01").json()
    assert p["stock"] == 5
