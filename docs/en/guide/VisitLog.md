# Visit Log

## Overview

The Visit Log page records every **raw access request** that passes through the WAF. Whether allowed, blocked or forbidden, each request is logged individually, so you can search single accesses by many conditions — time, website, source IP, rule, status code and more — and drill into the full access detail.

> Note: The Visit Log shows accesses **per request**. To view attacks aggregated **by source IP** with the rules they triggered, use the "Risk Log" instead.

::: tip Want to know what is blocking a given IP right now?
IPs in the list are clickable — one click opens **IP Policy Match Lookup**, which checks the allow/block lists, IP groups, threat intelligence, every ban record and the CDN origin ranges in one go, and lets you allowlist or blocklist the IP on the spot. See [IP Policy Match Lookup](./IPLookup.md).
:::

The page has three parts: a collapsible **Log Settings** area, a **Search/Filter** area, and the **access record list**. Above the list you can switch between the **Access Log** and **Security Events** views.

::: tip Logs are stored in tiers
- **Security events**: requests that hit a rule or were blocked, kept together with their full payload; retention follows "Delete History Log (days)".
- **Access log**: every recorded request also writes one narrow row (no payload), with its own retention set by "Access log retention days", 30 by default.

A security event writes a narrow row as well, so the Access Log view shows all recorded traffic while the Security Events
view shows the rule-matching subset of it. Payloads are kept only for security events (plus watchlist captures and
sampled requests), so the detail of an ordinary request states that no payload was retained.
:::

<!-- Image: Visit Log page with log settings, search area and record list -->

## Steps

### 1. Switch the View

**Access Log / Security Events** at the top left of the list are two different data views:

- **Access Log**: every recorded request (narrow rows), for overall traffic and the complete behaviour of one IP.
- **Security Events**: the subset that hit a rule or was blocked, carrying full payloads, for attack triage.

Switching re-runs the current query. Two things to note: the full-text **Request** (Header) filter exists only in the
**Security Events** view and is dropped automatically when you switch to the Access Log view, where the
**User-Agent** and **Referer** column filters take its place. When opened from the detail of an IP in the Risk Log,
the Access Log view is labelled **All Activity** and shows every request from that IP.

### 2. Query and Filter

Fill in the conditions in the top form as needed, click **Search** to run the query, and **Reset** to clear:

- Choose a **Website**, and enter **Access URL**, **Rule Name**, **Visit Identifier**, **Access Status**, **Response Code**, **Source IP**, **Access Date** (time range), **Access Method**, **Log Archive Database**, etc.
- **Access URL** searches for a literal substring in the stored URL. For example, `/api/login` finds records containing that path, and `page=2` finds that query-string fragment. `%`, `_`, `!` and `|` are ordinary characters. An empty value adds no filter; leading and trailing spaces are preserved, and no URL decoding is applied (`%2F` does not mean `/`). The URL is usually the original path with its query string; use **Website** to filter by domain. Combine this filter with website, time, source IP or visit identifier in either view, for live or archived logs.
- Some table columns (Identity, Visit Identifier, Header) support inline keyword filtering — type in the column header and press Enter to confirm.
- Click a column header to sort columns such as "Time Spent", "AI Score" and "Time".

### 3. View Access Details & One-Click Field Whitelisting

