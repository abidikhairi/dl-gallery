.PHONY: dev build test test-auth clean

dev:
	./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

build:
	./mvnw package -DskipTests

test:
	./mvnw test

test-auth:
	./mvnw test -Dtest="AuthControllerTest,AuthServiceTest"

clean:
	./mvnw clean
	rm -rf target/
