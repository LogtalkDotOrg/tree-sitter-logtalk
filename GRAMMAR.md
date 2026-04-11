# Logtalk Tree-sitter Grammar Implementation

## Overview

This document describes the tree-sitter grammar implementation for Logtalk, which extends the ISO Prolog grammar with Logtalk-specific syntax elements.

## Grammar Structure

### Core Rules

#### 1. Source File Structure
The grammar recognizes three types of top-level program units:
- **Object definitions** (`object/2` to `end_object/0`)
- **Protocol definitions** (`protocol/2` to `end_protocol/0`)
- **Category definitions** (`category/2` to `end_category/0`)
- Standard Prolog clauses and directives

#### 2. Entity Definitions

**Object Definition**
```
:- object(ClassName, Relations).
    [clauses]
:- end_object.
```

**Protocol Definition**
```
:- protocol(ProtocolName, Relations).
    [predicate declarations]
:- end_protocol.
```

**Category Definition**
```
:- category(CategoryName, Relations).
    [clauses]
:- end_category.
```

### Entity Relations

Objects, protocols, and categories support relations through directives. Entity identifiers in relations can optionally be scoped with `scope :: identifier`:

| Relation | Entity Types | Purpose |
|----------|--------------|---------|
| `extends` | Object, Protocol, Category | Inheritance relationship |
| `implements` | Object, Category | Implements protocol interface |
| `imports` | Object | Imports category functionality |
| `instantiates` | Object | Instantiates class |
| `specializes` | Object | Specializes parent class |
| `complements` | Object | Complements another object |

**Scoped Entity Identifiers:**
Entity identifiers in relations can be prefixed with a scope specifier:
```prolog
:- object(my_obj,
    implements(public::my_protocol),
    imports(protected::my_category),
    extends(private::parent)).
```

Valid scopes are: `public`, `protected`, `private`

### Directives

**Scope directives:**
- `:- public(Indicators).` - Public predicates
- `:- protected(Indicators).` - Protected predicates (inherited access only)
- `:- private(Indicators).` - Private predicates

**Predicate properties:**
- `:- dynamic(Indicators).` - Dynamic predicates
- `:- multifile(Indicators).` - Multifile predicates
- `:- discontiguous(Indicators).` - Discontiguous predicates
- `:- meta_predicate(Terms).` - Meta-predicate declarations

**Other directives:**
- `:- initialization(Goal).` - Initialization goal

### Logtalk-Specific Operators

#### Message Sending (`::/2`)
Sends a message to an object:
```prolog
Object::Message
```
- `Object` must be an object identifier or variable
- `Message` is a goal/callable

Example:
```prolog
counter::increment
person::greet('John')
```

#### Message to Self (`::/1`)
Sends message to self (implicit receiver):
```prolog
::predicate(Args)
```

#### Message Delegation (`[]/1`)
Delegates a message while preserving sender context:
```prolog
[Object::Message]
```

Example:
```prolog
[logger::log(Event)]
```

#### Super Calls (`^^/1`)
Calls parent/imported predicate definitions:
```prolog
^^parent_predicate(Args)
```

Example:
```prolog
process(X) :- ^^parent_process(X), write('Done').
```

#### Call in This (`@/1`)
Calls a predicate in the current object's context:
```prolog
@local_predicate(Args)
```

Example:
```prolog
wrapper :- @internal_helper(X), process(X).
```

#### External Calls (`{}/1`)
Calls a goal in the user (Prolog) context:
```prolog
{prolog_predicate(Args)}
```

Example:
```prolog
test :- {assertz(fact(1))}, {retract(fact(X))}.
```

#### Context Switching (`<</2`)
Calls a goal within an object's execution context:
```prolog
Object<<Goal
```

Example:
```prolog
counter<<increment
```

### Terms

The grammar supports standard Prolog terms:

1. **Atoms**: lowercase start or quoted
   - `atom`
   - `'Quoted Atom'`

2. **Variables**: uppercase or underscore start
   - `Variable`
   - `_`
   - `_Name`

3. **Numbers**: integers and floats
   - `42`
   - `3.14`
   - `0xFF` (hex)
   - `0b1010` (binary)
   - `0o755` (octal)

4. **Compound Terms**: functor with arguments
   - `functor(arg1, arg2)`
   - `'.'(Head, Tail)`

5. **Lists**:
   - `[]` (empty)
   - `[1, 2, 3]` (with elements)
   - `[H|T]` (with tail)
   - `[1, 2|Rest]` (mixed)