- Click **Details** on a row to open the full access detail page for that record (request/response, time cost, region, etc.).
- Click **Search Source IP** to immediately re-query using that row's source IP as the condition.
- When a request triggers built-in **SQLI / XSS / RCE / Directory Traversal (DIR)** detection (block, log-only, or observe mode), the detail header displays a **Detection Attribution** bar showing the matched module, location (query / form / json / header / path / raw body), field name, engine fingerprint, and a truncated masked snippet (sensitive fields such as passwords or tokens are masked as `[MASKED]`).
- When the match targets a specific parameter/field value with no protocol ambiguity, a **Whitelist Field (Path + Field)** button is shown on the right:
  1. The dialog strips the query string automatically (for example `/admin/goods/update?id=1` becomes `/admin/goods/update`). **Exact path** is selected by default (matching any `?` query parameters without accidentally matching sibling prefix paths), and **Path prefix** is also available; bare `/` site-wide whitelisting is disallowed.
  2. You can expand **Preview generated GRL rule** before saving. If an enabled `AllowField` rule already exists for the same site, path condition, and module, submitting automatically merges the new field into the existing rule instead of creating duplicates.
  3. If `rule_chain_mode=0` (the default order where custom rules run after built-in detectors), the dialog displays a warning and a checkbox to **Also switch to Rule-First mode (`rule_chain_mode = 1`)** so the exemption takes effect immediately without a restart.
  4. The rule only bypasses the selected module for that specific field on the target path — other parameters on the same request stay fully protected. Every submission is recorded in Security Audit under **Quick field whitelist**.
  5. Requests with protocol ambiguity (multiple `Content-Type` headers, malformed percent-encoding) or non-field matches (raw body, parameter keys, headers) show the attribution summary only and do not offer field-level whitelisting. For blocked requests that cannot use field-level whitelisting (such as non-standard sync clients sending raw binary without `Content-Type`), click **Quick Scoped Skip** to generate a site custom rule (`RF.Allow(...)`) that skips only selected modules (e.g. `RCE` / `SQLI` / `OWASP`) for the target method and path while keeping CC protection, IP blocklists, and access auth active.
- **Scan-tool (SCAN)** hits now also display structured attribution (location, header name, and signature; the engine skips high-entropy auth header values and enforces word boundaries on short signatures to avoid Base64/token collisions). **`OWASP:0(请求体超限)`** records replace the ineffective "View Rule" button with **Go to OWASP Tuning**, jumping directly to and highlighting `body_inspect_limit`.

<!-- Image: Visit detail page detection attribution bar and quick field whitelist dialog -->

### 4. Add a Source IP to the Block List

- Each IP in the **Source IP** column has an **Add to Block List** button; click and confirm to add that IP to the site's block list.

### 5. Export Logs

- A super administrator can click **Export Logs**, choose a time range (last 4 hours by default), tables (Access Log / Security Events, both selected) and format (JSONL by default, or CSV/encrypted SQLite), then create a background task.
- SQLite, MySQL and PostgreSQL log sources are supported. Use the same dialog to inspect, cancel, delete and download tasks as ZIPs. Downloads use single-use tickets valid for 60 seconds; artifacts are retained for 24 hours by default.
- Only metadata from `access_log` and `security_event` is included, excluding payloads and legacy `web_logs`. The `export_download` master switch must be enabled. Current list filters do not automatically restrict an export.
- See [Log Export](./LogExport.md) for format selection, partial results, manifest checks and legacy API migration.

### 6. Column Configuration

- Click **Column Config** to choose which columns to display, and **Reset Column Config** to restore the defaults. Column settings are saved in your local browser.

### 7. Log Settings (collapsible)

- Click the "Log Settings" title at the top to expand the options, then click **Save Config** to apply. You can set whether to record response payloads, record the raw request BODY, the log recording type, max payload lengths, history retention days, log-archive parameters, log persistence, batch insert, **fold repeated security events**, IP Tag storage location, the **access log mode**, **access log retention days**, the **global exclude-IP list for logging**, and more.

::: tip About "Fold repeated security events"
For security events sharing the same site + source IP + matched rule, at most **K** full records (with payload) are
stored per minute; additional events skip the detail tables. Three modes are supported:

- **Off (Store all, `0`, default)**: every detail row is persisted. If the in-memory detector observes sustained
  high-frequency repeated attacks for 3 consecutive minutes, an adaptive banner appears at the top of the **Overview
  Dashboard** and below this setting with a tier-based recommended cap (medium `20` / high `10` / burst `5` per minute)
  and estimated write savings, offering one-click apply, switch to Auto Protection, or 7-day dismiss.
- **Auto Protection (`-1`)**: stores all rows under normal traffic; automatically activates the tier cap (`20 / 10 / 5`)
  after 3 consecutive burst minutes (tightening if pressure escalates) and restores full storage after 10 quiet minutes,
  showing the active cap and folded count live below this field.
