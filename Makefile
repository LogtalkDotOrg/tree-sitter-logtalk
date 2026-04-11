.PHONY: all clean test generate build help

GRAMMAR_DIR := grammars/logtalk

help:
	@echo "tree-sitter-logtalk build targets:"
	@echo "  make generate  - Generate parser from grammar"
	@echo "  make test      - Run corpus tests"
	@echo "  make build     - Generate parser (alias for generate)"
	@echo "  make clean     - Remove generated files"
	@echo "  make all       - Generate and test"
	@echo "  make format    - Format grammar with dprint"

all: generate test

generate:
	npm run generate

test:
	npm test

build: generate

format:
	npm run format

clean:
	rm -rf $(GRAMMAR_DIR)/src/
