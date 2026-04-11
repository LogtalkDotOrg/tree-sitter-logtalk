#!/bin/bash

# Extract all $ references from logtalk grammar
grep -oE '\$\._?[a-z_][a-z0-9_]*' grammars/logtalk/grammar.js | sed 's/\$//' | sort -u > refs.txt

# Extract all defined rules
grep -oE '^\s+([a-z_][a-z0-9_]*?):\s*\(\$\)' grammars/logtalk/grammar.js | sed 's/^[[:space:]]*//; s/:.*//' | sort -u > defs.txt

# Find undefined
comm -23 refs.txt defs.txt
