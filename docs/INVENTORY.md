# SUPABASE INVENTORY

Date: 23 Nov 2026
Project ID: `ogqkhhjnzjucqzlzsbab` (Project Name: `skool`)
PostgreSQL Engine: 17 (17.12.0.000, ga release channel, region us-east-1)

---

## 1. Existing Infrastructure Overview

### 1.1 Schemas & Extensions
- **Active Schemas**: `public`, `auth`, `storage`, `extensions`
- **Installed Extensions**: `plpgsql`, `uuid-ossp`, `pgcrypto`, `pg_stat_statements`, `pg_trgm` (available), etc.

### 1.2 Existing Tables in `public`
All existing tables currently have RLS enabled with permissive `Allow all on <table>` policies for `{anon, authenticated}`:

1. **`children`** (1 row)
   - Columns: `id` (text, default `uuid_generate_v4()`, PK), `student_id` (text, not null), `name` (text, not null), `school_name` (text, default `'Maple Ridge Elementary'`), `created_at` (timestamptz, default `now()`)
   - RLS: Enabled
   - Policies: `Allow all on children` (ALL, anon + authenticated)

2. **`parents`** (2 rows)
   - Columns: `id` (text, PK), `student_id` (text, not null), `role` (text, not null), `name` (text, not null), `display_name` (text, not null), `password` (text, default `'password'`), `created_at` (timestamptz, default `now()`)
   - RLS: Enabled
   - Policies: `Allow all on parents` (ALL, anon + authenticated)

3. **`events`** (17 rows)
   - Columns: `id` (text, PK), `student_id` (text, not null), `title` (text, not null), `summary` (text), `description` (text, not null), `category` (text, not null), `date` (date, not null), `time` (text), `location` (text), `author_name` (text, not null), `author_role` (text, not null), `author_avatar` (text), `published_at` (timestamptz, default `now()`), `response_deadline` (date, not null), `requires_acknowledgement` (bool, default true), `requires_decision` (bool, default false), `requires_tasks` (bool, default false), `requires_payment` (bool, default false), `payment_amount` (numeric, default 0.00), `payment_deadline` (date), `status` (text, default `'upcoming'`), `phase` (text, default `'Acknowledge'`), `progress_percentage` (int, default 0), `is_cancelled` (bool, default false), `created_at` (timestamptz, default `now()`), `updated_at` (timestamptz, default `now()`)
   - RLS: Enabled
   - Policies: `Allow all on events` (ALL, anon + authenticated)

4. **`event_tasks`** (11 rows)
   - Columns: `id` (text, PK), `event_id` (text, not null), `text` (text, not null), `completed` (bool, default false), `checked_by_parent_id` (text), `checked_by_parent_name` (text), `checked_at` (timestamptz)
   - RLS: Enabled
   - Policies: `Allow all on event_tasks` (ALL, anon + authenticated)

5. **`event_acknowledgements`** (19 rows)
   - Columns: `id` (text, PK), `event_id` (text, not null), `parent_id` (text, not null), `acknowledged` (bool, default false), `acknowledged_at` (timestamptz)
   - RLS: Enabled
   - Policies: `Allow all on event_acknowledgements` (ALL, anon + authenticated)

6. **`event_decisions`** (4 rows)
   - Columns: `id` (text, PK), `event_id` (text, not null), `parent_id` (text, not null), `response` (text), `decided_at` (timestamptz)
   - RLS: Enabled
   - Policies: `Allow all on event_decisions` (ALL, anon + authenticated)

7. **`event_payments`** (5 rows)
   - Columns: `id` (text, PK), `event_id` (text, not null), `amount` (numeric, not null), `paid` (bool, default false), `paid_by_parent_id` (text), `paid_by_parent_name` (text), `paid_at` (timestamptz)
   - RLS: Enabled
   - Policies: `Allow all on event_payments` (ALL, anon + authenticated)

8. **`event_completions`** (1 row)
   - Columns: `id` (text, PK), `event_id` (text, not null), `is_completed` (bool, default false), `completed_by_parent_id` (text), `completed_by_parent_name` (text), `completed_at` (timestamptz)
   - RLS: Enabled
   - Policies: `Allow all on event_completions` (ALL, anon + authenticated)

9. **`school_alerts`** (1 row)
   - Columns: `id` (text, PK), `title` (text, not null), `subtitle` (text, not null), `body` (text, not null), `date` (date, not null), `created_at` (timestamptz, default `now()`)
   - RLS: Enabled
   - Policies: `Allow all on school_alerts` (ALL, anon + authenticated)

