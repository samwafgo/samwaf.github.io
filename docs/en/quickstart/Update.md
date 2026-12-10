# Version Releases

## 20261210 (v1.3.25)

Important Notes
1. Back up your `data` directory or export settings before upgrading. Instances with large historical `web_logs` tables will create query indexes on first startup (which may take 1–5 minutes—please wait instead of force-stopping).
2. Enabled valid `Host` entries in website Custom Request Headers now take effect ahead of "Pass backend domain". Bound domains also follow the site's HTTP-to-HTTPS redirect setting; ensure your TLS certificates cover all bound domains before upgrading.
3. Alerts from built-in detectors (Bot, SQL injection, XSS, Scanner, RCE, and Directory Traversal) now route to the "Attack Info" subscription category. Review your subscriptions if you previously enabled only "Rule Trigger".
4. Write operations for websites, path rules, load balancing, site groups, batch tasks, and website imports require the Security Admin or Super Admin role. Newly added or changed static site/path directories must be under `data/static_site` or `security.static_site_allowed_dirs` in `conf/config.yml` (existing unchanged directories keep working).
5. The IP Blacklist is now WAF-layer only, while system-layer blocking is consolidated under global "Firewall IP Block" (rejecting whole-network CIDRs). Custom blocking pages add a "WAF Blocks Only" priority so new general-purpose 403 templates no longer override origin 403 responses by default.
6. Full item-by-item upgrade notices (including impact and revert steps) are available after upgrading under **System Settings → Upgrade Notes**: [Upgrade Notes](../guide/UpgradeNotice.md).

Added
- **Tiered Log Storage & Monthly Partitioning**: Split narrow access logs (`access_log`), security events (`security_event`), and payloads (`event_payload`) with monthly partitioning and whole-partition expiration (enabling automatic archive cleanup on MySQL/PostgreSQL); queries auto-route across partitions with cross-partition visit ID lookup, URL keyword filtering, source-IP log exclusion, and per-minute folding of repeated security events
- **Source & Path Analysis, IP Watchlist & Unified Log Export**: Added Source & Path Analysis, IP Watchlist for full request capture, and background log export tasks supporting JSONL / CSV / encrypted SQLite ZIP packages across SQLite, MySQL, and PostgreSQL
- **Rule-Based CC Protection & Emergency Mode**: Upgraded CC protection to a multi-rule engine supporting forward-DNS-verified crawler exemptions, post-challenge pass-through without repeated prompts, and one-click Emergency Mode for site-wide human verification
- **[Config Backup & Migration](../guide/ConfigBackup.md)**: Export 7 configuration groups into an encrypted `.samwafconfig` archive (Argon2id + AES-256-GCM) with a 3-step import wizard (Unlock → Dry-Run Preview → Atomic Import), 5 automatic local rollback snapshots, and cross-engine migration across SQLite, MySQL, and PostgreSQL
- **[Security Operations Report Center](../guide/SecurityReport.md)**: Generate scheduled or on-demand daily, weekly, and monthly single-file offline HTML reports with preview, download, and subscription summary delivery
- **Precision Detection & Custom Rule Enhancements**: Content-type-aware demuxing for file uploads and binary bodies with `sqli_fp_exclude` fingerprint exclusions; per-parameter query inspection for SQLi/XSS; field-level exemption `RF.AllowField` and temporary IP ban actions in custom rules; stronger CAPTCHA behavioral verification
- **Site Management & Diagnostics**: Added website groups, per-port protocol selection, pre-save manual health check testing, staged [Website Access Diagnostics](../guide/WebsiteDiagnostic.md), global unmatched-site and origin-unavailable custom pages, custom response header Delete action and `xss_protection_header` toggle, plus website password access session lifetime, online session management, path scoping, and password-free IP groups
- **Tunnel Protection & List Controls**: Added per-tunnel country rules and dynamic DNS allowlists, per-entry enable switches for IP/URL allow/block lists, global Firewall IP Blocking, and secondary confirmation for whole-network WAF rules
- **Local CLI & Console Usability**: Added Cobra-based local CLI (`apikey init`, `site list/get/apply/delete/start/stop`), shared custom admin title, 8-stage real-time upgrade progress bar, bilingual upgrade dialogs, application management setup guidance, multi-page batch file deletion, stats DB cleanup/compaction, and full-result sorting in risk logs
- **Notifications & ACME Enhancements**: Added rule-name exclusion in notification subscriptions, ServerChan Max (`scx-`) SendKey routing, intranet webhook allowlisting via `security.outbound_allowed_hosts` in `conf/config.yml`, and configurable timeout/retry for ACME CA directory requests

Fixed
- Fixed truncated allowed large uploads, custom origin Host application, bound-domain HTTPS redirects, silent fallback to `Remote_host` when explicit `Remote_ip` fails, and non-standard reverse-proxy port & IPv6 origin/health-check/Host handling
- Fixed Linux release `Illegal instruction` crashes on older x86-64 CPUs, in-app upgrade rollback failures, and Supervisor-to-Worker service-managed mode propagation
- Fixed unexpected sign-outs on transient Redis read errors, cross-backend typed cache reads, orphan CC rules after host deletion, tenant-scoped migration table lookups, false-positive closed-DB/WAL rename errors during SQLite log sharding, missing `log_export_task.user_code` upgrade migration, and startup self-healing for missing `ip_tags` unique indexes
- Fixed duplicate notification subscriptions (with startup deduplication and unique index), missing domain in aggregated emails, missing DingTalk Markdown headings, byte-based ServerChan title truncation, missing IP geolocation in attack alerts, and duplicate error logging outside debug mode
- Fixed SSL folder binding & key-pair validation, DNS private key locking & renewal group preservation, `private_info` filtering, tunnel client IP parsing, lowercase API GET parameters, health status reset on config change, website Excel integer import, and application directory resolution & execute permissions

Optimized
- Raised default log batch insert size from 100 to 500 with no idle sleep under backlog, reduced startup `ip_tags` cleanup I/O with batched stats writes, and switched CC threshold recommendations to time-budgeted streaming over recent shards
- Added source feed names to threat-intel logs and IP tags, expanded IP Policy Match Lookup to firewall-only feeds, disabled snapshots, and historical tags, and added actionable Redis startup error hints and console clock-skew warnings (>5 min)
- Hardened Ubuntu build mirror fallback and artifact checksum retries, and automated release acknowledgements for issue reporters and PR contributors

Security
- Enforced role-based authorization on site writes and directory allowlists for static sites; restricted CA server and SSL order writes to system admins with stricter ACME challenge filename and CA URL validation
- Extended request body inspection to cover chunked and large payloads with bounded queue memory; masked credentials and enforced consistent UTF-8 payload bounds in stored logs
- Invalidated active sessions on admin account changes (role, login name, status, password reset, deletion); scoped Unified Access credentials per site with CORS support; fixed management client IP resolution under overlapping trusted proxy ranges

Thanks to the following contributors (in no particular order)

@bob-vip, @BressaGit, @chankey-7, @Double-Click-ERP, @Ebxh, @feihongxiansen, @HiNandy, @hlwen, @iq001, @kta1kri, @Lvshujun0918, @Magician-Sun, @wishday, @Wu-Yulun, @wxf26054, @zhilangtaosha, @zhuquehxb, @zuishuai-ziyi

## 20261203 (v1.3.25-beta.14)

Changes since **v1.3.25-beta.13**.

### Added

