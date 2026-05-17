import os
import time
import sys
from urllib.parse import urlparse

from pymongo import MongoClient

MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017')
TIMEOUT = int(os.getenv('WAIT_TIMEOUT', '60'))
INTERVAL = 2

end_time = time.time() + TIMEOUT
print(f"Waiting for MongoDB at {MONGO_URI} (timeout {TIMEOUT}s) ...")
while time.time() < end_time:
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
        client.admin.command('ping')
        print('MongoDB is available')
        sys.exit(0)
    except Exception as e:
        print('.', end='', flush=True)
        time.sleep(INTERVAL)
print('\nTimed out waiting for MongoDB')
sys.exit(1)
