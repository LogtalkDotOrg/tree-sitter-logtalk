% Protocol and category examples
%
% Demonstrating:
% - Protocol definitions with predicate indicators
% - Category definitions with relations
% - Message sending and delegation

:- protocol(comparable).

% Predicates for comparing objects
:- public(less_than/1).
:- public(equal/1).
:- public(greater_than/1).

:- end_protocol.


:- category(sortable, implements(comparable)).

% Sort a list using the comparable protocol
sort_with_compare([], []).
sort_with_compare([H|T], Sorted) :-
    partition(H, T, Less, Greater),
    sort_with_compare(Less, SortedLess),
    sort_with_compare(Greater, SortedGreater),
    append(SortedLess, [H|SortedGreater], Sorted).

% Partition a list based on comparison
partition(_, [], [], []).
partition(Pivot, [H|T], [H|Less], Greater) :-
    H::less_than(Pivot), !,
    partition(Pivot, T, Less, Greater).
partition(Pivot, [H|T], Less, [H|Greater]) :-
    partition(Pivot, T, Less, Greater).

:- end_category.