- **Fixed per-minute cap (positive integer `K`)**: always caps detail writes at `K` records per minute per source.

In all modes, folded events are still counted in visit statistics, IP tags, CC counters and ban decisions, and file
logging / Kafka export are unaffected — dashboard numbers and blocking behave exactly as before; only the number of
detail rows in the log lists shrinks.
:::

::: tip About "Access log mode"
It controls how narrow rows are written, which is a separate thing from "Log Recording Type" above:

- **Store everything** (default): every recorded request writes a narrow row, exactly as before the upgrade.
- **Sampled**: only a portion of narrow rows is kept, cutting log volume noticeably.
- **Security events only**: no narrow rows at all, only security events.

Moving away from "Store everything" costs you **CC threshold recommendations**, **AI training negative samples** and
the ability to **look back at the normal traffic of a suspicious IP** - the page shows the same warning when a
non-default mode is selected, and the CC threshold recommendation panel is greyed out in "Security events only" mode
with the reason stated. Consider changing the mode only for very busy sites or tight disks; ordinary deployments
should stay on the default.

"Access log retention days" covers narrow rows only (30 by default); security events and payloads still follow
"Delete History Log (days)".
:::

::: tip About "Global exclude-IP list for logging"
Skips logging by **source IP**, a different dimension from "Exclude URLs When Logging" in the website editor.
The per-site list lives in [Website Protection](./Host.md) as "Exclude IP When Logging", and the two lists are unioned.

- The syntax matches the block and allow lists: a single IP, CIDR (`10.0.0.0/8`), wildcard (`192.168.1.*`),
  range (`10.0.0.1-10.0.0.50`), or `group:CODE` referencing an IP group (changing the contents of the group takes
  effect immediately for every site naming it).
- Comma- or newline-separated, `#` starts a comment; a malformed pattern is rejected when saving and the offending line is named.
- Saving is enough - no restart needed.
- **Only plain requests are silenced**: security events from an excluded IP (rule hits, blocks) are still recorded.
  An office exit is often one NAT-shared address, and silencing it outright would make a real attack invisible.
- Excluded requests write no log row, are not counted in request statistics and never reach the Source & Path
  Analysis rollups, while their inbound and outbound bytes are still metered, so they remain visible on the traffic charts.

Typical use: list your office exit, monitoring probes and load-test machines.
:::

::: warning About "IP Tag storage location"
Switching from the main database to the stats database (or back) automatically merges the tags already accumulated in
the other database: counts for the same IP and tag are added up, the first-seen time keeps the earlier value and the
last-seen time the later one, and the merged rows are cleared from the source. The logs themselves are untouched.
With many tags the merge takes a while - the page shows that it is merging historical tags from the previous database
and refreshes itself when it finishes. It applies immediately on save, with no restart.
:::

::: tip About "Log Recording Type"
- **All**: every request is recorded (default).
- **Abnormal**: only non-allowed requests are recorded, which greatly reduces log volume. Note that requests which "matched a rule but were not blocked" count as security events and are still recorded even though they were allowed, including: custom-rule **allow** (`RF.Allow` / `RF.AllowAll`), custom-rule **log only** (`RF.Log`), and requests matched while the site has **Log Only Mode** enabled. This way you can still see which requests used a whitelist and what a rule under observation caught. Ordinary requests that match no rule are still not recorded in this mode.
:::

### 8. IP Extraction Issue

- Click **IP extraction issue?** to open a dialog and configure which HTTP header to extract the visitor's real IP from. Common headers like Cloudflare, X-Forwarded-For and X-Real-IP can be filled in with one click. If left empty, the connection IP is used; you can list multiple headers (comma-separated, the first non-empty one is used).

### 9. AI Training Mark (optional)

- In the Operation column, click **AI Mark** to manually correct a record's label: False Positive (Normal) / Confirm Attack (with optional attack category) / Ignore. The correction is used when exporting AI training data, and can be unmarked.

## Field Reference

