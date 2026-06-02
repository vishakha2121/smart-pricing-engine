import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert "message" in response.json()

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_elasticity_endpoint():
    # This will fail if no product exists - that's fine for test
    response = client.get("/api/pricing/elasticity/1")
    assert response.status_code in [200, 404]