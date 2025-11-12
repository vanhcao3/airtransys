MODULE_VERSION := $(shell git describe --tags --always)

docker-push:
	docker build -t harbor.vht.vn/c4i/airtransys:dev .
	docker push harbor.vht.vn/c4i/airtransys:dev