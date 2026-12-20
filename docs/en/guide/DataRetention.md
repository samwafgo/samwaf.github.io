# Data Retention Policy

## Overview

**System Settings -> Data Retention Policy** is the unified lifecycle console for SamWaf's databases, organized into two tabs by database:

- **Log DB (`samwaf_log`)**: Configure retention days for security events/payloads and access logs (sharing the single source of truth with **Protection Logs -> Visit Log -> Log Settings**), inspect the live DB and all archive partitions with their actual time ranges, expiry ETAs, and orphan table alerts, and trigger **Clean Expired Now** or (SQLite-only) **Compact & Reclaim Space**. Scheduled cleanup runs daily at **05:00**.
- **Stats DB (`samwaf_stats`)**: Manage preset retention policies for statistics tables (by both days and row count), with **Run Cleanup (Enabled)**, per-table **Clean Now**, and **Compact & Reclaim Space**. Scheduled cleanup runs daily at **04:30**.

<!-- Image: Data retention dual-tab console -->

---

## 1. Log DB (`samwaf_log`)

### Steps

1. Open **System Settings -> Data Retention Policy** — the **Log DB (`samwaf_log`)** tab is selected by default (you can also jump straight here from the retention bar on the Visit Log page).
2. Check the top status strip for the DB engine, current size, archive shard count, expired pending count, and the result of the most recent automatic or manual cleanup (including any skip reason or permission error).
3. Adjust the retention policy:
   - **Security Event & Payload Retention (Days)** (`delete_history_log_day`, default `180`): governs `security_event`, `event_payload`, and legacy logs. On SQLite, archive `.db` files are deleted as a whole according to the longer retention period.
   - **Access Log Retention (Days)** (`access_log_retention_days`, default `30`): governs `access_log` narrow rows and the CC threshold recommendation lookback window. On MySQL/PostgreSQL, `access_log` archive tables can expire independently ahead of security events.
4. Click **Save Policy**. If any archive partitions are already expired under the new policy, a green banner offers a one-click **Clean Expired Now** button without waiting for `05:00`.
5. Review **Archive Partitions** below (numbered and paginated, with **Live Writing** always pinned as row #1) to inspect each partition's `start ~ end` range and auto-cleanup ETA, or manually **Delete** individual historical partitions.
6. On SQLite, click **Compact & Reclaim Space** to run `checkpoint + VACUUM` on the live log DB after deleting large volumes of expired rows.

::: tip Suffixes `_02`, `_03` are split sequence numbers, not calendar days
Partitions are named by calendar month by default (e.g., `access_log_202612`). When a single month exceeds the row or size threshold, additional partitions are numbered `_02`, `_03`, and so on. Expiry is evaluated by each partition's actual **end time (`end_time`)**, and the entire table (or `.db` file) is dropped once expired.
:::

### Field Reference (Log Archive Partitions)

| Field | Description |
|-------|-------------|
| `#` | Continuous row index across pages; row #1 is always pinned to **Live Writing**. |
| Partition (Seq / Physical Name) | Human-readable period and sequence (e.g. `2026-12 (#2)`) above the underlying table or `.db` filename. |
| Data Time Range (start ~ end) | Earliest and latest timestamps stored in the partition; expiry is judged by `end`. |
| Rows | Row count recorded at split time (live count for the active partition). |
| Remaining Tiers | On MySQL/PostgreSQL, lists remaining tiers (`Access Log` / `Security Event` / `Payload` / `Legacy Log`) with expired tiers tagged in red; SQLite displays `SQLite (.db)`. |
| Auto-Cleanup Status / ETA | Shows `Active` (with estimated expiry date and days left), `Partially Expired`, or `Expired` (scheduled at 05:00 tomorrow). |
| Action | Historical partitions can be deleted manually; the live partition cannot be deleted. |

---

## 2. Stats DB (`samwaf_stats`)

As the top banner states, stats policies are **preset by the system** — you can only edit **Retain Days / Retain Rows** and the **Enabled** status. Target tables, database type, and time fields are built in and read-only.

Cleanup works on two dimensions simultaneously:

- **By time**: data older than "Retain Days" is deleted.
- **By rows**: records exceeding "Retain Rows" are deleted (keeping the newest records).

Either value can be set to `0` independently to disable that dimension.

<!-- Image: Stats DB retention policy list -->

### Steps

1. Switch to the **Stats DB (`samwaf_stats`)** tab. The top status bar shows DB engine, current size, reclaimable free space, WAL size, free disk space, **Run Cleanup (Enabled)**, and **Compact & Reclaim Space**.
2. Click **Edit** on a row to adjust **Retain Days**, **Retain Rows**, and **Enabled**, then click **Confirm** (takes effect on the next `04:30` run).
3. Click **Clean Now** on any row to clean that table immediately, or **Compact & Reclaim Space** to run SQLite `VACUUM` / PostgreSQL online `VACUUM`.

> Note: "Target Table" and "DB Type" are read-only; "Last Clean Time" shows "Never" if cleanup has not run yet.

<!-- Image: Policy edit dialog -->

### Field Reference (Stats Policies)

| Field | Description |
|-------|-------------|
| Target Table | The database table the policy applies to (preset, read-only). |
| DB Type | The database the table belongs to (`stats`, read-only). |
| Retain Days | Number of days data is kept; `0` means no day-based limit. |
| Retain Rows | Maximum number of rows kept; `0` means no row-based limit. |
| Time Field | The time column used to determine data age (preset, read-only). |
| Enabled | Whether scheduled cleanup is active for this table. |
| Last Clean Time | Time of the most recent cleanup; displays "Never" if not yet run (read-only). |
| Last Clean Rows | Number of rows deleted in the most recent cleanup (read-only). |
| Remarks | Optional description. |

---

## FAQ

- **I set log retention to 7 days, so why do `access_log_202612_02` .. `_11` still exist in MySQL?**
  1. `_02` .. `_11` are **same-month overflow sequence numbers**, not Dec 2 .. Dec 11. Check each partition's actual `start ~ end` range on the **Log DB** tab.
  2. Archive tables are dropped as a whole only when `end_time < now - retention_days`, and scheduled cleanup runs daily at `05:00`. Click **Clean Expired Now** to trigger cleanup immediately.
  3. If cleanup failed or was skipped (e.g., MySQL user lacks `DROP` privilege or a concurrent export held the log write lock), the top status bar now surfaces the exact reason.
- **On SQLite, why wasn't an archive `.db` file deleted after 7 days when Access Log retention is 7 and Security Event retention is 180?**
  Each SQLite archive file bundles all three tiers together, so the file can only be removed once the longer retention period (180 days) passes. Only live rows in `local_log.db` are pruned at 7 days.
- **What are "orphan partition tables"?**
  On MySQL/PostgreSQL, period-named partition tables that exist physically without a matching row in `share_dbs`. SamWaf automatically drops them once their calendar month ends plus the retention period, without touching unrelated tables.
- **Why are there extra stats policies after upgrading?**
  New stats tables get preset policies with **automatic cleanup off by default** so nothing deletes data without your consent.

## Update History

| Date | Applies to | Description |
| --- | --- | --- |
| 2026-12-20 | Unreleased (after v1.3.26-beta.1) / Vue2 and Vue3 frontend v1.3.370 | Upgraded to a dual-tab console for **Log DB (`samwaf_log`)** and **Stats DB (`samwaf_stats`)**; added log archive partition lifecycle table (live pinned first, index + pagination, actual time range, expiry ETA, orphan alerts), one-click **Clean Expired Now** and SQLite compaction, and fixed same-month short-retention partition sequence collisions. |
