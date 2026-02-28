# Settlement Math

1. Every monetary value is converted via `Math.round(amount * 100)` into integer cents to guarantee zero rounding leaks.
2. When dividing `totalCents` across `N` participants equally (`allocateEqually`), any `+1` or `-1` cent remainder is distributed sequentially across the first entries so `sum(shares) === totalCents` always holds.
3. Greedy two-pointer matching between sorted debtors (`balance < 0`) and sorted creditors (`balance > 0`) settles all net balances in at most `M - 1` transfers for `M` members.

Net sum conservation invariant: \sum(netBalances) === 0\ across every group.
