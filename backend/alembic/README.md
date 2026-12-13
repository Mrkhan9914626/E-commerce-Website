# Database migrations

Alembic owns the schema outright — the app does not create tables at startup.
Apply everything with:

```bash
alembic upgrade head
```

## Execution order

**Revision ids are not chronological.** `002` runs *after* `003`, because the
contact-messages table had to exist before a column could be added to it, and
the two files were authored in the opposite order. Each filename correctly
starts with its own revision id; read this table, or `alembic history`, for the
real order — never the filenames sorted alphabetically.

| # | Revision | Description | File |
|---|----------|-------------|------|
| 1 | `001` | Initial database schema | `001_initial_schema.py` |
| 2 | `dd85f73da5a2` | add_reviews_table | `dd85f73da5a2_add_reviews_table.py` |
| 3 | `a2dae70145d7` | add_is_top_seller_to_products | `a2dae70145d7_add_is_top_seller_to_products.py` |
| 4 | `003` | Create contact_messages table | `003_create_contact_messages.py` |
| 5 | `002` | Add phone column to contact_messages | `002_add_phone_to_contact.py` |
| 6 | `004` | Add integrity constraints for quantities, prices and stock | `004_order_integrity_constraints.py` |
| 7 | `005` | Archive flags, stock-restore tracking, and the missing hot-path indexes | `005_archive_flags_and_indexes.py` |
| 8 | `006` | Add token_version to admins for real session revocation | `006_admin_token_version.py` |
| 9 | `007` | Convert money columns to NUMERIC(12,2) and timestamps to TIMESTAMPTZ | `007_decimal_money_and_tz_timestamps.py` |
| 10 | `008` | Move stock from products to size_variants | `008_per_variant_stock.py` |
| 11 | `009` | Restore the non-negative stock guard, lost when stock moved to variants | `009_restore_stock_check_constraint.py` |

## Notes on specific migrations

- **`004`** adds CHECK constraints and deliberately *fails* if existing rows
  violate them. Such rows would be residue from the pre-fix price and quantity
  tampering bugs; they want a human decision, not a silent rewrite.
- **`007`** converts money to `NUMERIC(12,2)` and timestamps to `TIMESTAMPTZ`.
  It is a no-op on SQLite, which cannot alter column types and is only used by
  the test suite (which builds its schema from the models directly).
- **`008`** splits a product's single stock pool across its size variants,
  distributing the total evenly and giving any remainder to the smallest size.
  The true per-size split is not recoverable from the old data, so **review the
  numbers in the admin panel after upgrading.**

## Adding a migration

```bash
alembic revision -m "short description"
```

Give the new revision the next free sequential id and set `down_revision` to
the current head, so the chain stays linear. Check with `alembic heads` — there
must only ever be one.
