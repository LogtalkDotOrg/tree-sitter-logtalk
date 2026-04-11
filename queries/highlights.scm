; Logtalk Syntax Highlighting Queries
; ====================================

; Entity definitions
(object_definition "object" @keyword)
(object_definition "end_object" @keyword)
(protocol_definition "protocol" @keyword)
(protocol_definition "end_protocol" @keyword)
(category_definition "category" @keyword)
(category_definition "end_category" @keyword)

; Directives
(scope_directive "public" @keyword)
(scope_directive "protected" @keyword)
(scope_directive "private" @keyword)
(encoding_directive "encoding" @keyword)
(dynamic_directive "dynamic" @keyword)
(entity_dynamic_directive "dynamic" @keyword)
(meta_predicate_directive "meta_predicate" @keyword)
(meta_non_terminal_directive "meta_non_terminal" @keyword)
(mode_directive "mode" @keyword)
(mode_non_terminal_directive "mode_non_terminal" @keyword)
(multifile_directive "multifile" @keyword)
(discontiguous_directive "discontiguous" @keyword)
(initialization_directive "initialization" @keyword)
(built_in_directive "built_in" @keyword)
(threaded_directive "threaded" @keyword)
(info_entity_directive "info" @keyword)
(info_predicate_directive "info" @keyword)
(entity_info_item) @property
(predicate_info_item) @property
(uses_entity_directive "uses" @keyword)
(uses_directive "uses" @keyword)
(use_module_entity_directive "use_module" @keyword)
(use_module_directive "use_module" @keyword)
(alias_directive "alias" @keyword)
(synchronized_directive "synchronized" @keyword)
(coinductive_directive "coinductive" @keyword)
(operator_directive "op" @keyword)
(set_logtalk_flag_directive "set_logtalk_flag" @keyword)
(include_directive "include" @keyword)

; Relations
(object_relation "extends" @keyword)
(object_relation "imports" @keyword)
(object_relation "implements" @keyword)
(object_relation "instantiates" @keyword)
(object_relation "specializes" @keyword)
(object_relation "complements" @keyword)
(protocol_relation "extends" @keyword)
(category_relation "extends" @keyword)
(category_relation "implements" @keyword)

; Logtalk-specific message operators
(message_sending "::" @operator)
(message_to_self "::" @operator)
(meta_predicate_closure_specifier) @operator
(super_call "^^" @operator)
(call_in_this "@" @operator)
(external_call "{" @punctuation.bracket)
(external_call "}" @punctuation.bracket)
(context_switching_call "<<" @operator)
(message_delegation "[" @punctuation.bracket)
(message_delegation "]" @punctuation.bracket)

; Comments
(comment) @comment

; Strings
(quoted_atom) @string
(double_quoted_term) @string
(back_quoted_term) @string

; Numbers
(number) @number
(integer) @number
(float) @number

; Variables
(variable) @variable

; Atoms
(atom) @constant
(atom_token) @constant

; Clauses
(compound_term function: (atom) @function)
(head (atom) @function)

; Operators
(binary_operator) @operator
(prefix_operator) @operator
(semicolon) @operator
(comma) @operator

; Punctuation
"." @punctuation.delimiter
"," @punctuation.delimiter
"|" @punctuation.delimiter
"(" @punctuation.bracket
")" @punctuation.bracket
"[" @punctuation.bracket
"]" @punctuation.bracket
"{" @punctuation.bracket
"}" @punctuation.bracket

; Control structures
";" @keyword
"!" @keyword
