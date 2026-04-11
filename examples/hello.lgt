% Simple object example for testing the Logtalk grammar
%
% This example demonstrates basic Logtalk syntax including:
% - Object definition
% - Clauses and facts
% - Message sending
% - Basic predicates

:- object(hello).

% A simple predicate that writes "Hello, World!"
hello :- write('Hello, World!'), nl.

% A predicate that greets a person
greet(Person) :- write('Hello, '), write(Person), write('!'), nl.

% A predicate that adds two numbers
add(X, Y, Sum) :- Sum is X + Y.

% A predicate that reverses a list
reverse_list([], []).
reverse_list([H|T], R) :- reverse_list(T, Reversed), append(Reversed, [H], R).

:- end_object.
