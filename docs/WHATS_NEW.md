# What this version does

## Works (checked on the live database and by 28 automated tests)
- **Login**: Student ID + password checked on the server (bcrypt, rate-limited, every attempt logged). "Invalid Credentials" only when the server says no. No password or parent record is stored in the browser.
- **Calendar**: real month grid, tap a day, list and calendar follow each other, swipe left/right, Today button, scroll down turns the month into a week, only the handle opens it again.
- **Updates**: search, seven one-at-a-time filters (selected chip jumps left), counts from the database, every date listed.
- **15-day limit** (your rule): if a parent has a past update they have not acknowledged, they only see updates up to 15 days after the last update they acknowledged; the hint "Acknowledge the oldest updates to see more" appears at the end and jumps to the oldest one. Limits are per parent. Calendar days beyond the limit cannot be selected.
- **Event details**: Acknowledge (cannot be undone), to-do ticks (only the person who ticked can untick), Yes/No answers (editable until payment or expiry), red "Decisions Differ" notice, Pay now (after both acknowledged + both Yes + all to-dos), Mark as complete (either parent, final), expired layout with the exact conflict line, acknowledgement popup, progress strip.
- **Closure alert**: expanded popup on the first open of each day (only "I Acknowledge" closes it), compact bar afterwards (under the header; above the header on detail screens), separate for each parent. Today's updates count as expired while the alert is active.
- **Live**: what one parent does appears on the other parent's screen.
- **Animations**: screen slides, strip slide-in, completion row slide-up, popups, progress bar and status tag glide, press feedback; reduced-motion respected.
- **Security**: only the app's own functions can change anything; old prototype tables locked (rows kept); plain-text passwords removed; seed files for the invented alerts removed.

## Not done / needs you
- Turn off **public sign-ups** and consider **leaked-password protection** in Supabase Auth settings (cannot be changed from here).
- Demo passwords `dad` / `mom` are fine for a prototype only.
- Real closure alerts need an official source (none connected).
- Update templates catalogue (`event_templates`) and the generator for next year exist but are not filled with the full catalogue.
- Not tested on a real Android phone: scrolling feel, swipe thresholds, animation smoothness need your eyes.
