/**
 * Minimal Logtalk Grammar for Tree-sitter
 * Start simple and build up
 */

module.exports = grammar({
  name: "logtalk",

  externals: ($) => [
    $._junk,
  ],

  extras: ($) => [$.comment, $._whitespace, $._junk],

  conflicts: ($) => [
    [$.prefix_op, $.infix_op],
  ],

  rules: {
    source_file: ($) =>
      repeat(choice($.program_unit, $.clause)),

    program_unit: ($) =>
      choice(
        $.object_definition,
      ),

    object_definition: ($) =>
      seq(
        ":-",
        "object",
        "(",
        $.atom,
        ")",
        ".",
      ),

    clause: ($) =>
      choice(
        $.fact,
        seq($.head, ":-", $._body),
      ),

    fact: ($) =>
      seq($.head, "."),

    head: ($) =>
      $.term,

    _body: ($) =>
      seq(
        $.body_term,
        repeat(seq(",", $.body_term)),
      ),

    body_term: ($) =>
      $.term,

    term: ($) =>
      choice(
        $.atom,
        $.number,
        $.variable,
        $.compound_term,
        $.list,
      ),

    compound_term: ($) =>
      seq(
        $.atom,
        "(",
        optional($.arguments),
        ")",
      ),

    arguments: ($) =>
      seq(
        $.term,
        repeat(seq(",", $.term)),
      ),

    list: ($) =>
      choice(
        $.list_with_elements,
      ),

      list_or_empty_list: ($) =>
        choice(
          $.empty_list,
          $.list,
        ),

    empty_list: ($) => "[]",

    list_with_elements: ($) =>
      seq(
        "[",
        $.term,
        repeat(seq(",", $.term)),
        "]",
      ),

    atom: ($) =>
      choice(
        $.atom_token,
        $.quoted_atom,
        $.operator_atom,
        $.empty_list,
      ),

    atom_token: ($) =>
      /[a-z][a-zA-Z0-9_]*/,

    quoted_atom: ($) =>
      seq(
        "'",
        repeat(choice(/[^'\\]/, seq("\\", /./), "''")),
        "'",
      ),

    operator_atom: ($) =>
      choice(
        ",", ".", ";", "!", "=",
      ),

    variable: ($) =>
      /[A-Z_][a-zA-Z0-9_]*/,

    number: ($) =>
      choice(
        $.integer,
        $.float,
      ),

    integer: ($) =>
      /-?[0-9]+/,

    float: ($) =>
      /-?[0-9]+\.[0-9]+/,

    infix_op: ($) =>
      choice(
        "=", "==", "\\=", "\\==",
        "<", ">", "=<", ">=",
        "=..", "is",
        ":", ".",
      ),

    prefix_op: ($) =>
      choice(
        "-", "+", "\\",
      ),

    _whitespace: ($) => /\s+/,

    comment: ($) =>
      choice(
        $.line_comment,
        $.block_comment,
      ),

    line_comment: ($) =>
      seq("%", /.*/),

    block_comment: ($) =>
      seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/"),
  },
});
