# Existing BookNest database integration checklist

This project does not assume the schema of the existing BookNest website. The included `database/schema.sql` is for a separate local development database and contains destructive `DROP TABLE` statements. Never import it into a live/existing database.

Before integration:
1. Take a verified backup.
2. Inspect `SHOW TABLES` and `SHOW CREATE TABLE` for the existing books, categories, users/members, borrowing, return and admin tables.
3. Decide which existing table represents each entity. Do not create parallel member/book tables.
4. Map column names and enum values in the model SQL. Preserve existing primary keys and foreign keys.
5. Reuse the main site's member identity and authentication model where appropriate; never create duplicate members from the admin panel.
6. Point one API service at the central database, and authorize admin-only routes separately from member routes.
7. Test transaction isolation, inventory updates, and website availability display using a staging copy first.

The admin panel expects the fields described in `database/schema.sql`. Adapt SQL queries/controllers to the real schema before pointing it at production.
