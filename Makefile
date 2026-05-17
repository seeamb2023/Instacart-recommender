# Makefile for common commands

.PHONY: install-backend train seed run-backend run-frontend docker-up verify

install-backend:
	python -m pip install -r backend/requirements.txt

train:
	python ml/train_model.py

train-quick:
	python ml/train_model.py --quick

seed:
	cd backend && python mongo_db.py

run-backend:
	cd backend && python app.py

run-frontend:
	cd frontend && npm install && npm run dev

verify:
	python verify_setup.py

docker-up:
	docker compose up --build

docker-down:
	docker compose down
