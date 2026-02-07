# Settlement Math

1. Every monetary value is converted via \Math.round(amount * 100)\ into integer cents.
2. Remainder cents from equal division are distributed sequentially so \sum(shares) === totalCents\.
