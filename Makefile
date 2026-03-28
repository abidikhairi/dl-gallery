.PHONY: dev prod stop clean test

# ── Development ──────────────────────────────────────────────
dev:
	docker compose -f docker/dev/docker-compose.yml up --build

dev-db:
	docker compose -f docker/dev/docker-compose.yml up -d postgres

dev-server:
	cd server && make dev

dev-web:
	cd web && make dev

dev-mobile:
	cd mobile && make dev

# ── Production ───────────────────────────────────────────────
prod:
	docker compose -f docker/prod/docker-compose.yml up --build -d

prod-down:
	docker compose -f docker/prod/docker-compose.yml down

# ── Testing ──────────────────────────────────────────────────
test:
	cd server && make test

test-auth:
	cd server && make test-auth

# ── Utility ──────────────────────────────────────────────────
stop:
	docker compose -f docker/dev/docker-compose.yml down
	docker compose -f docker/prod/docker-compose.yml down

clean:
	docker compose -f docker/dev/docker-compose.yml down -v
	docker compose -f docker/prod/docker-compose.yml down -v
	cd server && make clean
	cd web && make clean

logs:
	docker compose -f docker/dev/docker-compose.yml logs -f
