import json
import pytest

from app import app

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_meta(client):
    res = client.get('/api/meta')
    assert res.status_code == 200
    data = res.get_json()
    assert 'n_users' in data
    assert 'n_products' in data

def test_users(client):
    res = client.get('/api/users')
    assert res.status_code == 200
    data = res.get_json()
    assert 'users' in data

def test_popular(client):
    res = client.get('/api/recommend/popular')
    assert res.status_code == 200
    data = res.get_json()
    assert 'recommendations' in data

def test_recommend_similar(client):
    # pick a product from meta/popularity
    pop_res = client.get('/api/recommend/popular')
    prod_list = pop_res.get_json().get('recommendations', [])
    if not prod_list:
        pytest.skip('no products available')
    pid = prod_list[0]['product_id']
    res = client.post('/api/recommend/similar', json={'product_id': pid, 'top_n': 3})
    assert res.status_code == 200
    data = res.get_json()
    assert 'recommendations' in data

def test_recommend_user(client):
    users_res = client.get('/api/users')
    users = users_res.get_json().get('users', [])
    if not users:
        pytest.skip('no users available')
    uid = users[0]
    res = client.post('/api/recommend/user', json={'user_id': uid, 'top_n': 3})
    assert res.status_code == 200
    data = res.get_json()
    assert 'recommendations' in data
