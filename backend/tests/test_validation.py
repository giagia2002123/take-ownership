GOOD = {
    "customer_name": "Test",
    "customer_phone": "0901234567",
    "customer_email": "a@b.com",
    "customer_address": "123 St",
    "items": [{"product_id": "t01", "quantity": 1}],
}


def post(client, patch):
    body = {**GOOD, **patch}
    return client.post("/orders", json=body)


def test_valid_order_accepted(client):
    assert post(client, {}).status_code == 201


def test_bad_phone_rejected(client):
    assert post(client, {"customer_phone": "1234567890"}).status_code == 422


def test_short_phone_rejected(client):
    assert post(client, {"customer_phone": "090123456"}).status_code == 422


def test_bad_email_rejected(client):
    assert post(client, {"customer_email": "notanemail"}).status_code == 422


def test_empty_name_rejected(client):
    assert post(client, {"customer_name": "  "}).status_code == 422


def test_empty_address_rejected(client):
    assert post(client, {"customer_address": ""}).status_code == 422
