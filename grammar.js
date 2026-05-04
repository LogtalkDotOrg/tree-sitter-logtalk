/**
 * Logtalk Grammar for Tree-sitter
 *
 * Extends ISO Prolog grammar with Logtalk-specific constructs:
 * - Message sending: Object::Message
 * - Message delegation: [Object::Message]
 * - Super calls: ^^Predicate
 * - Call in this: @Predicate
 * - External calls: {Goal}
 * - Context switching: Object<<Goal
 * - Entity definitions: object, protocol, category
 * - Entity and predicate directives
 *
 * Logtalk reference: https://logtalk.org/manuals/refman/
 */

const fields = {
  function: "function",
  operator: "operator",
};

const delimited = (open, content, close) =>
  seq(
    open,
    content,
    close,
  );

const terminated = (statement, terminator) =>
  seq(
    statement,
    terminator,
  );

const infixExpression = ($, precedence, associativity, operator, nodeType) =>
  prec[associativity](
    precedence,
    seq(
      $._term,
      field(fields.operator, alias(operator, nodeType)),
      $._term,
    ),
  );

const prefixExpression = ($, precedence, operator, nodeType) =>
  prec.right(
    precedence,
    seq(
      field(fields.operator, alias(operator, nodeType)),
      $._term,
    ),
  );

