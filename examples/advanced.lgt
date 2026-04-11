% Advanced Logtalk features
%
% Demonstrating:
% - Message sending with :: operator
% - Message delegation with []
% - Super calls with ^^
% - Call in this with @
% - External calls with {}
% - Context switching with <<

:- object(advanced_demo).

% Demo of message sending
test_message_sending :-
    Object = some_object,
    Object::method(X),
    write('Result: '), write(X), nl.

% Demo of message delegation
test_delegation :-
    [obj::process(Data)],
    write('Message delegated'), nl.

% Demo of super calls (inherited predicates)
test_super_call :-
    ^^parent_method(X),
    write('Super call result: '), write(X), nl.

% Demo of call in this
test_call_in_this :-
    @local_predicate(Y),
    write('Local call: '), write(Y), nl.

% Demo of external calls
test_external :-
    {assertz(temp_fact(hello))},
    {temp_fact(X)},
    write('External call: '), write(X), nl.

% Demo of context switching
test_context_switching :-
    some_obj<<member(Item, [1, 2, 3]),
    write('Context switched: '), write(Item), nl.

% Demonstration of lambda expressions
test_lambda :-
    call({X}/[Y]>>(Y is X + 1), 5, Result),
    write('Lambda result: '), write(Result), nl.

% Private local predicate for testing call in this
:- private(local_predicate/1).
local_predicate(local_value).

:- end_object.
