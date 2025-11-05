up:
	docker-compose up --build

build:
	docker-compose build

down:
	docker-compose down
	
clean:
	docker-compose down --remove-orphans

logs:
	docker-compose logs -f

prune:
	docker system prune -a --volumes

.PHONY: build down clean logs prune