- **[Config Backup](../guide/ConfigBackup.md)** exports selected modules to an encrypted `.samwafconfig` file for migration between SQLite, MySQL, and PostgreSQL instances. Super administrators can run a read-only preflight under **System Settings → Config Backup** before choosing a merge or overwrite import. A successful import reloads the affected settings. The destination keeps the last five encrypted pre-import rollback snapshots.
- **Custom response headers** now support a Delete action that removes a selected header from proxied responses site-wide or on matching paths. The new global `xss_protection_header` setting controls the `X-XSS-Protection` header added by SamWaf.
- **[File Management](../guide/FileManage.md)** can select eligible log files across pages and delete up to 500 at once, with details for individual failures. Filtered counts, pagination, and sorting have also been fixed. Deleting the main log database file causes SamWaf to recreate it empty.
- **[Risk Logs](../guide/AttackLog.md)** can sort entries grouped by source IP across all results by block count, first access time, or latest access time. The default order is newest access first.
- **[Data Retention](../guide/DataRetention.md)** shows statistics database storage and space warnings. You can run enabled retention policies on demand for all applicable tables or a single table. SQLite can compact the statistics database to free disk space. PostgreSQL can reclaim space for reuse within the database.

### Protection and origin handling

- **File uploads and binary request bodies** are handled according to their content type. Standard text detectors inspect individual multipart text fields, while the upload detector handles files. This reduces false positives on images and attachments. The `sqli_fp_exclude` option in Parameter Settings supports fingerprint exclusions for recurring SQL injection false positives and is empty by default.
- **URL query parameters** are inspected individually for SQL injection and XSS. In Rule First mode, custom rules can use [`RF.AllowField`](../guide/Rule.md) to exempt specific query, form, or JSON fields from SQL injection, XSS, command execution, or directory traversal checks. Other fields in the same request are still inspected.
- **[Custom blocking pages](../guide/BlockingPage.md)** offer a WAF Blocks Only priority that preserves origin responses with the same status, even when their bodies are empty. New general-purpose 403 templates use this priority by default. New general-purpose templates for other status codes prefer the origin response, and attack-specific templates apply only to WAF blocks. Existing templates keep their settings and can be reviewed using the origin 403 indicator in the list.
- **IPv6 origins** receive improved address validation across sites, path routing, and load balancing. The fixes cover IPv6 proxying, upstream Host handling, health checks, and [website diagnostics](../guide/WebsiteDiagnostic.md). Enter the port in the dedicated backend port field. The console also displays IPv6 addresses without duplicate brackets.
- **Threat intelligence blocks** identify the source feed in WAF logs and IP tags. [IP Policy Match Lookup](../guide/IPLookup.md) covers firewall-only feeds and can show applicable automatic exclusions, disabled-feed snapshots, and historical tags.

### Operations and fixes

- **[CC threshold recommendations](../guide/CC.md)** scan recent access logs first. If the scan reaches a time or volume limit, it can still recommend a threshold from sufficient samples and reports the coverage and reason the scan stopped. If the sample is too small, it provides a suggested starting value.
- **Startup cleanup and statistics** use less disk I/O when purging historical IP tags and batch statistics writes to reduce database work during startup and scheduled collection.
- **[Notification subscriptions and templates](../guide/NotifySubscription.md)** now retain the most recently edited subscription on upgrade when a channel has duplicates for the same event type. Delivery also deduplicates by channel. DingTalk Markdown messages include the title in the body. Built-in attack alerts show IP geolocation when available. Custom templates can use `{{.Location}}` for geolocation and `{{.Ip}}` for the IP address.
- **Notifications and runtime logs** now record the delivery outcome, channel, and event type for regular notifications and subscription tests. Error and fatal entries are no longer written twice outside debug mode. The channel list flags channels with no subscriptions and offers a quick way to subscribe.
- **Console clock-skew messages** prompt operators to synchronize clocks when the device running the browser and the SamWaf server are more than five minutes apart. The runtime log records the difference in seconds.
- **Build and release automation** uses improved Ubuntu package mirror fallback and retry handling, with fewer cross-compilation dependencies. Docker smoke tests wait for the new image to become ready. Downloading release artifacts for checksum generation and uploading the checksum file both retry on transient failures.

