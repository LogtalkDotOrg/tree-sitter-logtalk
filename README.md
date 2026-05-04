# tree-sitter-logtalk

A Tree-sitter grammar for [Logtalk](https://logtalk.org/), a declarative object-oriented logic programming language that extends and leverages the Prolog language with modern code encapsulation and code reuse mechanisms while also providing improved predicate semantics.

## Overview

This grammar implements Logtalk syntax for Tree-sitter using the Logtalk reference manual and ISO Prolog term conventions as the specification baseline.

### Logtalk-specific features supported:

- **Object definitions**: `object/2`, `end_object/0`
- **Protocol definitions**: `protocol/2`, `end_protocol/0`
- **Category definitions**: `category/2`, `end_category/0`
- **Message sending**: `Object::Message`
- **Message to self**: `::Message`
- **Message delegation**: `[Object::Message]`
- **Super calls**: `^^Predicate`
- **Call in this**: `@Predicate`
- **External calls**: `{Goal}`
- **Context switching**: `Object<<Goal`
- **Directives**: `dynamic`, `public`, `protected`, `private`, `meta_predicate`, `multifile`, `discontiguous`, `initialization`
- **Relations**: `extends`, `implements`, `imports`, `instantiates`, `specializes`, `complements`

## Project Structure

```
tree-sitter-logtalk/
├── bindings/node/
│   ├── binding.cc             # Node native module wrapper
│   ├── index.d.ts            # Type declarations for Node consumers
│   └── index.js              # Node entry point
├── binding.gyp                # Native build configuration
├── grammar.js                  # Main grammar definition
├── language.json               # Language configuration
├── queries/
│   ├── highlights.scm          # Syntax highlighting rules
│   ├── folds.scm               # Code folding rules
│   └── indents.scm             # Indentation rules
├── src/                        # Generated parser (created by tree-sitter generate)
├── test/highlight/             # Highlight tests
├── test/corpus/                # Corpus tests
├── package.json                # NPM configuration
├── tree-sitter.json            # Tree-sitter configuration
├── bindings.json               # Grammar package metadata
└── Makefile                    # Build targets
```

## Current Package Scope

This package currently ships the grammar sources, generated parser, queries, Tree-sitter metadata, and Node native bindings for JavaScript consumers.

It does not currently ship a prebuilt WebAssembly artifact.

The repository root is also the grammar root so editors and tools that expect the conventional Tree-sitter layout can compile the parser directly from this repository.

## Building

### Prerequisites

- Node.js and npm
- Tree-sitter CLI (`npm install -g tree-sitter-cli`)
- Optional: dprint for code formatting

### Build the parser

```bash
npm install
npm run generate
```

`npm install` also builds the Node native binding for the current platform.

Or using Make:

```bash
make generate
```

## Testing

Run the grammar and Node binding smoke tests:

```bash
npm test
```

This runs both the Tree-sitter corpus/highlighting tests and a small Node binding load test.

Or using Make:

```bash
make test
```

## References

- [Logtalk Documentation](https://logtalk.org/)
- [Logtalk Reference Manual](https://logtalk.org/manuals/refman/)
- [Logtalk Control Constructs](https://logtalk.org/manuals/refman/control/)
- [Tree-sitter Documentation](https://tree-sitter.github.io/tree-sitter/)

## License

MIT. The released grammar and packaged sources are distributed under the MIT license.

## Author

Paulo Moura
