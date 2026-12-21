# Live Security Feed & Incident Events

## Overview

The **Live Security Feed** bridges the gap between macro dashboard totals and noisy individual alerts by tracking **lifecycle-based incidents** (`Ongoing → Live Updates → Auto-Recovered with Total Duration`):

- **Sustained Single-IP Attack**: Aggregates repeated blocks from the same IP on a site, updating total hits, current/peak rate, and live duration in place.
- **High-Risk Attack Aggregation**: Highlights concentrated hits on high-severity rules (SQLi, RCE, Webshell, Path Traversal, CC auto-ban) immediately.
- **Distributed Multi-IP Rollup**: When ≥ 5 distinct attacking IPs hit the same site simultaneously, they automatically collapse into **a single site-level "Distributed Attack" card** tracking total unique IPs and Top 10 source IPs (with geolocation and hit counts)—preventing UI and alert flooding.
- **Site Throughput Spike (QPS + Bandwidth)**: Uses an in-memory sliding baseline window to monitor both requests per second (QPS) and real byte throughput (MB/s), along with **Normal vs. Blocked traffic mix**, so you can instantly distinguish legitimate traffic bursts from attacks.

<!-- Image: Persistent right-edge Live Feed dock and slide-over incident drawer -->

## How to Use

### 1. Monitor Live Incidents Anywhere

- A persistent **Live Feed** dock sits on the right edge of every console page (without overlapping the bottom-right AI Assistant):
  - Displays a calm green dot when all sites are within baseline, or a red/orange indicator with the ongoing count when incidents are active.
  - Hover for a quick summary tooltip; click to open the **Live Security Feed** slide-over drawer.
- Filter by **All / Ongoing / Sustained & High-Risk / Traffic Spike** and by **Site**. Ongoing incidents stay pinned at the top with live duration timers, followed by recently recovered events from the last 24 hours.

::: tip How to Hide the Right-Edge Dock
Go to **System Settings → Parameter Settings**, set `live_incident_dock_enable` to **Off (0)**, and save. The dock hides immediately without reloading the page. You can still access **Dashboard → Live Incident Archive / Live Incident Policy** from the left menu.
:::

### 2. One-Click Mitigation in the Drawer

- **Single-IP Attack Cards**:
  - Click **Ban IP** to choose between:
    - **WAF Application Blacklist (Recommended)**: Applies only to the affected site, works accurately behind CDNs/reverse proxies via real IP headers, and never locks out Admin/SSH access.
    - **OS System Firewall (Host-Wide Drop)**: Blocks packets at the OS kernel level (iptables/nftables/Windows Firewall) across all ports with zero TLS/WAF overhead; supports expiration durations (1 hour / 24 hours / 7 days / Permanent).
  - Banned cards remain visible for auditing with a **`✓ In WAF Blacklist`** / **`✓ In OS Firewall`** / **`✓ WAF + OS Firewall`** status badge.
- **Distributed Attack Cards**:
  - Click **Top 10 IPs** to view top offending IPs, geolocations, hit counts, and real-time block statuses, with batch ban support (WAF Blacklist or OS Firewall).
  - Click **Tighten CC** to jump directly to the site's CC protection settings to enable stricter rate limiting or human verification.

::: warning System Firewall Precautions
1. Never ban your own office IP or a shared NAT gateway—OS firewall rules apply to all ports, including the admin console and SSH/RDP.
2. Behind a CDN or reverse proxy, OS firewall only sees direct TCP peer IPs; use the **WAF Application Blacklist** instead.
:::

### 3. Configure Policy & Start/Recovery Notifications

Open **Dashboard → Live Incident Policy** (or click **Policy** in the drawer header):

1. Pick a sensitivity preset (**Sensitive / Standard (Recommended) / Relaxed**) or customize individual thresholds.
2. Under **Event-Level Notifications (Start / Recover)**:
   - Toggle **Notify on Incident Start** and **Notify Summary on Recovery**;
   - Select enabled notification channels from Notification Management (WeCom, DingTalk, Feishu, Email, Webhook, etc.; also compatible with subscriptions for `live_incident_start` and `live_incident_recover`).
3. Click **Save** to hot-reload immediately without restarting SamWaf.

<!-- Image: Live Incident Policy and Start/Recovery Notification Configuration -->

### 4. Archive & Data Retention

- Open **Dashboard → Live Incident Archive** to search historical incidents by site, status, and category.
- Records are stored in the `live_incidents` table in the stats database (`samwaf_stats`) and integrated into **System Settings → Data Retention → Stats DB** (pre-seeded with 90 days / 50,000 rows, disabled by default until enabled).

## Field Reference

### Detection Policy Parameters

| Field | Description |
|---|---|
| Sensitivity Preset | Built-in Sensitive (2x), Standard (3x, recommended), and Relaxed (5x) presets |
| Sustained Single-IP Attack | Minimum blocks per 1-minute window (default 20) and cooldown minutes to mark subsided (default 3) |
| High-Risk Attack Aggregation | Short-window hit threshold for SQLi / RCE / Webshell / Path Traversal / CC rules (default 5) |
| Site QPS Spike Detection | Dual threshold: relative baseline multiplier (default 3.0x) AND absolute floor (default 20 req/s) |
| Site Bandwidth Spike Detection | Dual threshold: relative baseline multiplier (default 3.0x) AND absolute floor (default 2.0 MB/s) |
| Hysteresis Recovery & Baseline | Traffic must stay below recovery multiplier (default 1.5x) for hold minutes (default 3) to mark recovered; baseline window defaults to 60 minutes |
| Start / Recovery Notifications | Sends at most 1 alert on start and 1 summary on recovery—no flooding while ongoing |

### Archive Table Columns

| Column | Description |
|---|---|
| Status | Sustained Attack / High-Risk Attack / Distributed Attack / Traffic Spike / Recovered / Subsided / Muted |
| Type | Triggered rule summary or spike dimension (QPS / Bandwidth) |
| Site | Affected protected domain |
| Summary | Source IP (with geolocation), total blocks, peak rate, or QPS/bandwidth and traffic mix |
| Started At | Timestamp when the incident was first triggered |
| Duration | Total duration from trigger to recovery/subsidence |
| Notifications | Delivery status for Start and Recovery notifications |

## FAQ

**Q: Why don't throughput spikes trigger immediately right after SamWaf starts?**  
To prevent cold-start false positives, throughput spike detection waits until at least 1 minute (six 10-second buckets) of baseline traffic has been collected. Single-IP and high-risk attack detection work immediately.

**Q: What happens if hundreds or thousands of botnet IPs attack at once?**  
Once ≥ 5 distinct attacking IPs target the same site, they automatically roll up into a single site-level **Distributed Attack** card with only 1 start notification and 1 recovery summary. Hard memory and active-card caps prevent OOM or UI lag.
