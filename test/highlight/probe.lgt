% highlight probe comment
% <- comment

probe(Value) :-
%     ^ variable
    Value = 42.
%    ^ variable
%           ^ number

string_probe :-
    write('highlight').
%         ^ string

message_probe :-
    object::message,
%         ^ operator
    ::message,
%   ^ operator
    ^^message.
%   ^ operator

:- object(info_probe).
    :- info(test/2, [
        comment is 'A',
%       ^ property
        argnames is ['X', 'Y']
%       ^ property
    ]).
:- end_object.

:- object(meta_predicate_probe).
    :- meta_predicate(aaa(::, *)).
%                         ^^ operator
    following_term(Value) :-
        Value = 1.
%       ^ variable
:- end_object.

char_code_probe(Code) :-
    Code is 0'A,
%             ^^^ number
    Percent is 0'%,
%              ^^^ number
    Escape is 0'\n.
%             ^^^^ number

signed_number_probe(Negative, Positive) :-
    Negative is -13,
%               ^^^ number
    Positive is +13.
%               ^ operator
%                ^^ number

:- object(alias_probe).
    :- uses(queues, [new/1 as new_queue/1]).
%                     ^^^ constant
%                              ^^^^^^^^^ constant
:- end_object.