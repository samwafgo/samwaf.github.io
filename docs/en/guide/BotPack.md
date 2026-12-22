# Search Engine Bot Pack

## Overview

The **Search Engine Bot Pack** centrally manages official crawler signatures (User-Agent keywords, official CIDR ranges, and reverse DNS PTR suffixes) as well as user-defined crawlers:

- **Zero-latency CIDR-first strong verification**: Ships with built-in baseline signatures for Bing, Google, Baidu, 360, ByteDance, Sogou, Yisou, and Applebot. Requests matching official or manually appended CIDRs are immediately marked as strongly verified (`StrongVerified=1`) in memory without DNS lookups—preventing CC exemption failures or false spoof verdicts caused by slow cross-border DNS lookups. Unmatched IPs automatically fall back to FCrDNS (reverse + forward DNS).
- **Threat IP false-positive protection**: Enabled by default, the **Auto-exclude verified search engine official IP ranges** link automatically removes (or cleanly subtracts from supernets) enabled official crawler CIDRs during Threat IP feed sync and firewall reconciliation, preventing public feeds (such as USTC or FireHOL) from blocking legitimate SEO crawlers and webmaster verification while continuing to block malicious IPs spoofing crawler User-Agents.
- **Read-only official baseline + local overrides**: Supports signed online pack upgrades under `data/samwafbotpack` (with `lock.txt` freeze protection). Upgrades preserve all local enable/disable toggles, manually appended CIDRs, and custom crawlers.

<!-- Image: Search Engine Bot Pack list page -->

## How to Use

### 1. View and Toggle Built-in Crawlers

1. Navigate to **Website Protection → Search Engine Bot Pack**.
2. The header shows the local pack version, update date, and lock status.
3. Search by name, code, or UA keyword, or filter by Built-in / Custom source.
4. Toggle **Enable** on any row to apply immediately. Disabling a built-in crawler also removes its official CIDRs from Threat IP auto-exclusion.

### 2. Append Extra CIDRs or UA Keywords to Built-in Crawlers

1. Click **Configure** on a built-in crawler row to open the drawer.
2. Official UA keywords, PTR suffixes, and official CIDRs are shown as read-only; you can append extra **UA keywords**, **PTR suffixes**, or **manual CIDRs / IPs (one per line)**.
3. Click **Save & Reload** to take effect immediately.

::: tip Security Validation
To prevent misconfiguration bypasses, `0.0.0.0/0`, `::/0`, IPv4 prefixes broader than `/8`, and IPv6 prefixes broader than `/24` are rejected. Pure User-Agent allowlisting is strictly forbidden—custom crawlers must define at least one CIDR or PTR suffix.
:::

<!-- Image: Configure built-in crawler drawer -->

### 3. Add a Custom Crawler

Useful for trusted monitoring probes or partner scrapers that need CC or captcha exemptions:

1. Click **Add Custom Crawler**.
2. Enter a name, case-insensitive UA keywords, and at least one custom CIDR/IP or PTR suffix.
3. Click **Save & Reload**. Custom crawlers can be edited or deleted at any time (built-in crawlers can only be disabled).

### 4. Online Verification Test

1. Click **Online Verify Test**.
2. Enter an IP address and User-Agent (or click a preset example).
3. Click **Run Verification** to inspect the verdict, `StrongVerified` status, verification path (`cidr` vs `fcrdns`), and whether the IP is covered by Threat IP auto-exclusion.

<!-- Image: Online verification test dialog -->

### 5. Online Pack Upgrade & Disk Reload

1. Click **Check for Pack Updates** to query the signed manifest.
2. When a newer version is available, click **Upgrade & Hot Reload** to download, verify SHA256 and signature, pre-validate in memory, atomically replace disk files, and reload without overwriting local customizations.
3. In offline environments, you can manually replace `data/samwafbotpack/builtin.yaml` and click **Reload from Disk**. Place an empty `lock.txt` file in `data/samwafbotpack/` to prevent startup overwrites and online upgrades.

### 6. Threat IP False-Positive Protection Link

Use the toggle bar at the top of this page (or inside **Threat IP Feeds → Exclusions**, both stay in sync):

- **On (default)**: Automatically excludes enabled built-in official crawler CIDRs (including supernet CIDR subtraction) from Threat IP enforcement across both WAF and system firewall layers.
- **Off**: Threat IP exclusions only apply to loopback/LAN/management ranges and manual exclusion entries.

## Field Reference

| Field / Control | Description |
| :--- | :--- |
| Crawler Name | Display name, source badge (Built-in / Custom), and unique `code`. |
| UA Keywords | Case-insensitive substrings used to route requests into crawler verification (never trusted alone). |
| Verification Method | `① CIDR First` performs 0ms in-memory strong verification; `② FCrDNS Fallback` runs reverse + forward DNS when not matched by CIDR. |
| Official / Manual CIDRs | Number of active official CIDRs plus manually appended entries. |
| Enable | Enables or disables recognition for this crawler (and its Threat IP protection if built-in). |
| Threat IP Protection Link | Maps to `threat_exclude_verified_bots` (default `1`), controlling automatic exclusion of official crawler CIDRs from Threat IP feeds. |

## FAQ

**1. Why were Bing verification requests like `/BingSiteAuth.xml` previously blocked by Threat IP feeds such as USTC?**  
Public honeypot-based feeds occasionally list search engine crawler nodes, and Threat IP blocking runs before crawler detection (or drops packets at the OS firewall level). With the Threat IP protection link enabled, official crawler CIDRs are removed or subtracted during feed sync and reconciliation.

**2. Can an attacker spoof a `bingbot` User-Agent to bypass Threat IP blocking?**  
No. Threat IP auto-exclusion matches strictly on verified official IP CIDRs and ignores User-Agent headers. Malicious IPs spoofing `bingbot` remain blocked.

**3. Does this work in air-gapped / offline deployments?**  
Yes. The binary embeds the baseline pack and extracts it to `data/samwafbotpack/builtin.yaml` on startup with zero outbound network requests required.

---

*Applies to: Unreleased (will ship with the next stable release)*
