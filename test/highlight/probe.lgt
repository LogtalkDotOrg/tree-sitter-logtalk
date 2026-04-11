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