const operatorNotation = ($, includeComma = true) => {
  const controlOperators = [
    infixExpression($, 1, "left", ":-", $.binary_operator),
    infixExpression($, 96, "right", "|", $.binary_operator),
    infixExpression($, 101, "right", ";", $.semicolon),
    infixExpression($, 151, "right", /->|\*->/, $.binary_operator),
    ...(includeComma ? [infixExpression($, 201, "right", ",", $.comma)] : []),
  ];
  const unaryOperators = [
    prefixExpression($, 1, ":-", $.prefix_operator),
    prefixExpression($, 1001, "+", $.prefix_operator),
    prefixExpression($, 1001, "-", $.prefix_operator),
    prefixExpression($, 301, "\\+", $.prefix_operator),
    prefixExpression($, 1001, "\\", $.prefix_operator),
  ];
  const arithmeticOperators = [
    infixExpression($, 501, "left", /=|\\=|=\.\.|==|\\==|@<|@=<|@>|@>=|is|=:=|=\\=|<|=<|>|>=/, $.binary_operator),
    infixExpression($, 601, "right", ":", $.binary_operator),
    infixExpression($, 701, "left", /\+|\-|\/\\|\\\//, $.binary_operator),
    infixExpression($, 801, "left", /\*|\/|\/\/|rem|mod|div|<<|>>/, $.binary_operator),
    infixExpression($, 1001, "left", /\*\*|\^/, $.binary_operator),
  ];

  return choice(
    delimited("(", $._term, ")"),
    $.message_to_self,
    $.super_call,
    $.call_in_this,
    $.message_sending,
    $.context_switching_call,
    ...unaryOperators,
    ...controlOperators,
    ...arithmeticOperators,
  );
};

module.exports = grammar({
  name: "logtalk",

  extras: ($) => [$.comment, $._whitespace],

  superTypes: ($) => [
    $._term,
  ],

  conflicts: ($) => [
    [$._atomic_term, $._callable],
    [$._compound_term, $._callable],
    [$.object_identifier, $.category_identifier],
    [$.object_identifier, $.protocol_identifier, $.category_identifier],
    [$.non_negative_integer, $.number],
    [$.info_entry_value, $.operator_notation],
  ],

  rules: {
    source_file: ($) =>
      repeat(choice($.program_unit, $.source_file_directive, $.directive_term, $.clause_term, $.grammar_rule)),

    program_unit: ($) =>
      choice(
        $.object_definition,
        $.category_definition,
        $.protocol_definition,
      ),

    object_definition: ($) =>
      seq(
        ":-",
        "object",
        "(",
        $.object_identifier,
        optional(seq(",", $.object_relations)),
        ")",
        ".",
        repeat(choice($.grammar_rule, $.clause_term, $.object_directive)),
        ":-",
        "end_object",
        ".",
      ),

    protocol_definition: ($) =>
      seq(
        ":-",
        "protocol",
        "(",
        $.protocol_identifier,
        optional(seq(",", $.protocol_relations)),
        ")",
        ".",
        repeat($.protocol_directive),
        ":-",
        "end_protocol",
        ".",
      ),

    category_definition: ($) =>
      seq(
        ":-",
        "category",
        "(",
        $.category_identifier,
        optional(seq(",", $.category_relations)),
        ")",
        ".",
        repeat(choice($.grammar_rule, $.clause_term, $.category_directive)),
        ":-",
        "end_category",
        ".",
      ),

    object_relations: ($) =>
      seq(
        $.object_relation,
        repeat(seq(",", $.object_relation)),
      ),

    object_relation: ($) =>
      choice(
        seq("implements", "(", $.implemented_protocols, ")"),
        seq("imports", "(", $.imported_categories, ")"),
        seq("extends", "(", $.extended_objects, ")"),
        seq("instantiates", "(", $.instantiated_objects, ")"),
        seq("specializes", "(", $.specialized_objects, ")"),
        seq("complements", "(", $.complemented_objects, ")"),
      ),

    protocol_relations: ($) =>
      seq(
        $.protocol_relation,
        repeat(seq(",", $.protocol_relation)),
      ),

    protocol_relation: ($) =>
      choice(
        seq("extends", "(", $.extended_protocols, ")"),
      ),

    category_relations: ($) =>
      seq(
        $.category_relation,
        repeat(seq(",", $.category_relation)),
      ),

    category_relation: ($) =>
      choice(
        seq("extends", "(", $.extended_categories, ")"),
        seq("implements", "(", $.implemented_protocols, ")"),
      ),

    // Scoped entity identifiers for relations
    implemented_protocols: ($) =>
      choice(
        $.implemented_protocol,
        seq($.implemented_protocol, repeat(seq(",", $.implemented_protocol))),
      ),

    implemented_protocol: ($) =>
      choice(
        $.protocol_identifier,
        seq($.scope, "::", $.protocol_identifier),
      ),

    extended_protocols: ($) =>
      choice(
        $.extended_protocol,
        seq($.extended_protocol, repeat(seq(",", $.extended_protocol))),
      ),

    extended_protocol: ($) =>
      choice(
        $.protocol_identifier,
        seq($.scope, "::", $.protocol_identifier),
      ),

    imported_categories: ($) =>
      choice(
        $.imported_category,
        seq($.imported_category, repeat(seq(",", $.imported_category))),
      ),

    imported_category: ($) =>
      choice(
        $.category_identifier,
        seq($.scope, "::", $.category_identifier),
      ),

    extended_categories: ($) =>
      choice(
        $.extended_category,
        seq($.extended_category, repeat(seq(",", $.extended_category))),
      ),

    extended_category: ($) =>
      choice(
        $.category_identifier,
        seq($.scope, "::", $.category_identifier),
      ),

    extended_objects: ($) =>
      choice(
        $.extended_object,
        seq($.extended_object, repeat(seq(",", $.extended_object))),
      ),

    extended_object: ($) =>
      choice(
        $.object_identifier,
        seq($.scope, "::", $.object_identifier),
      ),

    instantiated_objects: ($) =>
      choice(
        $.instantiated_object,
        seq($.instantiated_object, repeat(seq(",", $.instantiated_object))),
      ),

    instantiated_object: ($) =>
      choice(
        $.object_identifier,
        seq($.scope, "::", $.object_identifier),
      ),

    specialized_objects: ($) =>
      choice(
        $.specialized_object,
        seq($.specialized_object, repeat(seq(",", $.specialized_object))),
      ),

    specialized_object: ($) =>
      choice(
        $.object_identifier,
        seq($.scope, "::", $.object_identifier),
      ),

    complemented_objects: ($) =>
      choice(
        $.object_identifier,
        seq($.object_identifier, repeat(seq(",", $.object_identifier))),
      ),

    // Base entity identifiers
    object_identifier: ($) =>
      choice(
        $.atom,
        $.compound_term,
      ),

    protocol_identifier: ($) =>
      $.atom,

    module_identifier: ($) =>
      $.atom,

    entity_identifier: ($) =>
      choice(
        $.object_identifier,
        $.protocol_identifier,
        $.category_identifier,
      ),

    category_identifier: ($) =>
      choice(
        $.atom,
        $.compound_term,
      ),

    // Scope qualifiers
    scope: ($) =>
      choice(
        "public",
        "protected",
        "private",
      ),

    source_file_directive: ($) =>
      choice(
        $.encoding_directive,
        $.set_logtalk_flag_directive,
        $.include_directive,
      ),

    conditional_compilation_directive: ($) =>
      choice(
        seq(":-", "if", "(", $._callable, ")", "."),
        seq(":-", "elif", "(", $._callable, ")", "."),
        seq(":-", "else", "."),
        seq(":-", "endif", "."),
      ),

    object_directive: ($) =>
      choice(
        $.initialization_directive,
        $.built_in_directive,
        $.threaded_directive,
        $.entity_dynamic_directive,
        $.info_entity_directive,
        $.set_logtalk_flag_directive,
        $.include_directive,
        $.uses_entity_directive,
        $.use_module_entity_directive,
        $.conditional_compilation_directive,
        $.predicate_directive,
      ),

    category_directive: ($) =>
      choice(
        $.built_in_directive,
        $.entity_dynamic_directive,
        $.info_entity_directive,
        $.set_logtalk_flag_directive,
        $.include_directive,
        $.uses_entity_directive,
        $.use_module_entity_directive,
        $.conditional_compilation_directive,
        $.predicate_directive,
      ),

    protocol_directive: ($) =>
      choice(
        $.built_in_directive,
        $.entity_dynamic_directive,
        $.info_entity_directive,
        $.set_logtalk_flag_directive,
        $.include_directive,
        $.conditional_compilation_directive,
        $.predicate_directive,
      ),

    predicate_directive: ($) =>
      choice(
        $.alias_directive,
        $.synchronized_directive,
        $.uses_directive,
        $.use_module_directive,
        $.scope_directive,
        $.mode_directive,
        $.mode_non_terminal_directive,
        $.meta_predicate_directive,
        $.meta_non_terminal_directive,
        $.info_predicate_directive,
        $.dynamic_directive,
        $.discontiguous_directive,
        $.multifile_directive,
        $.coinductive_directive,
        $.operator_directive,
      ),

    encoding_directive: ($) =>
      seq(":-", "encoding", "(", $.atom, ")", "."),

    set_logtalk_flag_directive: ($) =>
      seq(":-", "set_logtalk_flag", "(", $.atom, ",", $.nonvar, ")", "."),

    include_directive: ($) =>
      seq(":-", "include", "(", $.source_file_name, ")", "."),

    built_in_directive: ($) =>
      seq(":-", "built_in", "."),

    threaded_directive: ($) =>
      seq(":-", "threaded", "."),

    entity_dynamic_directive: ($) =>
      seq(":-", "dynamic", "."),

    info_entity_directive: ($) =>
      seq(":-", "info", "(", $.entity_info_list, ")", "."),

    uses_entity_directive: ($) =>
      seq(":-", "uses", "(", $.object_alias_list, ")", "."),

    use_module_entity_directive: ($) =>
      seq(":-", "use_module", "(", $.module_alias_list, ")", "."),

    scope_directive: ($) =>
      seq(":-", choice("public", "protected", "private"), "(", $.scope_directive_resource_term, ")", "."),

    dynamic_directive: ($) =>
      seq(":-", "dynamic", "(", $.qualified_directive_resource_term, ")", "."),

    multifile_directive: ($) =>
      seq(":-", "multifile", "(", $.qualified_directive_resource_term, ")", "."),

    discontiguous_directive: ($) =>
      seq(":-", "discontiguous", "(", $.qualified_directive_resource_term, ")", "."),

    coinductive_directive: ($) =>
      seq(
        ":-",
        "coinductive",
        "(",
        choice($.predicate_indicator_term, $.coinductive_predicate_template_term),
        ")",
        ".",
      ),

    synchronized_directive: ($) =>
      seq(":-", "synchronized", "(", $.synchronized_directive_resource_term, ")", "."),

    meta_predicate_directive: ($) =>
      seq(":-", "meta_predicate", "(", $.meta_predicate_template_term, ")", "."),

    meta_non_terminal_directive: ($) =>
      seq(":-", "meta_non_terminal", "(", $.meta_non_terminal_template_term, ")", "."),

    mode_directive: ($) =>
      seq(":-", "mode", "(", $.predicate_mode_term, ",", $.number_of_proofs, ")", "."),

    mode_non_terminal_directive: ($) =>
      seq(":-", "mode_non_terminal", "(", $.non_terminal_mode_term, ",", $.number_of_proofs, ")", "."),

    info_predicate_directive: ($) =>
      seq(
        ":-",
        "info",
        "(",
        choice($.predicate_indicator, $.non_terminal_indicator),
        ",",
        $.predicate_info_list,
        ")",
        ".",
      ),

    alias_directive: ($) =>
      seq(":-", "alias", "(", $.entity_identifier, ",", $.alias_directive_resource_list, ")", "."),

    uses_directive: ($) =>
      seq(
        ":-",
        "uses",
        "(",
        choice($.object_identifier, $.parameter_variable),
        ",",
        $.uses_directive_resource_list,
        ")",
        ".",
      ),

    use_module_directive: ($) =>
      seq(
        ":-",
        "use_module",
        "(",
        choice($.module_identifier, $.parameter_variable),
        ",",
        $.use_module_directive_resource_list,
        ")",
        ".",
      ),

    operator_directive: ($) =>
      seq(":-", "op", "(", $.integer, ",", $.associativity, ",", $.operator_term, ")", "."),

    initialization_directive: ($) =>
      seq(":-", "initialization", "(", $._callable, ")", "."),

    source_file_name: ($) =>
      choice(
        $.atom,
        $.library_source_file_name,
      ),

    library_source_file_name: ($) =>
      seq($.library_name, "(", $.atom, ")"),

    library_name: ($) =>
      $.atom,

    nonvar: ($) =>
      choice(
        $._atomic_term,
        $._compound_term,
      ),

    parameter_variable: ($) =>
      $.variable,

    entity_info_list: ($) =>
      seq("[", optional($.entity_info_sequence), "]"),

    entity_info_sequence: ($) =>
      seq($.entity_info_entry, repeat(seq(",", $.entity_info_entry))),

    entity_info_entry: ($) =>
      seq($.entity_info_item, "is", $.info_entry_value),

    entity_info_item: ($) =>
      choice(
        "comment",
        "remarks",
        "author",
        "version",
        "date",
        "copyright",
        "license",
        "parameters",
        "parnames",
        "see_also",
        $.atom,
      ),

    predicate_info_list: ($) =>
      seq("[", optional($.predicate_info_sequence), "]"),

    predicate_info_sequence: ($) =>
      seq($.predicate_info_entry, repeat(seq(",", $.predicate_info_entry))),

    predicate_info_entry: ($) =>
      seq($.predicate_info_item, "is", $.info_entry_value),

    info_entry_value: ($) =>
      prec(1202,
        choice(
          $._atomic_term,
          operatorNotation($, false),
          $.compound_term,
          $._collection_term,
          $._quoted_term,
        ),
      ),

    predicate_info_item: ($) =>
      choice(
        "comment",
        "remarks",
        "arguments",
        "argnames",
        "redefinition",
        "allocation",
        "examples",
        "exceptions",
        "see_also",
        $.atom,
      ),

    scope_directive_resource_term: ($) =>
      choice(
        $.scope_directive_resource,
        $.scope_directive_resource_sequence,
        $.scope_directive_resource_list,
      ),

    scope_directive_resource: ($) =>
      choice(
        $.predicate_indicator,
        $.non_terminal_indicator,
        $.operator,
      ),

    scope_directive_resource_sequence: ($) =>
      seq(
        "(",
        $.scope_directive_resource,
        repeat(seq(",", $.scope_directive_resource)),
        ")",
      ),

    scope_directive_resource_list: ($) =>
      seq(
        "[",
        $.scope_directive_resource,
        repeat(seq(",", $.scope_directive_resource)),
        "]",
      ),

    predicate_indicator_term: ($) =>
      choice(
        $.predicate_indicator,
        $.predicate_indicator_sequence,
        $.predicate_indicator_list,
      ),

    predicate_indicator_sequence: ($) =>
      seq(
        "(",
        $.predicate_indicator,
        repeat(seq(",", $.predicate_indicator)),
        ")",
      ),

    predicate_indicator_list: ($) =>
      seq(
        "[",
        $.predicate_indicator,
        repeat(seq(",", $.predicate_indicator)),
        "]",
      ),

    alias_directive_resource_list: ($) =>
      seq("[", $.alias_directive_resource_sequence, "]"),

    alias_directive_resource_sequence: ($) =>
      seq($.alias_directive_resource, repeat(seq(",", $.alias_directive_resource))),

    alias_directive_resource: ($) =>
      choice(
        $.predicate_indicator_alias,
        $.non_terminal_indicator_alias,
      ),

    synchronized_directive_resource_term: ($) =>
      choice(
        $.synchronized_directive_resource,
        $.synchronized_directive_resource_sequence,
        $.synchronized_directive_resource_list,
      ),

    synchronized_directive_resource: ($) =>
      choice(
        $.predicate_indicator,
        $.non_terminal_indicator,
      ),

    synchronized_directive_resource_sequence: ($) =>
      seq(
        "(",
        $.synchronized_directive_resource,
        repeat(seq(",", $.synchronized_directive_resource)),
        ")",
      ),

    synchronized_directive_resource_list: ($) =>
      seq(
        "[",
        $.synchronized_directive_resource,
        repeat(seq(",", $.synchronized_directive_resource)),
        "]",
      ),

    uses_directive_resource_list: ($) =>
      seq("[", $.uses_directive_resource_sequence, "]"),

    uses_directive_resource_sequence: ($) =>
      seq($.uses_directive_resource, repeat(seq(",", $.uses_directive_resource))),

    uses_directive_resource: ($) =>
      choice(
        $.predicate_indicator_alias,
        $.non_terminal_indicator_alias,
        $.predicate_indicator,
        $.non_terminal_indicator,
        $.predicate_template_alias,
        $.operator,
      ),

    use_module_directive_resource_list: ($) =>
      seq("[", $.use_module_directive_resource_sequence, "]"),

    use_module_directive_resource_sequence: ($) =>
      seq($.use_module_directive_resource, repeat(seq(",", $.use_module_directive_resource))),

    use_module_directive_resource: ($) =>
      choice(
        $.predicate_indicator_alias,
        $.non_terminal_indicator_alias,
        $.predicate_indicator,
        $.non_terminal_indicator,
        $.predicate_template_alias,
        $.operator,
      ),

    qualified_directive_resource_term: ($) =>
      choice(
        $.qualified_directive_resource,
        $.qualified_directive_resource_sequence,
        $.qualified_directive_resource_list,
      ),

    qualified_directive_resource_sequence: ($) =>
      seq(
        "(",
        $.qualified_directive_resource,
        repeat(seq(",", $.qualified_directive_resource)),
        ")",
      ),

    qualified_directive_resource_list: ($) =>
      seq(
        "[",
        $.qualified_directive_resource,
        repeat(seq(",", $.qualified_directive_resource)),
        "]",
      ),

    qualified_directive_resource: ($) =>
      choice(
        $.predicate_indicator,
        $.non_terminal_indicator,
        seq($.object_identifier, "::", choice($.predicate_indicator, $.non_terminal_indicator)),
        seq($.category_identifier, "::", choice($.predicate_indicator, $.non_terminal_indicator)),
        seq($.module_identifier, ":", choice($.predicate_indicator, $.non_terminal_indicator)),
      ),

    predicate_indicator_alias: ($) =>
      seq($.predicate_indicator, "as", $.predicate_indicator),

    predicate_template_alias: ($) =>
      seq($._callable, "as", $._callable),

    non_terminal_indicator_alias: ($) =>
      seq($.non_terminal_indicator, "as", $.non_terminal_indicator),

    coinductive_predicate_template_term: ($) =>
      choice(
        $.coinductive_predicate_template,
        $.coinductive_predicate_template_sequence,
        $.coinductive_predicate_template_list,
      ),

    coinductive_predicate_template_sequence: ($) =>
      seq(
        "(",
        $.coinductive_predicate_template,
        repeat(seq(",", $.coinductive_predicate_template)),
        ")",
      ),

    coinductive_predicate_template_list: ($) =>
      seq(
        "[",
        $.coinductive_predicate_template,
        repeat(seq(",", $.coinductive_predicate_template)),
        "]",
      ),

    coinductive_predicate_template: ($) =>
      seq($.atom, "(", $.coinductive_mode_terms, ")"),

    coinductive_mode_terms: ($) =>
      seq($.coinductive_mode_term, repeat(seq(",", $.coinductive_mode_term))),

    coinductive_mode_term: (_) =>
      choice("+", "-"),

    predicate_mode_term: ($) =>
      seq($.atom, "(", $.mode_terms, ")"),

    non_terminal_mode_term: ($) =>
      seq($.atom, "(", $.mode_terms, ")"),

    mode_terms: ($) =>
      seq($.mode_term, repeat(seq(",", $.mode_term))),

    mode_term: ($) =>
      prec.left(choice(
        "@",
        "+",
        "-",
        "?",
        "++",
        "--",
        seq("@", $.type),
        seq("+", $.type),
        seq("-", $.type),
        seq("?", $.type),
        seq("++", $.type),
        seq("--", $.type),
      )),

    type: ($) =>
      choice(
        $.prolog_type,
        $.logtalk_type,
        $.user_defined_type,
      ),

    prolog_type: (_) =>
      choice(
        "term",
        "nonvar",
        "var",
        "compound",
        "ground",
        "callable",
        "list",
        "atomic",
        "atom",
        "number",
        "integer",
        "float",
      ),

    logtalk_type: (_) =>
      choice(
        "object",
        "category",
        "protocol",
        "event",
      ),

    user_defined_type: ($) =>
      choice(
        $.atom_token,
        $.compound_term,
      ),

    number_of_proofs: (_) =>
      choice(
        "zero",
        "zero_or_one",
        "zero_or_more",
        "one",
        "one_or_more",
        "zero_or_error",
        "one_or_error",
        "zero_or_one_or_error",
        "zero_or_more_or_error",
        "one_or_more_or_error",
        "error",
      ),

    meta_predicate_template_term: ($) =>
      choice(
        $.meta_predicate_template,
        $.meta_predicate_template_sequence,
        $.meta_predicate_template_list,
      ),

    meta_predicate_template: ($) =>
      choice(
        seq($.object_identifier, "::", $.atom, "(", $.meta_predicate_specifiers, ")"),
        seq($.category_identifier, "::", $.atom, "(", $.meta_predicate_specifiers, ")"),
        seq($.module_identifier, ":", $.atom, "(", $.meta_predicate_specifiers, ")"),
        seq($.atom, "(", $.meta_predicate_specifiers, ")"),
      ),

    meta_predicate_template_sequence: ($) =>
      seq(
        "(",
        $.meta_predicate_template,
        repeat(seq(",", $.meta_predicate_template)),
        ")",
      ),

    meta_predicate_template_list: ($) =>
      seq(
        "[",
        $.meta_predicate_template,
        repeat(seq(",", $.meta_predicate_template)),
        "]",
      ),

    meta_predicate_specifiers: ($) =>
      seq($.meta_predicate_specifier, repeat(seq(",", $.meta_predicate_specifier))),

    meta_predicate_specifier: ($) =>
      choice(
        $.non_negative_integer,
        $.meta_predicate_closure_specifier,
        "^",
        "*",
      ),

    meta_predicate_closure_specifier: (_) =>
      token(prec(1, "::")),

    meta_non_terminal_template_term: ($) =>
      $.meta_predicate_template_term,

    non_negative_integer: ($) =>
      $.integer,

    object_alias_list: ($) =>
      seq("[", $.object_alias_sequence, "]"),

    object_alias_sequence: ($) =>
      seq($.object_alias, repeat(seq(",", $.object_alias))),

    object_alias: ($) =>
      seq($.object_identifier, "as", $.object_identifier),

    module_alias_list: ($) =>
      seq("[", $.module_alias_sequence, "]"),

    module_alias_sequence: ($) =>
      seq($.module_alias, repeat(seq(",", $.module_alias))),

    module_alias: ($) =>
      seq($.module_identifier, "as", $.module_identifier),

    operator: ($) =>
      $.operator_declaration,

    operator_declaration: ($) =>
      seq("op", "(", $.integer, ",", $.associativity, ",", $.operator_term, ")"),

    associativity: (_) =>
      choice(
        "fx",
        "fy",
        "xf",
        "yf",
        "xfx",
        "xfy",
        "yfx",
      ),

    operator_term: ($) =>
      choice(
        $.operator_name,
        $.operator_name_list,
      ),

    operator_name_list: ($) =>
      seq("[", $.operator_name_sequence, "]"),

    operator_name_sequence: ($) =>
      seq($.operator_name, repeat(seq(",", $.operator_name))),

    operator_name: ($) =>
      choice(
        $.atom,
        $.operator_symbol,
      ),

    operator_symbol: (_) =>
      /[#$&*+./:<=>?@\\^~-]+/,

    predicate_indicator: ($) =>
      seq($.atom, "/", $.number),

    non_terminal_indicator: ($) =>
      seq($.atom, "//", $.number),

    directive_head: (_) => ":-",

    end: (_) => ".",

    directive_term: ($) =>
      terminated(
        seq(
          $.directive_head,
          $._term,
        ),
        $.end,
      ),

    grammar_rule: ($) =>
      terminated(
        seq($.head, "-->", $._body),
        $.end,
      ),

    clause_term: ($) =>
      prec(1201,
        terminated(
          choice(
            $.fact,
            seq($.head, ":-", $._body),
          ),
          $.end,
        ),
      ),

    fact: ($) => $.head,

    head: ($) =>
      $._term,

    _body: ($) =>
      $.body_term,

    body_term: ($) =>
      choice(
        // Delegation is a Logtalk goal construct, not a general term.
        $.message_delegation,
        $.external_call,
        $._goal_term,
      ),

    // Logtalk-specific message sending: Object::Message
    message_sending: ($) =>
      prec.left(
        601,
        seq(
          $._term,
          "::",
          $._term,
        ),
      ),

    // Logtalk-specific message to self: ::Message
    message_to_self: ($) =>
      prec.right(601, seq("::", $._term)),

    // Logtalk-specific message delegation: [Object::Message]
    message_delegation: ($) =>
      prec(
        1002,
        seq(
          "[",
          $.message_sending,
          "]",
        ),
      ),

    // Logtalk-specific super calls: ^^Predicate
    super_call: ($) =>
      prec.right(1001, seq("^^", $._term)),

    // Logtalk-specific call in this: @Predicate
    call_in_this: ($) =>
      prec.right(1001, seq("@", $._term)),

    // Logtalk-specific external calls: {Goal}
    external_call: ($) =>
      prec.right(1101, seq("{", $._callable, "}")),

    // Logtalk-specific context switching: Object<<Goal
    context_switching_call: ($) =>
      prec.left(801, seq(
        $._term,
        "<<",
        $._term,
      )),

    _term: ($) =>
      choice($.variable_term, $._atomic_term, $._compound_term),

    _goal_term: ($) =>
      choice(
        $.variable_term,
        $._atomic_term,
        $.compound_term,
        $.operator_notation,
        $._collection_term,
        $._quoted_term,
      ),

    _atomic_term: ($) => choice($.number, $.atom),

    variable_term: ($) => $.variable,

    _quoted_term: ($) =>
      choice(
        $.double_quoted_term,
        $.back_quoted_term,
      ),

    _collection_term: ($) =>
      choice(
        $.list,
        $.curly_bracketed_notation,
      ),

    _compound_term: ($) =>
      choice(
        $.operator_notation,
        $.compound_term,
        $._collection_term,
        $._quoted_term,
      ),

    _callable: ($) => choice($.compound_term, $.atom),

    operator_notation: ($) => operatorNotation($),

    compound_term: ($) =>
      seq(
        field(fields.function, $.atom),
        "(",
        optional($.arguments),
        ")",
      ),

    arguments: ($) =>
      seq(
        $._term,
        repeat(seq(",", $._term)),
      ),

    list: ($) =>
      choice(
        $.list_with_elements,
        $.list_with_tail,
      ),

      list_or_empty_list: ($) =>
        choice(
          $.empty_list,
          $.list,
        ),

    empty_list: ($) =>
      seq("[", "]"),

    list_with_elements: ($) =>
      seq(
        "[",
        $._term,
        repeat(seq(",", $._term)),
        "]",
      ),

    list_with_tail: ($) =>
      seq(
        "[",
        $._term,
        repeat(seq(",", $._term)),
        "|",
        $._term,
        "]",
      ),

    curly_bracketed_notation: ($) =>
      seq(
        "{",
        $._term,
        "}",
      ),

    atom: ($) =>
      choice(
        $.atom_token,
        $.operator_atom,
        $.empty_curly_braces,
        $.empty_list,
      ),

    empty_curly_braces: (_) =>
      seq("{", "}"),

    atom_token: ($) =>
      choice(
        /[a-z][a-zA-Z0-9_]*/,
        /[_][a-zA-Z0-9_]*/,
        $.quoted_atom,
      ),

    quoted_atom: ($) =>
      seq(
        "'",
        repeat(
          choice(
            /[^'\\]/,
            /\\./,
          ),
        ),
        "'",
      ),

    operator_atom: ($) =>
      choice(
        "!",
        ";",
        ",",
        "|",
      ),

    variable: ($) =>
      /[A-Z_][a-zA-Z0-9_]*/,

    number: ($) =>
      choice(
        $.integer,
        $.float,
      ),

    integer: ($) =>
      /-?0'[\\]?.|-?0[bB][01]+|-?0[oO][0-7]+|-?0[xX][0-9a-fA-F]+|-?[0-9]+/,

    float: ($) =>
      /-?[0-9]+\.[0-9]+([eE][+-]?[0-9]+)?/,

    double_quoted_term: ($) =>
      seq(
        '"',
        repeat(
          choice(
            /[^"\\]/,
            /\\./,
          ),
        ),
        '"',
      ),

    back_quoted_term: ($) =>
      seq(
        "`",
        repeat(
          choice(
            /[^`\\]/,
            /\\./,
          ),
        ),
        "`",
      ),

    _whitespace: ($) => /\s+/,

    comment: (_) =>
      token(choice(
        seq("%", /[^\n]*/),
        seq(
          "/*",
          /[^*]*\*+([^/*][^*]*\*+)*/,
          "/",
        ),
      )),
  },
});