### List Columns

| Field | Description |
|-------|-------------|
| Identity | The visitor identity recognized by the system; filterable inline. |
| Time Spent (ms) | Processing time of this request in milliseconds; sortable. |
| Risk Level | The risk level of this access. |
| Status | Defense result: Allow / Block / Forbid. |
| Log Only Mode | Whether the request is in "Log Only" mode (rule hits are logged, not blocked). |
| AI Score | The anomaly score from AI Intelligent Detection (0-1, higher is more suspicious). |
| Trigger Rule | The rule name hit by this access. |
| Time | When the access occurred; sortable. |
| Domain | The accessed website domain. |
| Request | The request method (GET/POST, etc.). |
| Source IP | The visitor's source IP, with an "Add to Block List" button next to it. |
| Country / Province / City | Geolocation of the source IP. |
| Visit Identifier | The unique request identifier (req_uuid); filterable inline. |
| Access URL | The URL of this request. |
| Header | The request header content; filterable inline. **Security Events view only** (payloads are stored separately, so access-log narrow rows do not carry this column). |
| User-Agent / Referer | Dedicated columns on the narrow row, filterable in both views; in the Access Log view they take the place of the full-text Request filter. |
| status | The response status code. |
| Operation | Search Source IP / Details / AI Mark. |

### Search/Filter Fields

| Field | Description |
|-------|-------------|
| Website | Filter by a specific website; searchable and clearable. |
| Access URL | Find a literal substring, up to 2048 characters. Case matching follows the database's existing rules. Narrow rows retain at most 2048 bytes of the URL, so content beyond the stored portion cannot be searched in the Access Log view. |
| Rule Name | Fuzzy search by the hit rule name. |
| Visit Identifier | Exact lookup by the unique request identifier. Once filled in, no date range or partition is needed — it is a primary-key point query (the UI automatically ignores the date and selected partition). |
| Access Status | Defense status: All / Block / Allow / Forbid. |
| Response Code | Search by HTTP response status code. |
| Source IP | Search by the visitor's source IP. |
| Access Date | Access time range (down to seconds). |
| Access Method | All / POST / GET / CONNECT / HEAD / OPTIONS / PRI. |
| Log Archive Database | "Auto" (the default) picks the partitions from the access date range; you can also lock a single partition. Each option shows the partition's time range and row count; a partition whose storage no longer exists is marked "file missing" and cannot be selected. |

## FAQ

