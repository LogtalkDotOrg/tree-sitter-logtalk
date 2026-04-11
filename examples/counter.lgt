% Counter object example demonstrating state management
% 
% This example shows:
% - Dynamic predicates
% - Directives
% - Message sending between objects
% - Object relations

:- object(counter, extends(data_object)).

% Declare the state predicate as dynamic
:- dynamic(count/1).

% Initialize the counter
count(0).

% Get the current count
get_count(Count) :- count(Count).

% Increment the counter
increment :- 
    retract(count(C)),
    C1 is C + 1,
    assertz(count(C1)).

% Decrement the counter
decrement :-
    retract(count(C)),
    C1 is C - 1,
    assertz(count(C1)).

% Reset the counter
reset :- retract(count(_)), assertz(count(0)).

% Add an amount to the counter
add(Amount) :-
    retract(count(C)),
    NewCount is C + Amount,
    assertz(count(NewCount)).

:- end_object.