<!-- upgrade-notes:v1.3.25-beta.14:start -->
Download [SamWaf v1.3.25-beta.14](https://github.com/samwafgo/SamWaf/releases/tag/v1.3.25-beta.14) · [all releases](https://github.com/samwafgo/SamWaf/releases)

Upgrade Notes

- Content-type-aware inspection for file uploads and binary bodies, plus SQLi fingerprint exclusions　[Notice]

Full text of each item (what changes if you act, what it costs if you don't, how to revert) lives in the console under System - Upgrade Notes: [Upgrade Notes](https://doc.samwaf.com/en/guide/UpgradeNotice.html)

Thanks to the following contributors (in no particular order)

@bob-vip, @BressaGit, @chankey-7, @feihongxiansen（[GitHub](https://github.com/feihongxiansen) · [Gitee](https://gitee.com/FeiHongXianSen)）, @Magician-Sun, @wxf26054, @zhilangtaosha（[GitHub](https://github.com/zhilangtaosha) · [Gitee](https://gitee.com/zhilangtaosha)）
<!-- upgrade-notes:v1.3.25-beta.14:end -->

## 20261127 (v1.3.25-beta.13)

<!-- upgrade-notes:v1.3.25-beta.13:start -->
Download [SamWaf v1.3.25-beta.13](https://github.com/samwafgo/SamWaf/releases/tag/v1.3.25-beta.13) · [all releases](https://github.com/samwafgo/SamWaf/releases)

Thanks to the following contributors (in no particular order)

@kta1kri, @wishday（[GitHub](https://github.com/wishday) · [Gitee](https://gitee.com/wishday)）
<!-- upgrade-notes:v1.3.25-beta.13:end -->

## 20261118 (v1.3.25-beta.12)

Changes since **v1.3.25-beta.11**.

### Added

- [Access log settings](../guide/VisitLog.md) can fold repeated security events. You can limit how many detail records are kept per minute for each site, source IP, and rule. Statistics and blocking continue to work as usual. Folding is off by default.
- Backend Unavailable Response lets you customize the page shown when an origin request fails while preserving the actual HTTP status code. The editor is available in both Vue2 and Vue3 starting with `v1.3.339`.

### Fixed

- Allowed large uploads now arrive intact at the origin.
- Custom origin Host settings and HTTPS redirects for bound domains now follow the site's configuration.
- Fixed Linux release startup on some older x86-64 CPUs and restored rollback to the previous version when an in-app update fails.
- Strengthened request body inspection and certificate management validation. Changing an administrator's password, role, or enabled status ends that account's active sessions and requires a fresh sign-in.

<!-- upgrade-notes:v1.3.25-beta.12:start -->
Download [SamWaf v1.3.25-beta.12](https://github.com/samwafgo/SamWaf/releases/tag/v1.3.25-beta.12) · [all releases](https://github.com/samwafgo/SamWaf/releases)

Upgrade Notes

- Request body inspection now covers chunked transfers and large bodies　[Important · Notice]
- Allowed large uploads reach the origin intact　[Notice]
- Custom origin Host settings take effect　[Check]
- Bound domains follow the site's HTTPS redirect setting　[Check]
- CA server and SSL order writes are limited to system admins; challenge file name validation tightened　[Notice]

Full text of each item (what changes if you act, what it costs if you don't, how to revert) lives in the console under System - Upgrade Notes: [Upgrade Notes](https://doc.samwaf.com/en/guide/UpgradeNotice.html)

Thanks for the feedback from @iq001 ([#1074](https://github.com/samwafgo/SamWaf/issues/1074)), @Magician-Sun ([#1071](https://github.com/samwafgo/SamWaf/issues/1071)), @Wu-Yulun, @wxf26054 ([#1062](https://github.com/samwafgo/SamWaf/issues/1062)), and @zuishuai-ziyi ([#1061](https://github.com/samwafgo/SamWaf/issues/1061)).
<!-- upgrade-notes:v1.3.25-beta.12:end -->

## 20261112 (v1.3.25-beta.11)

Changes since **v1.3.25-beta.10**.

### Added

- Generate daily, weekly, or monthly [security operations reports](../guide/SecurityReport.md). You can preview, download, or print reports and subscribe to scheduled summaries.
- Notification subscriptions can exclude messages by rule name. See [#1052](https://github.com/samwafgo/SamWaf/issues/1052).

### Fixed

- Built-in detection notifications use the Attack Info category. See [#1029](https://github.com/samwafgo/SamWaf/issues/1029).
- Standardized log field length limits, fixed migration record lookups, and added a startup check that repairs missing unique indexes for IP tags.

<!-- upgrade-notes:v1.3.25-beta.11:start -->
Download [SamWaf v1.3.25-beta.11](https://github.com/samwafgo/SamWaf/releases/tag/v1.3.25-beta.11) · [all releases](https://github.com/samwafgo/SamWaf/releases)

Upgrade Notes

- Log payload storage uses actual content limits　[Check]
- Built-in detection notifications use Attack Info　[Check]
- IP tag table indexes are now checked and repaired at startup　[Notice]

Full text of each item (what changes if you act, what it costs if you don't, how to revert) lives in the console under System - Upgrade Notes: [Upgrade Notes](https://doc.samwaf.com/en/guide/UpgradeNotice.html)

Thanks to the following contributors (in no particular order)

@chankey-7, @feihongxiansen (also see [#1057](https://github.com/samwafgo/SamWaf/issues/1057))
<!-- upgrade-notes:v1.3.25-beta.11:end -->

## 20261105 (v1.3.25-beta.10)

Changes since **v1.3.25-beta.9**.

### Added

- The [command-line interface](../dev/CLI.md) can create and manage local sites, reapply the same configuration, and produce machine-readable output.
- Application Management shows the working directory resolved by the server and explains why saving or starting failed. First uploads receive owner execute permission, and application file operations are recorded in the security audit log.

### Fixed

- Fixed database logging configuration and improved masking of sensitive information in logged request payloads.

<!-- upgrade-notes:v1.3.25-beta.10:start -->
Download [SamWaf v1.3.25-beta.10](https://github.com/samwafgo/SamWaf/releases/tag/v1.3.25-beta.10) · [all releases](https://github.com/samwafgo/SamWaf/releases)

Upgrade Notes

- Local CLI site management added; unknown commands now exit with code 2　[Notice]　[details](/en/dev/CLI.html)
- First application uploads receive owner execute permission, with application operations audited　[Notice]
- Application working directory now shows the server-resolved path, with direct save/start failure feedback　[Notice]

Full text of each item (what changes if you act, what it costs if you don't, how to revert) lives in the console under System - Upgrade Notes: [Upgrade Notes](https://doc.samwaf.com/en/guide/UpgradeNotice.html)

Thanks to @Ebxh for the feedback ([#1050](https://github.com/samwafgo/SamWaf/issues/1050)).
<!-- upgrade-notes:v1.3.25-beta.10:end -->


## 20261030 (v1.3.25-beta.9)

This section lists only changes and new upgrade notes since **v1.3.25-beta.8**. The latest stable release remains **v1.3.24**. Choose a version on the [Quick Start](./readme.md) page; when upgrading from an earlier version, also review the intervening release notes.

### Fixed

- Website password access blocks are attributed to the corresponding authentication rule in access logs, making rule-based searches and troubleshooting clearer.

<!-- upgrade-notes:v1.3.25-beta.9:start -->
Download [SamWaf v1.3.25-beta.9](https://github.com/samwafgo/SamWaf/releases/tag/v1.3.25-beta.9) · [all releases](https://github.com/samwafgo/SamWaf/releases)

Upgrade Notes

- Access log export is now a background task with JSONL / CSV / encrypted SQLite　[Notice]
- Temporarily ban IPs with custom rules　[Check]
- The IP blacklist is WAF-layer only; system-layer blocking lives on the Firewall IP Block page　[Notice]　[details](/en/guide/IPBlack.html)
- Firewall IP blocks are no longer tied to a website, and whole-network blocks are rejected　[Notice]　[details](/en/guide/FirewallIPBlock.html)
- Website Excel import supports all integer widths　[Check]
- Website access diagnostics added to the site list　[Check]
- Setup guidance when application management is disabled　[Check]
- Per-entry enable switches for IP/URL black- and whitelists　[Check]
- Search access logs by URL keyword　[Check]
- Customize a shared admin title　[Check]

Full text of each item (what changes if you act, what it costs if you don't, how to revert) lives in the console under System - Upgrade Notes: [Upgrade Notes](https://doc.samwaf.com/en/guide/UpgradeNotice.html)

Thanks to the following contributors (in no particular order)

@HiNandy
<!-- upgrade-notes:v1.3.25-beta.9:end -->


## 20261019 (v1.3.25-beta.8)

This is a beta release. The latest stable release remains **v1.3.24**. Choose a version on the [Quick Start](./readme.md) page. The additions, fixes, and improvements below are changes since **v1.3.25-beta.7**; the upgrade notes summarize important changes since v1.3.24 included in this beta.

### Added

- Website password access can protect only specified paths, exclude specified paths, and use a password-free IP group.
- Website health checks can be tested before saving, with probe results for each backend. Testing does not save the configuration or change runtime health status.
- Requests that match no website receive a setup guidance page. A dedicated global page can be edited under Custom Blocking Response Pages > Unmatched Website Response; the HTTP status remains 403.

### Fixed

- Saving changes to the health check toggle or probe settings resets the status immediately. Disabling shows "Check off"; re-enabling starts from "No data yet".
- Character-aware truncation of ServerChan notification titles and content improves message delivery compatibility.
- Management API query parameter names now match the documentation in lower case. SSL certificate creation and renewal accept only `http01` or `dns01` for `apply_method`, with a clear response for invalid values.
- IPv6 client address parsing in tunnels.
- Requests blocked during a CC ban are recorded and can be found using the visit identifier on the blocking page. Deleting a website also removes its associated CC rules.
- Failure counters and ban record reads when using Redis cache.

### Improved

- Human verification captchas and behavior checks.
- Website configuration adds origin Host examples for **Pass Backend Domain** (hidden by default; click the help icon on the left to expand), clarifying that off preserves the visitor's Host and on uses the backend domain. The manual also explains how to pass the original visitor domain to the application with the custom request header `X-Forwarded-Host: ${host}`. Thanks to @hlwen ([issue #869](https://github.com/samwafgo/SamWaf/issues/869)).

### Before upgrading

- Back up your configuration, databases, and `data/.keys`. Log storage supports tiers and monthly archives. If cleanup is enabled, review retention for each tier; expired archives are recycled by partition.
- Source and Path Analysis summaries accumulate after upgrading, without historical backfill. Excluding normal requests from logs by IP still counts their traffic bytes in traffic statistics.
- If you use the API, check query parameter casing and the SSL certificate validation method values in your integration.

<!-- upgrade-notes:v1.3.25-beta.8:start -->
Download [SamWaf v1.3.25-beta.8](https://github.com/samwafgo/SamWaf/releases/tag/v1.3.25-beta.8) · [all releases](https://github.com/samwafgo/SamWaf/releases)

Upgrade Notes

- Per-port protocol selection - port 80 is no longer forced to HTTPS by the SSL switch　[Important · Notice]　[details](/en/guide/Host.html)
- CC protection is now rule-based, and a rate-mode threshold inconsistency is fixed　[Important · Check]　[details](/en/guide/AntiCC.html)
- Check whether the console trusted proxy ranges are set too wide　[Important · Check]　[details](/en/quickstart/Update.html)
- Log archives are now cut per month and expired by dropping whole partitions (MySQL/PostgreSQL archive tables start being recycled)　[Important · Notice]　[details](/en/quickstart/Update.html)
- API query parameter names are now all lower case　[Important · Notice]　[details](/en/quickstart/Update.html)
- Setup guidance and a global custom page for unmatched websites　[Check]
- Crawler verification now includes a forward DNS confirmation, and CC rules can exempt verified crawlers　[Check]　[details](/en/guide/AntiCC.html)
- Human verification settings are no longer hidden behind the switch, and the exclude list is renamed　[Check]　[details](/en/guide/HumanVerify.html)
- CC rules with the Human verification action no longer re-challenge visitors who already passed　[Check]　[details](/en/guide/CC.html)
- New Emergency mode - one click to put every visitor behind a human verification　[Notice]　[details](/en/guide/CC.html)
- Notification channel Webhooks can now reach intranet alerting platforms when declared in config.yml　[Notice]　[details](/en/guide/NotifyChannel.html)
- Website password access gains session lifetime and online session management; auth now uses the real visitor IP　[Notice]　[details](/en/guide/HttpAuthBase.html)
- A single failed cache read no longer forces a new login when Redis is used　[Notice]　[details](/en/quickstart/Update.html)
- Oversized payloads are truncated on write, plus new access-log indexes for IP and rule lookups　[Notice]　[details](/en/quickstart/Update.html)
- Payloads move to their own table, and switching the IP tag location now merges the history　[Notice]　[details](/en/quickstart/Update.html)
- Tiered log storage, an IP watchlist, and time-ranged log export　[Notice]　[details](/en/quickstart/Update.html)
- New Source and Path Analysis page, viewing traffic by origin and by path　[Notice]　[details](/en/quickstart/Update.html)
- Exclude log recording by source IP, keeping office exits and probes out of the logs　[Notice]　[details](/en/quickstart/Update.html)
- No more picking a partition - the time range decides where to look, and a visit identifier is looked up across all of them　[Notice]　[details](/en/quickstart/Update.html)
- Requests blocked during a CC ban can be looked up by visit identifier　[Notice]　[details](/en/guide/BlockingPage.html)
- Test website health checks before saving　[Notice]　[details](/en/guide/Host.html)
- Site password access can now protect only specific paths, with a password-free IP group option　[Notice]　[details](/en/quickstart/Update.html)
- SSL certificate orders via API accept only http01 or dns01 as apply_method　[Notice]　[details](/en/quickstart/Update.html)
- Health check status now resets immediately when its settings change　[Check]
- Website groups added to the list, with group filtering and bulk move　[Notice]　[details](/en/guide/Host.html)
- Unified Access credentials are now scoped per site　[Notice]　[details](/en/quickstart/Update.html)

Full text of each item (what changes if you act, what it costs if you don't, how to revert) lives in the console under System - Upgrade Notes: [Upgrade Notes](https://doc.samwaf.com/en/guide/UpgradeNotice.html)

Thanks to the following contributors (in no particular order)

@Double-Click-ERP, @Lvshujun0918, @wishday（[GitHub](https://github.com/wishday) · [Gitee](https://gitee.com/wishday)）, @wxf26054, @zhuquehxb（[GitHub](https://github.com/zhuquehxb) · [Gitee](https://gitee.com/zhuquehxb)）, @hlwen
<!-- upgrade-notes:v1.3.25-beta.8:end -->

## 20260827 (v1.3.24)

Important Notes
1. The default release package no longer bundles GeoLite2-Country.mmdb (the IPv6 geo database)
2. The central-management feature has been removed

Added
- Per-site switch for outbound HTTP/2
- Unified access authentication (Thanks to @xihefeng)
- Host brute-force protection for remote access
- CDN origin IP ranges
- Threat intelligence IP subscription (Thanks to @ᴹʳXavier)
- Wildcard resolution support in IP allowlist/blocklist (Thanks to @ᴹʳXavier)
- IP groups, bindable to IP allowlists, IP blocklists, and custom rules (Thanks to @GodRuiAn @nickdlkk)
- Scheduled batch import for IP groups (Thanks to @FiendFEARing)
- Custom notification frequency and custom message templates (Thanks to @Sxsy2022)
- Custom webhook notification channel (Thanks to @Firfr @chryuvski)
- Website nickname column in the log list (Thanks to @1091198228)
- Pop-up reminder at the bottom-right corner when logging in from a different IP
- Run diagnostics for troubleshooting CPU/memory usage
- Local CA certificate management for the console, merged with the console access configuration
- Upgrade notes: important changes of the new version are shown in the product after upgrading
- Dashboard cards with same-period-yesterday comparison and live QPS trend
- Per-site response buffering switch
- IP Policy Match Lookup
- SSL certificate export

Fixed
- Skipping HTTPS certificate verification did not work when proxying HTTP to HTTPS (Thanks to @bbker @xiaoran0503)
- IP list rules moved to another site left stale cache on the old site (Thanks to @ysn2382617094wsw @Tea-NT)
- Priority between global rules and per-site rules did not take effect (Thanks to @GodRuiAn)
- SQL query error in site overview statistics (Thanks to @EverEcho)
- Log page preference and navigation issue (Thanks to @FiendFEARing)
- Windows service upgrade failed to replace files automatically with an "access denied" message
- Allowlist rule issue in unified access authentication (Thanks to @陈**)
- HTTP3 did not take effect immediately after being enabled (Thanks to @Tutu20230712)
- Duplicate system firewall entries from threat intelligence IPs (Thanks to @Exsilium)
- HTTP-based certificate application failed in specific situations (Thanks to @Misty @seven_spades)
- AI assistant replies not working, plus several usability improvements (Thanks to @诗华)
- Version check timeout in fully intranet environments (Thanks to @TP)
- Interrupted responses from large language model APIs (Thanks to @xingxingcan @legegeCoder)
- Incomplete traffic byte statistics (Thanks to @chankey-7)
- Custom blocking page content priority issue
- Real IP source configuration was not saved

Optimized
- Host maintenance moved from the top navigation to the default left navigation (Thanks to @1091198228)
- Clicking the version at the bottom-left corner now shows version details useful for feedback
- Enhanced scanner detection (expanded fingerprints, case-insensitive User-Agent matching)
- Threat intelligence IPs support a false-positive exclusion list
- Detailed logs for SSL certificate application to ease troubleshooting
- SSL expiry check can be configured whether to auto-sync host domains

Security
- Overall security hardening of the WAF and detection layers (Thanks to @Cha111Ng1 @0xkalawy @ZeyadZonkorany @B0YK4)
- Overall security hardening of the console

Thanks to the following contributors (in no particular order)

@bbker, @xiaoran0503, @1091198228, @ysn2382617094wsw, @EverEcho, @FiendFEARing, @ᴹʳXavier, @GodRuiAn, @nickdlkk, @Tea-NT, @xihefeng, @Sxsy2022, @Firfr, @chryuvski, @诗华, @TP, @陈**, @Tutu20230712, @Exsilium, @Misty, @seven_spades, @xingxingcan, @legegeCoder, @chankey-7, @Cha111Ng1, @0xkalawy, @ZeyadZonkorany, @B0YK4

## 20260721 (v1.3.23)

Fixed
- On a fresh installation running as a service (Windows service / systemd), the initial password file `initial_password.txt` was written to the wrong directory due to a relative path and could not be found under the install directory; it is now always written to `data/` under the install directory

Optimized
- The random initial password generated on a fresh installation is now also printed to the log, so it can be retrieved under service mode where no console is visible (this password is a one-time credential and must be changed immediately on first login)

Thanks to the following contributors (in no particular order)

@zuishuai-ziyi, @GodRuiAn, @唔

## 20260720 (v1.3.22)

Added
- Rules gain several generic command patterns that work alongside other built-in defense rules, plus rule content generation via a direct AI model connection
- Database support for PostgreSQL (Thanks to @虫子)
- Batch import of nginx configurations (Thanks to @Emmy)

Fixed
- Detection was limited to only the utf-8 and gbk encodings
- Incorrect latest-access time in the MySQL risk log list (Thanks to @王继波)
- Abnormal display when initializing the IP database (Thanks to @Weng)
- Firewall not working properly in Docker environments (Thanks to @王继波)
- SamWaf v1.3.21 failing to start on lightweight Windows (LTSC) due to the missing NUL null device (Thanks to @王嘉文)
- Program exception caused by the first certificate application not being applied correctly (Thanks to @Lostxsawyer @ccefk)

Optimized
- Layout optimization for the parameter configuration page

Thanks to the following contributors (in no particular order)

@虫子, @王继波, @Weng, @王嘉文, @Lostxsawyer, @ccefk, @Emmy

## 20260708 (v1.3.21)

Important Notes
1. Login password storage has been switched from MD5 to bcrypt. Upgrading is seamless. Note: if you roll back to a version earlier than v1.3.21-beta.8, you must manually reset the password via the backend command line due to the encryption change.
2. Fresh installation: the initial login password is in `data/initial_password.txt`; change it immediately after first login.
3. If the management console sits behind a reverse proxy: configure `security.manage_trusted_proxies` in `conf/config.yml` (trusted proxy CIDR ranges, comma-separated), or set it on the "System Configuration" page.

Added
- Domain whitelist for the management console (Thanks to @友人B)
- IP geolocation supports ipdb format (Thanks to @echs-top)
- Protected websites can be given nicknames (Thanks to @1091198228)
- AI labeling and detection (beta)
- Application management
- RBAC permission management
- Automatic SSL certificate renewal for the management console (Thanks to @Firfr)
- Configurable HTTP-to-HTTPS auto redirect when the SamWaf panel has HTTPS enabled (Thanks to @Mr.Chen)
- Cookie hardening in the protection engine
- CSRF protection in the protection engine
- Web page anti-tampering
- Upload file inspection in the protection engine
- Email notification supports self-signed certificates

Fixed
- Server prefix not visible when sending test messages (Thanks to @友人B)
- SQL syntax error when deleting rules
- Connection exceptions when MySQL or Redis is not running
- MySQL pagination not taking effect (Thanks to @王继波)
- Failure prompt when adding CC protection on MySQL (Thanks to @王继波)
- Incorrect danger log prompts on MySQL (Thanks to @王继波)
- MySQL field issue (Thanks to @虫子)
- Access log column configuration could not be modified (Thanks to @FiendFEARing)
- SQLite slowdown under heavy daily access log volume (Thanks to @wangpenga999)
- ipdb file lost after restart when saved in IP management (Thanks to @Mr.Chen)
- Path routing forced downstream HTTP access even when the upstream is HTTPS (Thanks to @mmdlsu)

Optimized
- Graceful / smooth upgrade
- Website configuration reload without business interruption

Security
- Fixed potential password-related security issues (Thanks to @zuesdevil)
- Overall adjustment of query SQL (Thanks to @zuesdevil, @tomaioo)
- Overall security hardening

Thanks to the following contributors (in no particular order)

@1091198228, @echs-top, @FiendFEARing, @Firfr, @mmdlsu, @Mr.Chen, @tomaioo, @wangpenga999, @zuesdevil, @友人B, @王继波, @虫子

## 20260528 (v1.3.20)
Added
- Open Platform
- Comprehensive website query statistics
- Custom static service response headers
- Tunnel SSL support, suitable for intranet penetration, cross-network secure communication, and zero-trust architecture scenarios
- Site gzip / br compression support, effectively reducing transfer size and improving access performance
- Enhanced certificate application capability: automatic retry mechanism, support for skipping local DNS validation, improving success rate in complex network environments
- Secure entry
- Database table information display
- Zstd compression support
- Data cleanup feature disabled by default with new cleanup policy, can be flexibly enabled or disabled
- Custom response rules
- Task log feature for tracking task execution status
- Notification message title prefix for distinguishing multiple SamWaf instances
- Skip global CC feature
- Static website compression
- In-depth integrated management of OWASP rule sets
- Request protection to enhance request security
- Custom IP header retrieval on the management side
- Bulk deletion of risk logs
- HTTP/3 BBR support, optimizing network transmission efficiency
- Version rollback feature
- Custom request header deletion: defining an empty string for a request header means it will not be forwarded to the backend
- Tag select all / deselect all
- Database supports SQLite and MySQL, cache supports Redis
- Path routing support

Fixed
- Global IP judgment logic anomaly, avoiding inaccurate policy matching
- XSS false positive issue, reducing false positive rate and improving rule accuracy
- Issue where IP extraction mode could not be correctly selected when adding a new site
- Issue where WASM resources were not handled correctly
- monitor/system_info API documentation error
- Issue where multiple ports and multiple domains did not take effect, along with interface optimization
- IP database management interface display issue in dark mode
- Firewall bug, with correct prompts when permissions are insufficient
- Open API URL issue
- In non-strict source mode, multiple domains and ports were not correctly bound
- Sensitive word null value issue to avoid program crashes
- Null value errors that may occur when managing IPs
- Statistics errors, ensuring data accuracy
- Open API test case errors
- CC notification sending time error
- Health check bug
- Bug when resetting account password
- OWASP variable setting bug

Optimized
- Website list display
- gzip compression for management side static resource files
- Configuration system consistency: avoiding duplicate parameter configuration
- Password reset process
- Default compression order adjustment: Zstd first, then Brotli, then Gzip
- Request context cancellation mechanism to improve stability and response speed
- Removed static labels, optimized configuration management
- Reduced heap allocation when concatenating header strings in modifyResponse and errorResponse
- Test case stability

Thanks to the following contributors (in no particular order)

@blue991989, @boxker, @Cycloctane, @echs-top, @EvianTian, @f0Xj1MnNy, @Firfr, @foxzzz, @fudiwei, @hamgua, @hashwing, @heruiguo, @hjpc, @lifetin, @liujiangniao, @Lvshujun0918, @MadeLuckyBoy, @MetaCubeX, @Omoinemie, @raychan239, @raychan2394, @rzorzo, @SONGjiemo, @systemctl529, @Tea-NT, @wangpenga999, @yinyutao, @恒嘉电脑-张波, @四维, @孙工

## 20260224 (v1.3.19)
- Added: Display associated host information within the certificate folder
- Added: Rules can now be enabled or disabled
- Added: Email notification support (Thanks to zisain)
- Added: Server酱 notification support (Thanks to Tea-NT)
- Added: Custom authentication prefix for password verification and CAPTCHA (Thanks to wenjiamian)
- Added: Tasks can now have custom modification times (Thanks to wjw479)
- Added: Support for Let's Encrypt free IP certificate issuance and automatic renewal (Thanks to nankaine)
- Added: Support for custom backend header forwarding (Thanks to GiriNeko)
- Added: Request header desensitization toggle (Thanks to 3757***)
- Added: Custom interception page supports different handling methods by interception type (Thanks to LockiJiang)
- Added: CC protection supports 444 to directly close the connection (Thanks to echs-top)
- Added: Two-Factor Authentication (2FA) supports custom issuer configuration and display
- Added: Custom X-Forwarded-For header supports modifying chained IPs (Thanks to GiriNeko)
- Added: Support for ZeroSSL domain certificate issuance (Thanks to dabaibai)
- Added: Tunnel supports IPv4 and IPv6 selection (Thanks to 王**)
- Added: Rule list now includes rule ID
- Added: Email notification channel allows custom recipient addresses for subscriptions
- Added: Frontend configuration selections are automatically saved
- Added: Enterprise WeChat notification support (Thanks to Drqf)
- Added: Rule effectiveness testing interface
- Added: Additional custom functions for rules
- Added: Support for writing access logs to nginx, apache, or custom log files (Thanks to Neillll)
- Added: Support for the latest version of Ip2region with upload capability (Thanks to echs-top)
- Added: Support for custom response headers (Thanks to echs-top)
- Fixed: Custom login page for account/password authentication and resolved conflict when backend systems also use Authorization (Thanks to xihefeng)
- Fixed: Certificate binding information was not cleared when duplicating a site (Thanks to a1403951401)
- Fixed: HTTP/3 restart port occupation issue (Thanks to echs-top)
- Fixed: Bug in dark mode (Thanks to lifetin)
- Fixed: When real IP extraction was enabled and two IPs were passed via X-Forwarded-For, it could cause the website to become unresponsive (Thanks to rzorzo)
- Fixed: HTTP did not automatically redirect to HTTPS when reverse proxying wildcard domains (Thanks to CHD073)
- Fixed: Merged notification frequency and notification content
- Fixed: Potential resource leak in backend health checks (Thanks to yypts, EvianTian)
- Optimized: Website selection now supports input filtering
- Optimized: Refactored IP extraction settings interface
- Optimized: When custom X-Forwarded-For value is not empty, the filled value will be used (Thanks to GiriNeko)
- Optimized: Notification subscription interface (Thanks to zisain)
- Optimized: Non-standard 443 port HTTP to HTTPS redirection requires enabling redirect service
- Optimized: Unified IP extraction sources (Thanks to SONGjiemo)
- Security: Management interface hides SamWaf signature information (Thanks to wenjiamian)

## 20251216 (v1.3.18)
- Added: CC defense now supports rule condition activation. Thanks to @blue991989
- Added: One-click modification with file restore functionality. Thanks to @SONGjiemo
- Added: Query analyzer
- Added: HTTPS certificate configuration for WAF management interface, enabling HTTPS access to SamWaf
- Added: One-click add IP to blacklist from risk and access log data lists
- Added: Display of visitor IP port and service port correspondence in tunnel logs. Thanks to (一只喵鱼)
- Added: Main database and log database switched to gormigrate management
- Added: Detect error count within specified time range to ban IP. Thanks to @SONGjiemo
- Added: IP blacklist export functionality. Thanks to @tuokang
- Added: Message notifications to Feishu and DingTalk can subscribe to different message types
- Added: Control option to check for beta version updates. Thanks to @netcns
- Added: Command line support for execsql command execution
- Added: HTTP/3 support. Thanks to @qiulaidongfeng
- Added: Enhanced custom response code interface functionality
- Added: System firewall IP management functionality
- Added: Proactive deletion of risk tags. Thanks to @Sky-Sparkle
- Added: New log-related configuration panel
- Added: Rule detection for search crawler bots. Thanks to Lucky
- Added: Tunnel functionality supports configurable access time periods
- Fixed: Debian system runtime error issue. Thanks to @apibits
- Fixed: Firewall IP ban not taking effect on Linux
- Fixed: Certificate folder certificate association with hosts not taking effect after update. Thanks to @netcns
- Fixed: Wildcard domain binding renewal not synchronizing properly. Thanks to @Think-Me
- Fixed: AI assistant returning "remote server returned non-json data" when entering random content. Thanks to @Sky-Sparkle
- Fixed: Backend IP and port changes not taking effect in real-time (thanks to 10828**)
- Fixed: HTTP certificate application failure when backend has gzip enabled (thanks to 10828**)
- Fixed: AI assistant interface color scheme in dark mode making text invisible. Thanks to @scavin
- Fixed: stat library index may be lost after service restart
- Optimized: Database merge operations now provide data prompts if exceptions occur. Thanks to @wangpenga999
- Optimized: Reduced heap allocation for header string concatenation. Thanks to @qiulaidongfeng
- Optimized: IP failure ban functionality. Thanks to @SONGjiemo
For more details, please check the SamWaf official WeChat account

## 20251103 (v1.3.17)

- Optimized performance and stability. Thanks to @wangpenga999
- Added official WeChat account **SamWaf Open Source Firewall**
  ![SamWaf Open Source Firewall](/images/mp_samwaf.png)
- Added Baidu Cloud DNS validation support for SSL certificate requests. Thanks to @Lostxsawyer
- Added per-site OWASP control configuration. Thanks to @systemctl529
- Added backend IP and port logging in load balancing mode. Thanks to @minc-nice-100
- Added generation of **DEBUG builds** starting from v1.3.17-beta.8
- Added compatibility for **mobile version login** (testing)
- Added batch cache copy function to replicate cache settings across multiple sites. Thanks to @Lostxsawyero
- Added direct log query from **homepage IP ranking**. Thanks to @raychan239
- Added **macOS Intel/ARM** builds
- Added automatic **daily GC cleanup at 1:00 AM**
- Added **system performance monitoring** (CPU, memory, disk)
- Fixed potential errors when stopping services under specific conditions
- Fixed content-size mismatch issue during compressed data transfer
- Fixed attachment download type validation. Thanks to @954437801
- Fixed issue where unbound but resolved domains returned HTTP 200 instead of 403. Thanks to @wangpenga999
- Fixed SSL handshake error with wildcard domains. Thanks to @robincodex
- Fixed possible concurrency issue during built-in cache cleanup


## 2025-09-28 (v1.3.16)

- Optimized access performance

- Added support for customizing SSL maximum and minimum versions

- Added support for custom title and content in capjs

- Added batch deletion of disabled IPs

- Added display of CPU, memory, and disk usage

- Added option to show remarks in host list

- Added batch deletion of sensitive words

- Added batch deletion of whitelist entries

- Added batch deletion of URL access restrictions

- Added batch deletion of rules

- Added support for custom ACME Endpoint to be compatible with ZeroSSL and self-hosted ACME-compatible CAs such as StepCA

- Added “log-only mode” to test protection effectiveness without blocking

- Added query by access identifier

- Added option to store access logs into the database

```
New config parameter:  

log_persist_enable   Enable log persistence (1 = enabled, 0 = disabled)  
```

- Added rule engine support to extract and evaluate specific header values

- Added support for Proxy Protocol v1/v2

```
New config parameter:  

enable_proxy_protocol   Enable Proxy Protocol (1 = enabled, 0 = disabled)  
```

- Fixed issue with `Content-Encoding: br`

- Fixed backend login detection logic

```
New config parameters:  

enable_device_fingerprint   Enable device fingerprint authentication (1 = enabled, 0 = disabled)  
enable_strict_ip_binding    Enable strict IP binding (1 = enabled, 0 = disabled; recommended disabled when fingerprint is enabled)  
```

- Fixed timestamp display issue in attack logs

- Fixed abnormal APK download issue

- Fixed TCP connection closing bug

- Fixed handling of `Content-Encoding` in requests (thanks to @Cycloctane)
 
## 20250623 (v1.3.15) 
- Added support for applying SSL certificates under the same provider with different accounts  
- Added batch import functionality for sensitive words  
- Added support for pure static web sites  
- Added configuration option to enable debug logs  
- Added support for importing `.crt` and `.key` files from certificate folders  
- Added ability to delete large log files online  
- Added support for HTTP to HTTPS redirection on the same port  
- Fixed issue where `event_stream` could not respond properly  
- Fixed memory leak issue in health check  
- Fixed corrupted attachment download issue  
- Fixed issue where forced HTTP to HTTPS redirection used default port 80  
- Optimized SSL certificate file verification method  
- Optimized quick Linux deployment process  
- Optimized batch import with manual and scheduled execution support  

## 20250527 (v1.3.14) 
- Added WAF management interface whitelist access  
You can add whitelist access control in System Settings -> Management Configuration. By default, all access is allowed. If specific IPs or IP ranges are configured, only those will be allowed access.  
![Management Interface Whitelist Access](/images/management_whiteip.png)

- Added DNS-based SSL certificate application method  
![DNS-based SSL Certificate Application](/images/dns_apply.png)

- Added cache support for both memory and file  
![Cache Configuration](/images/cacheconfig.png)

- Added whitelist and blacklist support for tunnel management  
![Tunnel](/images/tunnel1.png)  
![Tunnel Connection](/images/tunnel3.png)

- Added log library partitioning by size

- Added support for wildcard domains without specific domain IPs  
![Wildcard Domain without Specific IP](/images/unhost.png)

- Added meta encoding extraction

- Added default encoding setting  
![Default Encoding Setting](/images/default_encoding.png)

- Added Alipay payment callback IP

- Fixed logic handling for health check disable

- Fixed slow performance issue when importing over 100,000+ IPs in batch

- Fixed delayed index creation for new user databases

- Optimized configuration file writing logic

- Optimized import for latest Excel library

## 20250504 (v1.3.13)  
- Added crawler access analysis  
- Added whitelist processing for WeChat Pay and Alipay  
- Optimized upgrade strategy: added beta version, reduced engine restart time, and enabled automatic backup of old versions

## 20250423 (v1.3.12)
- Added anti-leech (hotlink protection) feature  
- Fixed issue with host editing not working properly  
- Fixed WebSocket communication failure  
- Fixed conflict between CAPTCHA and certificate application  
- Fixed issue with certificate selection for hosts  

## 20250407 (v1.3.11)
**Important Update: v1.3.11 fixes a certificate application bug. Please check your site. If the bound certificate appears as a string of code instead of a valid certificate, please reissue or reapply for the certificate.**

- Added human-machine graphical verification (adaptive to Chinese and English)
- Added website health check
- Added logging of time consumption for each processing stage
- Added configuration to hide the Server response header (1 to hide, 0 to show)
- Added directory traversal vulnerability detection
- Added configuration for mandatory 2Fa binding
- Added option to enable or disable backend HTTPS certificate validity verification (no validation of backend certificate)
- Added one-click bulk switch to enable website defense
- Added logging of response header information
- Fixed SSL certificate application issue
- Fixed SQL detection issue
- Fixed slow single IP query issue
- Fixed issue with handling 301 and 302 redirects from backend during automatic certificate request (well-known)
- Fixed misleading success message when default port is already in use
- Fixed response encoding issue
- Fixed case-sensitivity issue when detecting URLs in whitelist, blacklist, and privacy protection
- Fixed frontend parameter passing error with AI assistant feature in Firefox
- Fixed abnormal traffic statistics issue
- Optimized unified log display
- Optimized rule code and added automatic rule generation by bot
- Optimized Docker with new `beta` tag to indicate the latest version


## 20250303 (v1.3.10)
::: warning
  Important Update: v1.3.10 introduces security enhancements - 
  1. Default token validity period set to 5 minutes (adjustable)
  2. Added Two-Factor Authentication (2FA) for login
:::
- Enhanced security
- Added attack log page
- Added token expiration time configuration
```
System Settings - Parameter Configuration

token_expire_time Management console token validity period, in minutes (default 5 minutes)
```
- Added Two-Factor Authentication (2FA)
![Two-Factor Authentication Binding](/images/otp_bind.png)
- Added online debugging toggle
- Added custom interception interface
![Custom Blocking Page](/images/blocking_page.png)
- Added bulk import of IP blacklist
- Initial integration with Deepseek
- Added sensitive word filtering for request/response content (block/replace)
- Fixed inaccurate statistics on the dashboard
- Resolved compilation issues
- Optimized crawler handling logic
- Improved log query performance
- Upgraded to latest libinjection library

## 20250116 (v1.3.9)  
::: warning  
**Important Update:** v1.3.9 introduces access timeout control. Previously, there was no limit, allowing for infinite waits, which could lead to resource locking issues. The new version defaults to 60 seconds. If set to 0, there will be no limit. Please adjust according to your needs.  
:::  

- Enhanced stability.  
- Added support for binding multiple domains simultaneously.  
  ![Bind Multiple Domains](/images/bind_more_domain.png)  
- Added the ability to sort protected hosts by creation time.  
- Added the option to copy logs with sensitive data masked.  
- Added support for automatic SSL certificate requests and renewal before expiration.  
  [SSL Auto Request Operation Manual](https://doc.samwaf.com/guide/SSLOrder.html)  
- Added bulk SSL certificate expiration checks.  
  [Bulk SSL Certificate Expiration Check](https://doc.samwaf.com/guide/SslExpire.html)  
- Added support for website account and password access.  
  ![Website Account and Password Access](/images/password_visit.png)  
- Added support for timeout configuration.  
  ![Timeout Configuration](/images/response_timeout.png)  
- Added internal task management interface.  
- Fixed website import and export functionality.  
  ![Website Import](/images/import_host.png)  
- Optimized Docker release strategy: latest for stable releases, separate tags for the latest test versions.  

## 20241204 (v1.3.8)
- Enhanced stability
- Added IP ranking display on the homepage

![Homepage IP Ranking Display](/images/iprank.png)

- Added CC defense lock time

![CC Defense Lock Time](/images/cclocktime.png)

![CC Unlock IP Restriction](/images/ccunlock.png)

- Added wildcard domain support for protected websites
- Added backend IP support for domain names to solve the issue of frequently changing DDNS public IP addresses
- Added option to hide SamWaf identification
- Added support for Linux Arm64 architecture/Docker Arm64 architecture
- Added bulk import of IPs from files or remote URLs to the IP whitelist
- Added OWASP rule set
```
System Settings -> Parameter Settings: Added a new configuration:
enable_owasp Enable OWASP data detection (1 to enable, 0 to disable)
```
- Added real-time viewing of website QPS/active connections
- Added support for IPv6 country-level recognition
- Fixed issue where IP country recognition showed as 0
- Fixed multi-language issue with URLs
- Fixed issue preventing the deletion of newly added management accounts
- Fixed logic issue with IP whitelist and URL whitelist
- Fixed frontend search layout display issue
- Optimized PHP URL decoding function

## 20241105 (v1.3.7)
- Improved stability
- Added restrictions on incorrect login passwords and log recording.
```
System Settings -> Parameter Settings added 1 configuration:
login_max_error_time Maximum number of errors allowed during the login period: default 3
login_limit_minutes Login error recording period in minutes: default 1 minute
```
- Added WebLog access records can be sent to Kafka
```
System Settings -> Parameter Settings added 3 configurations:
kafka_enable Whether to activate Kafka transfer (0: not activated; 1: activated)
kafka_url   Kafka URL address
kafka_topic   Kafka topic  
```
- Added Windows 2008 R2 dedicated version release
```
SamWaf64ForWin7Win8Win2008.exe
```
- Added log library indexing to improve log viewing speed
- Added default robots.txt to block crawlers for the management side
- Fixed the issue where Docker timezone settings do not take effect
- Fixed the issue of not being able to distinguish between the same domain but different ports when viewing logs
- Added default forced redirection from 80 to 443
![80 jump 443](/images_en/jumpsslen.png)
```
System Settings -> Parameter Settings added 1 configuration:
redirect_https_code Default HTTP redirect code: 301.
```
- Fixed the issue of not being able to access the site properly when the backend is HTTPS
- Optimized the SSL certificate loading mechanism
- Optimized the custom locations for SSL certificate and key files

- Fixed the issue of not staying on the current page after modifying or deleting a website
- Fixed the issue where the website could still be accessed if the startup status was closed


## 20241011 (v1.3.6)
- Added IP database definition 
[https://gitee.com/samwaf/SamWaf/blob/main/docs/ipmodify.md](https://gitee.com/samwaf/SamWaf/blob/main/docs/ipmodify.md)
- Added SSL certificate folder and automatic loading of the latest certificate information

![Certificate Loading Location](/images/sslconfig_auto.png)

- Added Docker script for SSL folder directory mapping 
- Fixed background color issue in data analysis
- Fixed select all issue in data analysis
- Fixed page size loss issue in attack logs

## 20241008 (v1.3.5)
- Fixed access issue when upstream is CDN or NGINX
You can enable or disable strict source port in host editing as needed.

## 20241006 (v1.3.4)
- 1. Added load balancing

![Load Balancing List](/images/loadbalanceindex.png)

- 2. Running supports Windows 2008r2 environment
## 20240925 (v1.3.3)
- 1. Feedback information will be written back after the service is installed, started, stopped, or uninstalled.
- 2. Display management endpoint address after SamWaf starts.
- 3. Custom upstream Proxy IP retrieval
- 4. Fixed click page closure logic issue
- 5. Performed UPX compression to reduce file size

## 20240920 (v1.3.2)
- 1. Fixed several multilingual issues
- 2. Adapted for pipeline compilation
- 3. Added interception of sensitive words

![Sensitive Words](/images/Sensitive.png)

- 4. Added log export to SQLite DB file

 ![Log Export](/images/export_log_db.png)
 
- 5. Officially open-sourced

## 20240903(v1.3.1)
- 1. Added multilingual environment
- 2. Added Docker environment
```
https://hub.docker.com/r/samwaf/samwaf
```
- 3. Refactored to provide normal feedback when upstream server fails
- 4. Fixed abnormal issues when writing fails
- 5. Added administrator reset password feature in command line

```
If the login password is lost, you can use the command line to reset it;


SamWaf64.exe resetpwd

SamWafLinux64 resetpwd
```
- 6. Fixed issue where no 403 was returned for denied cases
- 7. Fixed issue where SSL must be restarted to take effect
- 8. Fixed issue where internal modified weblog detection is invalid
 
 ## 20240729(v1.2.2)
- Fixed the issue in ThinkPHP where the message "This form is not secure, therefore, the system has disabled the auto-fill feature" was displayed.
 
 ## 20240712 (v1.2.1)
 
- Fixed important security issues
- Added centralized management

 ## 20240705 (v1.1.10)
 
- Issue with buttons being too close when adding a host
- Added functionality for hosts to configure and exclude certain URLs from logging
- Corrected the problem of incorrect content being returned during host addition validation

 ## 20240704 (v1.1.9)
- Enhanced program stability
- Optimized operational procedures
- Fixed host export and import exception issues

 ## 20240703 (v1.1.8)
- Added a one-click option to modify the default web port of Nginx installed by BT
- Simplified operations to remove unnecessary content from the host

 ## 20240603 (v1.1.7)
- Fixed the issue of Ubuntu 20.04 LTS not running on Tencent Cloud
- Optimized some code

## 20240506 (v1.1.6)
- Independent control of host for search engine bot detection, XSS, RCE, scanning, and SQL injection 
- Added request information desensitization preservation
- Fixed CIDR judgment issue
 
## 20240124 (v1.1.5)
- Windows upgrade logic adjustment.
- Linux upgrade logic adjustment.
- Configuration loading adjustment.

## 20240118 (v1.1.3)
- Automatic backup of core data upon each restart.
- Log addition of visitor identity and header filtering.
- Encryption processing of real-time communication data.
- Fixed logic issue during host maintenance.
- Improved robustness of host running status.

## 20240112 (v1.1.2)
- Reduced Linux file size.
- Added search engine crawler verification.
- Whitelist and blacklist IP now support IP range types.
- Log time can be sorted.
- Log now includes time-consuming records.

## 20231230 (v1.1.1)
This version update is significant.
- Refactored initialization configuration information.
- Refactored dates and encapsulated information.
- Homepage information exception handling now includes carousel processing.
- Added communication encryption.
- Added online documentation.
- Added queries for major interfaces.
- Improved log insertion efficiency.
- Added runtime status information.
- Added log archiving for 1 million entries.

## 20231128 (v1.0.128)
- Local information is now encrypted.
- Fixed date loss issue when returning from details to the list.
- Default deletion of data older than 180 days.
- Completed country word cloud.
- Added world map.
- Added host import and export functions.
- Maintained page and search conditions when returning from attack log details.
- Added scan tool recognition.

## 20230911 (v1.0.116)
- New version supports remote upgrade.
- Fixed WebSocket reconnection mechanism.

## 20230830 (v1.0.113)
- Refactored WAF engine loading process.
- Host modifications now take effect immediately.
- Attack log now includes response code query.
- Improved extraction method and remarks for configuration data.
- Fixed encoding issue when writing logs.

## 20230828 (v1.0.111)
- Optimized and processed resp content.

## 202308271 (v1.0.108)
- Added check for port availability when adding or editing hosts.
- Added global website configuration.
- Dynamic handling of configuration items.
- Fixed the issue of rules not updating in real-time.

## 20230825 (v1.0.106)
- Added direct rule addition from logs.
- Added optimization of log list.
- Added quick addition of blacklist IPs from logs.
- Added response code.
- Added deletion days, extracted from the database.

## 20230824 (v1.0.105)
- Added notification frequency control.
- Added custom cache.
- Fixed the issue of rules using "or" logic.
- (Experimental) System firewall: separated for Linux and Windows.
- Reorganized city information summary.

## 20230728 (v1.0.103)
- Fixed the issue of not being able to block specific URL logs.

## 20230711 (v1.0.102)
- Added new packaging and compilation method.
- Added recording of content if it is a specific URL.
- Added detection of static resources.

## 20230619 (v1.0.101)
- Automatic startup service to avoid inability to start if the service is down.
- Fixed the issue of deleting historical logs.
- Added system configuration.
- Restructured message notification templates.

## 20230601 (v1.0.100)
- Recorded maximum body length, changed to global.

## 20230530 (v1.0.100)
- Fixed the issue of CPU and memory being occupied for a long time due to interval time, causing the system to be killed.
- Added memory exception troubleshooting.

## 20230525 (v1.0.99)
- Optimized the display of attack logs.
- Other optimizations.
- Fixed the issue of rules not being updated in real-time.
- Upgraded frontend framework version.
- Upgraded database ORM version.

## 20230524 (v1.0.98)
- Fixed the issue of delayed deletion causing the system to still function normally.
- Fixed the issue of queue data possibly being empty, causing save exceptions.

## 20230403 (v1.0.97)
- Fixed multiple issues.
- Added real-time communication through WebSocket.
- When deleting hosts, also delete all associated protection information.

## 20230330 (v1.0.96)
- Moved time-consuming information to the queue.
- Message notification for login information.

## 20230329 (v1.0.95)
- Added system compile and package version number.
- Added system logs.

## 20230210 (v1.0.94)
- Independent log library.

## 20230206 (v1.0.93)
- Added URL whitelist prefix matching and other comparison modes.

## 20230204 (v1.0.92)
- Custom server name added.

## 20230203 (v1.0.91)
- Initialized account information to default values.
- Optimized WAF engine.
- Added WeChat public account notification push.
- Improved login and authentication.

## 20230202 (v1.0.90)
- Handling of login section.
- Added basic content for account management and logs.

## 20221226 (v1.0.89)
- Added cross-site detection.
- Added SQL injection detection.

## 20221211 (v1.0.88)
- Added Linux-related configuration.
- Fixed the issue of host80 without a port causing an exception.

## 20221209 (v1.0.87)
- Added log query.
- Upgraded frontend version.

## 20221203 (v1.0.86)
- Added file compression for Windows.
- Added rule access variable values.

## 20221202 (v1.0.85)
- Added time zone support.
- Fixed the issue of incorrect deletion prompts.
- Added overview of IP-related situations on the homepage.
- Added processing of interval data statistics on the homepage.

## 20221201 (v1.0.84)
- Optimized message logic processing.
- Fixed deletion issue.
- Added blacklist IPs, restricted URLs.
- Added host selection in the frontend.
- Added IP and URL whitelists.
- Added URL privacy protection.
- Added anti-CC.
- Upgraded WAF engine.