6. **Curly Braces**:
   - `{}` (empty)
   - `{Goal1, Goal2}` (goal collection)
   - `{term}` (term wrapper)

### Operators

#### Standard Prolog Operators
- **Arithmetic**: `+`, `-`, `*`, `/`, `//`, `mod`, `**`, `^`
- **Comparison**: `<`, `=<`, `>`, `>=`, `=:=`, `=\=`, `@<`, `@=<`, `@>`, `@>=`
- **Unification**: `=`, `\=`, `==`, `\==`, `=..`
- **Control**: `,`, `;`, `->`, `!`
- **Bitwise**: `/\`, `\/`, `<<`, `>>`

#### Logtalk Message Operators
- `::` - Message sending
- `^^` - Super call
- `@` - Call in this
- `<<` - Context switching
- `[]` - Message delegation

### Comments

Two comment styles are supported:
- **Line comments**: `% comment to end of line`
- **Block comments**: `/* comment block */`

## Query Files

### highlights.scm
Defines syntax highlighting patterns for Logtalk:
- Entity definitions
- Directives
- Message operators
- Comments, strings, numbers
- Variables and atoms
- Control structures

### folds.scm
Defines code folding regions:
- Entity definitions
- Clauses
- Compound terms
- Lists and curly braces

### indents.scm
Defines indentation rules:
- Increase indent for entity definitions, clauses
- Decrease indent at entity ends

## Test Corpus

The test corpus (`tests/corpus/logtalk.txt`) contains examples covering:
- Simple object definitions
- Objects with relations
- Message sending
- Message delegation
- Super calls
- External calls
- Context switching
- Protocol definitions
- Category definitions
- Various directives

Each test includes:
1. **Input code** - Example Logtalk source
2. **Expected tree** - Tree-sitter parse tree representation

## Building the Grammar

### Generate Parser
```bash
npm install
npm run generate
```

### Run Tests
```bash
npm test
```

### Format Code
```bash
npm run format
```

## Key Implementation Details

### Conflicts Resolution

The grammar declares conflicts for:
1. **Atomic terms vs callable terms**
   - `[$._atomic_term, $._callable]`
   - Needed because callable terms overlap with atom-shaped terms.
2. **Compound terms vs callable terms**
   - `[$._compound_term, $._callable]`
   - Needed because callable terms also overlap with compound-term syntax.
3. **Overlapping entity identifier forms**
   - `[$.object_identifier, $.category_identifier]`
   - `[$.object_identifier, $.protocol_identifier, $.category_identifier]`
   - Needed because object, category, and protocol identifiers intentionally reuse overlapping atom/compound syntax in directives and relations.
4. **Non-negative integers vs general numbers**
   - `[$.non_negative_integer, $.number]`
   - Needed for meta-predicate templates where non-negative integers are a distinct syntactic role.
5. **`nonvar` vs general terms**
   - `[$.nonvar, $._term]`
   - Needed in directive value lists such as `info/1`, `info/2`, and `set_logtalk_flag/2`.

Other ambiguities, including prefix/infix operator parsing, atom-vs-operator parsing, message-sending forms, and external-call-vs-curly-brace parsing, are currently handled by the Prolog-first rule structure and operator precedence rules rather than explicit Tree-sitter `conflicts` declarations.

### Inline Rules

Certain rules are marked as inline to reduce tree complexity:
- Whitespace handling
- Token atoms
- Number representations
- Goal definitions

### Precedence

Logtalk operators use precedence declarations to ensure correct parsing of complex expressions, particularly around message sending operators which have specific precedence requirements.

## Extension Points

To extend this grammar with additional Logtalk features:

1. **Add new directives**: Add rules to `public_directive`, `protected_directive`, etc.
2. **Add new operators**: Define in operator rules with appropriate precedence
3. **Add language constructs**: Create new entity types by extending `program_unit`
4. **Add query patterns**: Extend `.scm` query files for highlighting/indentation

## References

- [Logtalk Official Documentation](https://logtalk.org/)
- [Logtalk Reference Manual](https://logtalk.org/manuals/refman/)
- [Logtalk Control Constructs](https://logtalk.org/manuals/refman/control/)
- [Tree-sitter Documentation](https://tree-sitter.github.io/tree-sitter/)
- [ISO Prolog Standard (Part 1)](https://annas-archive.org/md5/2ab8eeb4b91b6c75ccb9f80a8cc446e4)