10. **`school_alert_acknowledgements`** (2 rows)
    - Columns: `id` (text, PK), `alert_id` (text, not null), `parent_id` (text, not null), `acknowledged` (bool, default false), `acknowledged_at` (timestamptz)
    - RLS: Enabled
    - Policies: `Allow all on school_alert_acknowledgements` (ALL, anon + authenticated)

### 1.3 Routines, Triggers & Views
- **Views**: None
- **Triggers**: None
- **Functions in public**: `rls_auto_enable()` (SECURITY DEFINER, auto-enables RLS on new tables)

### 1.4 Auth Settings & Users
- Existing users in `auth.users`:
  - `a0000000-0000-0000-0000-000000000001` (`1234@school.edu`)
  - `a0000000-0000-0000-0000-000000000002` (`1234-mom@school.edu`)
- Plaintext passwords in existing `parents` table: `'password'::text` (Must NOT be reused; Stage 2 will introduce bcrypt-hashed `login_credentials`).

### 1.5 Storage, Edge Functions & Realtime
- **Storage Buckets**: 0 buckets
- **Edge Functions**: 0 deployed functions
- **Realtime Publication (`supabase_realtime`)**: 0 tables currently published
- **Migrations in Supabase**: None registered via migration tracking table

### 1.6 Advisor Linter Findings
- **Security**:
  - `anon_security_definer_function_executable` (WARN): `public.rls_auto_enable()` executable by `anon`
  - `authenticated_security_definer_function_executable` (WARN): `public.rls_auto_enable()` executable by `authenticated`
  - `auth_leaked_password_protection` (WARN): Leaked password protection disabled
- **Performance**:
  - `unindexed_foreign_keys` (INFO): 9 foreign keys without covering indexes on the prototype tables

---

## 2. Table Comparison: Already Exists vs Must Be Added

| Already exists (legacy/prototype) | Target Schema for Skool (Must be added / migrated in Stage 2) | Notes |
|---|---|---|
| None | `schools` | Holds William Hamilton Merritt Public School, address, and board default timezone |
| None | `academic_years` | Holds `2026-2027` (2026-09-01 to 2027-06-30), `is_current = true` |
| `children` (legacy prototype) | `students` | Normalized student identifier `1234`, grade 3, school reference. Keep legacy `children` untouched |
| `parents` (legacy prototype, plaintext pwd) | `parent_profiles` | UUID PK, nullable `auth_user_id`, display_name (`Blessing`/`Vime`), role (`Dad`/`Mom`). Keep legacy `parents` untouched |
| None | `student_parent_relationships` | Maps `student_id` to `parent_id` with role/relationship |
| None | `staff_members` | 12 placeholder authors with generic roles and initials |
| None | `event_templates` | ~225 reusable event templates per Appendix C2 |
| None | `event_template_tasks` | Default task checklists copied into update instances |
| None | `board_calendar_entries` | Verified DSBN elementary calendar entries (Appendix C5-A) |
| `events` (legacy prototype) | `school_updates` | Normalized event instances with deterministic `seed_key`, wall-clock time, gate support |
| `event_tasks` (legacy prototype) | `update_tasks` | Task items per update instance, no assignee field |
| `event_acknowledgements` (legacy) | `update_acknowledgements` | Per-parent immutable acknowledgement with unique `(update_id, parent_id)` |
| `event_decisions` (legacy) | `participation_responses` | Per-parent decision (`interested`/`not_interested`), supports conflict resolution |
| None | `task_completions` | Shared checklist ticks recording `completed_by_parent_id` (OD-09) |
| `event_payments` (legacy) | `payment_confirmations` | Immutable payment confirmation (shared once, OD-08) |
| `event_completions` (legacy) | `update_completions` | Immutable manual completion toggle (shared once, OD-08) |
| `school_alerts` (legacy) | `emergency_alerts` | Dynamic daily snow closure alert with `{date}` token |
| `school_alert_acknowledgements` (legacy) | `emergency_alert_acknowledgements` | Daily per-parent alert acknowledgement with `occurrence_date` |
| None | `login_credentials` | Server-only bcrypt password hashes for demo parents (`dad` / `mom`) |
| None | `login_attempts` | Rate limiting / lockout table for brute-force prevention |

**Operating Rules Compliance:**
No existing user data, tables, or policies in Supabase were modified during Stage 1. All new schema additions will be introduced in Stage 2 via numbered, safe, idempotent migrations in `supabase/migrations/`.
