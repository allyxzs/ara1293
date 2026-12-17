.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1293 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1293 demo

grafico:
	./bin/ara1293 grafico > assets/grafico.svg

serve:
	./bin/ara1293 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1293 grafico > .grafico-check.svg
	diff assets/grafico.svg .grafico-check.svg
	rm -f .grafico-check.svg
	./bin/ara1293 demo > /dev/null
	./bin/ara1293 plan exemplo/plano.json > /dev/null

clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__ .grafico-check.svg
