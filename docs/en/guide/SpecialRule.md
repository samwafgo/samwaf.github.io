# Built-in Special Rules

## Overview

Built-in Special Rules provide out-of-the-box, fine-grained protection against high-risk component vulnerabilities and response information leakage (covering Fastjson/Jackson deserialization, JNDI/Log4Shell injection, Spring/OGNL/SpEL expression injection, PHP Session Upload Progress injection, IIS/ASP.NET path normalization & code injection, and backend stack-trace / credential leakage).

- **Global Default + Per-Site Override**: Configure a baseline policy globally, and override individual rules on specific sites as needed. Unmodified rules inherit the global policy automatically.
- **Three-State Control**: Every rule supports `Off / Observe / Block (Mask/Block for response rules)`, allowing safe rollout in Observe mode before switching to Block.
- **Independent Enforcement**: Request-body special rules (such as Fastjson Body inspection) follow their own three-state action directly and are not downgraded by the global Body Observe mode.
- **Signed Hot Updates & Local Lock**: Rules are extracted to `data/samwafspecrule/` and support online hot updates verified by **Ed25519 digital signatures**. Create a `lock.txt` file in that directory to lock local rules against overwrites.

<!-- Image: Website Protection -> Built-in Special Rules main view -->

## Steps

### 1. Configure Global Default Policy

1. Navigate to **Website Protection → Special Rules** in the left menu.
2. Keep the top scope selector on **Global Default Policy**.
3. Use the category filter (segment `10` Deserialization/RCE, `20` Path/Parser Bypass, `30` Response Leakage), search box (supports `SAMWAF-` IDs, CVE IDs, and rule names), column header filters, or the top 4 summary cards to locate rules quickly.
4. Choose **Off / Observe / Block (Mask/Block)** for each rule, or use **Batch Set Observe** / **Restore Recommended**.
5. Select the **New Rule Upgrade Policy** for rules introduced in future rule pack updates:
   - **Follow Recommended (Default)**: High-confidence signatures default to Block; others default to Observe.
   - **Always Observe New Rules**: All newly added rules start in Observe mode to guarantee zero false-positive blocking.
   - **Keep New Rules Off**: Newly added rules stay disabled until manually enabled.
6. Click **Save & Hot Reload** to apply immediately across all inheriting sites.

### 2. Configure Per-Site Overrides

Two synchronized entry points are available:

- **Option A (In-Place Dialog, Recommended)**: Open **Website Protection → Website Management → Edit → Built-in Engine Protection**, locate the **Built-in Special Rules** row at the bottom of the table (hover over the status tags to preview the top 8 priority rules), and click **Rule Management** to adjust that site in a popup dialog without leaving the edit form.
- **Option B (Dedicated Page)**: Select the target website from the top scope dropdown on the **Special Rules** page.

In site view, each rule supports four states: **Inherit Global / Off / Observe / Block (Mask/Block)**. Click **Reset All to Inherit Global** to clear all overrides for that site.

<!-- Image: Website Edit -> Built-in Engine Protection -> Special Rules dialog -->

### 3. Check for Updates & Inspect Rule Changes

1. Click **Check Updates** next to the rule pack version tag at the top.
2. SamWaf fetches the remote manifest, enforces **Ed25519 signature verification**, and displays the current version, latest version, signature status, and a **local-diff change list** (`Added / Updated / Deprecated`) with `SAMWAF-` IDs, associated CVEs, and summaries.
3. Click **Upgrade & Hot Reload** to verify the package SHA256 and rule syntax before atomically applying the update. **All existing global and per-site action settings are preserved.**

::: tip Local Lock (`lock.txt`)
To freeze the local rule version or maintain custom edits in `data/samwafspecrule/builtin.yaml`, create an empty `lock.txt` file inside `data/samwafspecrule/`. While locked:
- Restarting SamWaf will not overwrite local rule files;
- Online upgrades are blocked with a clear lock notice;
- A **Reload** button appears in the header to hot-reload manual YAML edits immediately.
:::

### 4. Review Hits in Risk Logs

Matched special rules emit standardized labels prefixed with `专项防护:SAMWAF-xxxxxx`. In **Protection Logs → Risk Logs**, the left rule filter automatically groups them under the **Special Rules** collapsible group for one-click IP and log filtering.

## Field Reference

| Field / Control | Description |
| :--- | :--- |
| Rule ID | Permanently unique segmented ID (`SAMWAF-XXYYYY`); retired rules are tombstoned and never reused |
| Associated CVEs | Optional list of CVE IDs covered by the rule (searchable directly in the search bar) |
| Inspection Phase | Traffic phase inspected: `Request Body`, `URL Path`, `URL / Header / Body`, `Header / Multipart`, or `Response Body` |
| Effective Action | Final resolved action after merging global policy and site override (filterable via table header) |
| Action Setting | Global view: `Off / Observe / Block`; Site view adds `Inherit Global` (filterable via table header, including "Site Overrides Only") |
| Details | Opens a side drawer showing detection mechanism, prefilter notes, log group label, and false-positive guidance |

## FAQ

**1. Will enabling Response Leakage protection (`SAMWAF-300001`) break frontend JSON parsing?**  
No. Response rules only inspect text/JSON/HTML responses ≤ 256 KB (skipping images, downloads, and SSE streams). When set to Mask/Block, SamWaf performs **same-format masking** (replacing leaked JSON errors with a clean generic JSON error) so frontend parsers remain intact.

**2. Do existing websites require reconfiguration after upgrading?**  
No. Existing sites automatically inherit the global default policy with zero database migration. Saving other settings in the site edit form also preserves per-site special rule overrides automatically.

**3. Why are special rules independent from the global Body Observe mode?**  
Each special rule provides its own `Off / Observe / Block` switch so that explicitly setting a rule (such as Fastjson Body protection) to Block is never silently downgraded by the global Body Observe setting.

---

*Applicable Version: Unreleased (scheduled for the next official release)*
