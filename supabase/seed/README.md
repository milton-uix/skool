# Demo data (William Hamilton Merritt PS, 2026-2027)

Run the files in this order in the Supabase SQL editor (each one can be run twice safely):

1. `00_core.sql` school, year, student, the two parents, staff, board calendar, the closure alert, bcrypt login records
2. `01_desc.sql` text library (temporary table, removed by step 7)
3. `02_updates_0/1/2.sql` the updates (about 210)
4. `03_tasks.sql` to-do items
5. `04_hist_setup.sql` helper
6. `05_hist_fixtures.sql` hand-made states (paid, conflict, expired, ...)
7. `06_hist_bulk.sql` realistic history for everything that already happened, then removes the helpers

What is real: board dates (DSBN elementary calendar 2026-27) and verified observance dates.
Everything else is **fictional demo content** (flag `is_demo = true`).
Demo logins: Student ID `1234`, password `dad` (Blessing) or `mom` (Vime). Replace these before any real use.