- **The Source IP shows the proxy/CDN IP — what now?** Use **IP extraction issue?** to configure the real-IP header (e.g. Cloudflare's CF-Connecting-IP, the generic X-Forwarded-For, etc.).
- **Why is the Export button missing?** Check that the account is a super administrator and both frontend and backend are current. SQLite, MySQL and PostgreSQL are all supported. If `export_download` is off, the dialog explains how to enable it. See [Log Export](./LogExport.md).
- **What is the difference between Visit Log and Risk Log?** The Visit Log is per-request raw access records; the Risk Log aggregates attacks by source IP with their triggered rules, focusing on attack triage.
- **Why does a detail say no payload was retained?** Payloads are kept only for security events, watchlist captures and sampled requests; an ordinary request has a narrow row and nothing else. To retain payloads for a suspicious IP, add it to the watchlist on the [Risk Log](./AttackLog.md).
- **The Request filter disappeared after switching to the Access Log view.** That filter matches payload text and exists only in the Security Events view. In the Access Log view, use the User-Agent / Referer column filters instead.
- **I excluded an IP, so why does it still show up in traffic statistics?** Exclusion applies to logs and request counts; inbound and outbound bytes are metered by the engine outside the log path, so they still appear on the traffic charts. That is expected.
- **A partition shows "file missing" in the archive dropdown, or a query says some partitions were skipped.** The partition's record still exists but its archive file (an archive table on MySQL / PostgreSQL) is gone - usually because the file was deleted by hand. If the message says the file exists but contains no data, the file was replaced or emptied. All other partitions are queried as usual. Once you are sure you don't need it, delete the record under Partitions. History archive files are only ever read; queries never modify them.
- **How do I cut log volume?** Under attack, when detail writes become the bottleneck, switch "Fold repeated security events" to **Auto Protection** (full storage normally, automatic burst capping with recovery) or set a fixed cap such as **5 / 10** (counts and bans are unaffected). For everyday volume, set the access log mode to "Sampled" first, or list your office exit and probe machines in the global exclude-IP list. Use "Security events only" only when you really need the savings, accepting the loss of CC threshold recommendations and the rest.
- **A visitor shows me the identifier from the block page - how do I look it up?** Paste it into the **Visit Identifier** field; no date or partition selection is needed. Every block during a CC ban window leaves a narrow row with the rule "CC ban", so each identifier on the page maps to a queryable record. These rows keep metadata only and do not store a duplicate copy of the request payload.
- **Why does a request still return 403 after clicking "Whitelist Field (Path + Field)"?** First check whether `rule_chain_mode` is set to `1` (Rule-First mode; under the default `0`, custom rules run after built-in SQLI/XSS/RCE/DIR checks — the dialog warns and offers a one-click checkbox when it is `0`). If it is already `1`, verify the target path matches the request and check the new block log's attribution bar to see if another parameter triggered detection.
- **Why do tables like `access_log_202612_02` still exist after shortening retention to 7 days?** Suffixes `_02`, `_03` are same-month split sequence numbers rather than calendar days, and archive partitions are dropped as a whole at `05:00` once their `end_time` passes retention. Click **Open Data Retention (Partitions & Clean Now)** above the list to inspect actual time ranges, expiry ETAs, or trigger immediate cleanup in [Data Retention Policy](./DataRetention.md).

## Update History

| Date | Applies to | Description |
| --- | --- | --- |
| 2026-12-20 | Unreleased (after v1.3.26-beta.1) / Vue2 and Vue3 frontend v1.3.370 | Added a shortcut link in the retention bar above the list to jump directly to **System Settings -> Data Retention Policy (Log DB)** for archive partition time ranges, expiry ETAs, and immediate cleanup. |
| 2026-12-17 | Unreleased (after v1.3.26-beta.1) | Added **Quick Scoped Skip** (path + method `RF.Allow` module-skip rule dialog keeping CC and IP blocklists active), structured `SCAN` attribution, and direct jump from `OWASP:0` body-limit blocks to OWASP Tuning (`body_inspect_limit`). |
| 2026-12-16 | Unreleased (after v1.3.25) / Vue2 and Vue3 frontend v1.3.366 | Upgraded "Fold repeated security events" to 3 modes (Off / Auto Protection / Fixed cap) with in-memory high-frequency attack detection and a one-click dashboard recommendation banner; improved encrypted SQLite concurrency, periodic lightweight WAL checkpointing, and route-switch query cancellation. |
| 2026-12-14 | Unreleased (after v1.3.25) | Added a Detection Attribution summary bar (SQLI/XSS/RCE/DIR location, field, fingerprint, and masked snippet) and one-click Path + Field whitelisting (`RF.AllowField` create/merge with optional `rule_chain_mode=1` switch and Security Audit logging) to the Visit Detail page. |
| 2026-11-18 | Backend v1.3.25-beta.12 / Vue2 and Vue3 frontend v1.3.336 | Added folding for repeated security events to cap detail records per minute. Folding is off by default. Statistics and blocking are unaffected. |
| 2026-10-29 | v1.3.25-beta.9 | Background exports across three log database engines, JSONL/CSV/encrypted SQLite, short-lived tickets and manifest checks; only the two metadata tables are exported. |
| 2026-10-20 | v1.3.25-beta.9 | Add a literal Access URL substring filter that combines with other conditions for access logs, security events and archives. Supported in both Vue2 and Vue3. |
| 2026-10-13 | v1.3.25-beta.8 | Every block during a CC ban window is now recorded as a narrow row with rule "CC ban"; the identifier shown on the block page can be looked up directly by visit identifier (date and partition are ignored). These rows do not duplicate the request payload. |
