 
# Website Configuration

::: tip Role requirements for write operations
Write operations for sites, path routes, load balancing, site groups and site import require the **Security Administrator** or **Super Administrator** role; the **Audit Administrator** is read-only. See [Account Management](./Account.md) for role details.
:::

## 1 Deployment Architecture:
Please layout the SamWaf firewall according to the architecture below.

### 1.1 Deployed on the Same Server (Common)
::: important
Important: Deploying on the same server may encounter situations where ports 80 and 443 are already in use. Please perform operations when the machine or website business is not busy. [Modify and view common issues](../faq/readme.md#_1-端口80-被占用情况)

:::

```mermaid
---
title: Deployed on the Same Server
---
flowchart TB
    A[Client Browser]
	B(SamWaf)
	C(Web Server)
	A --> B  
	B --> A
	subgraph Server1
    B --> C
    C --> B
    end
```

### 1.2 Deployed on Different Servers
This deployment method is suitable for servers with abundant resources, allowing SamWaf to be deployed separately, and the domain name should be resolved to the server where SamWaf is located. Other website servers can then be connected, exposing only the server where SamWaf is located.

```mermaid
---
title: Deployed on Different Servers
---
flowchart TB
    A[Client Browser]
	B(SamWaf)
	C(Web Server)
	A --> B  
	subgraph Server1
    B 
    end  
	B --> C
	subgraph Server2 
    C
    end
	C --> B
	B --> A 
```

## 2 Adding Websites Protected by the Firewall:

Key configuration; set it up once for future use.

### 2.1 Add Website
![Add a website protected by SamWaf firewall](/images/add_host.png)
- Website:
    - Enter the website domain name correctly, avoiding prefixes like https, http, or suffixes like /.
    
	For example: www.baidu.com, pan.baidu.com
	
::: tip Form sections
"Basic Content" is grouped into six sections: **Site / Listening & Protocol / HTTPS Certificate / Backend (Upstream) / Runtime / Notes**.
The fields below follow that order. The top-right corner of the form lets you switch between vertical/horizontal tabs and toggle fullscreen.
:::

- Listen Ports:
    - Declare each port this website listens on, together with the protocol that port speaks (HTTP or HTTPS). **The first row is the main port**; the rest are additional ports. Use "Add Port" to add a row and the delete button at the end of a row to remove one.
	http is 80 and https is 443. (If you have already installed Baota, Nginx, IIS, etc., you need to manually change the port to a non-80 or non-443 port.) [Modify and view common issues](../faq/readme.md#_1-端口80-被占用情况)
	- See [2.2 Listen Ports and Protocols](#_2-2-listen-ports-and-protocols) below.
- Encryption Certificate:
    1. If it's https, you need to select an encryption certificate. The 80 port does not require one.
	You need to click "Add New Certificate" to add a new certificate.
	
	![Add SSL Certificate](/images/add_ssl.png)
	```
	Typical filename: *.key Content format: -----BEGIN RSA PRIVATE KEY----- ... Copy and paste all the contents here.
	```
	- Certificate String
	```
	Typical filename: *.crt Content format: -----BEGIN CERTIFICATE----- ... Copy and paste all the contents here.
	```
	
	2. Select the corresponding certificate from the certificate folder.

     ![Select Certificate](/images/add_host_select_ssl.png)
	
- Startup Status:
	Automatic startup: After adding, it normally provides services; manual startup: after adding, it will not occupy ports and will not provide services.

- Strict Source Port:
    The strict source port is enabled by default. If disabled, it is suitable for outer Nginx or CDN situations.
	
- Backend System Type and Backend Application Type:
     Not necessary; you can select the actual type or keep the default (adaptations may be made for different backend access later).

- Backend Domain:
     Defaults to the primary domain and requires an `http://` or `https://` prefix. Set "Pass Backend Domain" according to the HTTP `Host` required by the origin: turn it off to preserve the visitor's original Host, or on to use the backend domain. See 2.3.
	  
- Backend IP:
     If SamWaf and the website are on the same server, fill in 127.0.0.1. If on different servers, please fill in the actual IP.	
- Backend Port:
     Situation 1: If SamWaf and the website are on the same server, then the port needs to be changed to something like 81 or other ports. Situation 2: If they are on different servers, you can keep the original port.

### 2.2 Listen Ports and Protocols

A port is a **machine-wide shared resource**: it has exactly one listener and speaks exactly one protocol.
That is why the protocol is declared **per port** instead of being inferred from the "SSL Certificate" switch.

<!-- Image: per-port protocol declaration -->

**Steps**

1. In the "Listening & Protocol" section, fill in the main port on the first row and pick its protocol (HTTP or HTTPS).
2. Click "Add Port" for additional ports and pick a protocol for each of them.
3. If any port is set to HTTPS, you must set "SSL Certificate" in the "HTTPS Certificate" section below to "SSL Certificate (upload required)" and configure the certificate, otherwise the form cannot be saved.
4. If a port protocol conflicts with another website on the same machine, the form shows a **red inline message naming the conflicting site** and the save is rejected.

**Field description**

| Field | Description |
| --- | --- |
| Port | Listen port, 1–65535, up to 32 entries, no duplicates |
| Protocol | Whether this port serves HTTP or HTTPS. **Port 80 may be HTTPS too**, it is your choice |
| IP Version | Listens on both by default (IPv4+IPv6). Tick "Set IP version (default IPv4+IPv6)" to reveal this column and pick "IPv4 only" or "IPv6 only" |
| Add port 80 (for certificate file validation) | Shown when the site has an HTTPS port and the main port is not 80; ticked by default, adds an `80:HTTP` row |

::: warning IP version
Before choosing "IPv6 only", make sure the machine really has an IPv6 address, otherwise that port cannot listen.
A listen failure is reported in the system log and in the admin notifications.

Unticking "Set IP version" resets every row back to IPv4+IPv6, so no invisible-but-effective setting is left behind.
:::

::: tip Why port 80 is added by default
Certificate issuance and auto-renewal via HTTP file validation (http01) require the CA to reach port 80 of this site
over **plain HTTP**, so an `80:HTTP` row is added by default for HTTPS sites.
If you order certificates with DNS validation, you can untick it and skip port 80.

Conversely, setting port 80 to HTTPS makes file validation impossible for both issuance and auto-renewal;
the form shows an orange warning in that case.
:::

::: tip Relationship with "Force 80 redirect HTTPS"
When "Force 80 redirect HTTPS" is enabled, the engine **occupies port 80 for the redirect** even if 80 is not listed
in the port table. A note is shown in the port area.
:::

**Upgrade notes**

When upgrading from an older version, sites with an empty port table keep **deriving the old way**, so behaviour is
identical to before the upgrade and no action is required. A site switches to explicit declaration only after you
edit and save its port area.

**FAQ: the whole machine's port 80 turned into HTTPS**

If a site used port 80 as its main port with SSL enabled, older versions turned the machine-wide port 80 into an HTTPS
listener, so every other plaintext HTTP site — and plaintext CDN origin-pull — returned
`400 Client sent an HTTP request to an HTTPS server`.
Set that site's port 80 protocol explicitly to **HTTP** and save; the certificate configuration is kept as-is.
Use "Port Overview" in the toolbar to confirm who occupies each port and with which protocol (see 9.1).

### 2.3 Origin Host (Pass Backend Domain)

In the add/edit website form, open **Basic Content → Backend (Upstream)** and set **Pass Backend Domain**. It is **off by default**. Choose according to the origin's virtual host or application requirements:

| Setting | HTTP Host received by the origin | Use case |
| --- | --- | --- |
| Off (default) | Preserves the visitor's original request `Host` | The origin uses the visitor's domain to select a website or tenant, including wildcard sites |
| On | Uses the host part of **Backend Domain** | The origin requires a fixed backend domain to match its virtual host |

For example, the website is `*.test.com`, the backend domain is `http://www.test.com`, and a visitor requests `www123.test.com`:

| Setting | HTTP Host received by the origin |
| --- | --- |
| Off | `www123.test.com` |
| On | `www.test.com` |

This option changes only the origin request's `Host`; the backend IP and port used for the connection still come from the origin settings. Different visitor and backend domains alone do not require enabling it.

The example explanation is hidden by default. Click the help icon to the left of **Pass Backend Domain** to expand it.

If the origin requires a fixed `Host` and also needs the visitor's original domain, enable this option and manually configure `X-Forwarded-Host: ${host}` as described in 2.4. To preserve only the original `Host`, leave this option off.

### 2.4 Custom Request Headers: Pass the Original Visitor Domain

Custom request headers and **Pass Backend Domain** are **configured independently**. To pass the original visitor domain to the backend application in a header:

1. Add or edit the website and open the **Custom Request Headers** tab.
2. Turn on **Enable Custom Request Headers**.
3. Click **Add Header** and enter the values below.
4. Save the website and configure the backend application or framework to read `X-Forwarded-Host`.

| Field | Value |
| --- | --- |
| Header Name | `X-Forwarded-Host` |
| Header Value | `${host}` |

`${host}` always uses the visitor's original request `Host`, regardless of **Pass Backend Domain**, and **may include a port**. For a request to `www123.test.com`, the header contains `www123.test.com`; if the original Host is `www123.test.com:8080`, the header also includes `:8080`.

Using the domains from 2.3:

| Requirement | Configuration | What the origin receives |
| --- | --- | --- |
| Preserve only the visitor's original Host | Turn off **Pass Backend Domain** | `Host: www123.test.com` |
| Use a fixed origin Host and pass the original visitor domain | Turn on **Pass Backend Domain**; enable custom request headers and add the entry above | `Host: www.test.com`, `X-Forwarded-Host: www123.test.com` |

::: tip Configure the application to read the header
Enabling **Pass Backend Domain** does not automatically add this custom header. Adding `X-Forwarded-Host` does not automatically make the application use it as the visitor domain; configure the application or framework accordingly.
:::

### 2.5 Upstream SNI (HTTPS Origin Handshake Hostname)

When the origin uses **HTTPS** and hosts multiple virtual hosts or SSL certificates on the same IP and port (for example, Windows IIS with "Require Server Name Indication (SNI)" enabled, or Nginx with multiple certificates on one port), the origin relies on **SNI** during the TLS handshake to select the right certificate.

If **Backend Domain** is set to an IP address (such as `https://127.0.0.1`), RFC 6066 does not allow sending an IP literal as SNI. By default, no SNI is sent during the handshake, which can cause the origin to pick the wrong certificate or reject the handshake. Use **Upstream SNI** when needed.

<!-- Image: Upstream SNI section under "Other Settings" on the website edit page -->

#### Where to Configure

- Edit the website, switch to the **Other Settings** tab, and configure **Upstream SNI** (placed next to **Skip HTTPS Certificate Verification**).
- When **Backend Domain** under **Basic Content → Backend (Upstream)** starts with `https://`, quick links showing the current status of **Upstream SNI** and **Skip Cert Verify** appear on the right side of the section header; clicking either jumps directly to that setting.

#### Modes

| Mode | Upstream SNI sent | Recommended use case |
| --- | --- | --- |
| Auto (Default) | Sends the hostname when **Backend Domain** is a domain; sends no SNI when it is an IP | Backward-compatible default; leave unchanged if single-certificate origins already work |
| Passthrough Visitor Host | Dynamically forwards the domain requested by the visitor (prefers client TLS SNI; falls back to request `Host` for HTTP-to-HTTPS upstreams; omits SNI for IP access) | Recommended for **Windows IIS**, wildcard sites (`*.xxxx.com`), and multi-domain origins |
| Use Site Domain | Always sends the website's primary domain | Single-domain sites pointing to a backend IP (automatically disabled when the site domain is `*`, a wildcard, or an IP) |
| Custom Domain | Sends a fixed hostname you specify (hostname only — no `https://`, port, wildcard, or IP) | Origins bound to a dedicated internal certificate domain (e.g., `origin.xxxx.com`) |

::: tip Difference from "Pass Backend Domain"
- **Upstream SNI** applies during the **TLS handshake** to select the origin's SSL certificate and takes effect only on HTTPS upstreams (including HTTPS path routes and load-balanced backends).
- **Pass Backend Domain** (see 2.3) changes only the **HTTP `Host` header** at the application layer.
- They are independent and do not replace each other. For example, when proxying `https://127.0.0.1` to multi-site IIS, set **Upstream SNI** to **Passthrough Visitor Host** while keeping **Pass Backend Domain** **Off** so the HTTP `Host` header also preserves the visitor's domain.
:::

::: warning Certificate Verification
When **Skip HTTPS Certificate Verification** is **Off** (strict verification), the certificate returned by the origin must cover the actual Upstream SNI hostname in its SAN/CN, otherwise the TLS handshake fails. For self-signed test origins, enable **Skip HTTPS Certificate Verification** as needed.
:::

## 3 Load Balancing:
Load balancing supports: Weighted Round Robin (WRR), IP Hash.
 
- Weighted Round Robin (WRR): Distributes requests to different servers in order based on the weights of the backend servers. Servers with higher weights are polled more frequently (higher probability).

- IP Hash: Uses the source IP address of the request to find the corresponding server from a hash table, ensuring that the same IP always accesses the same server.

### 3.1 Load Balancing Configuration
Click on the protected website to enable "Load Balancing."

![Load Balancing List](/images/loadbalanceindex.png).

### 3.2 Add Backend Load
![Load Configuration](/images/loadbalance_edit.png).

- IP: Enter the backend IP that can be accessed.
- Port: Enter the backend port that can be accessed.
- Weight: Enter the weight; for the Weighted Round Robin (WRR) mode, this increases the chance of customer access to that server.

## 4 Website Password Access  
Supported since v1.3.9-beta.11 , Add or edit the last tab for website password access.  
Website password access is disabled by default and can be enabled manually.
### 4.1 Website Password Access List

![Website Password Access List](/images/password_visit.png)

Here, you can view, add, edit, or delete.

The effect is as follows:

![Website Password Access Effect](/images/password_visit2.png)

## 5. Other Configurations  

### 5.1 Exclude URLs When Logging  

Enter one URL per line.

Matching is by **prefix**: if the request URL starts with any of these lines, that visit is not written to the log. Blank lines are ignored (an extra newline will not silently stop the whole site from being logged).

### 5.2 Exclude IPs When Logging

One entry per line, or comma-separated.

Skips logging by **source IP**, a separate dimension from the URL exclusion above; the two are unioned.
Four notations plus one reference are supported:

| Notation | Example |
|----------|---------|
| Single IP | `203.0.113.7` |
| CIDR | `10.0.0.0/8` |
| Wildcard | `192.168.1.*` |
| Range | `10.0.0.1-10.0.0.50` |
| IP group reference | `group:office` (group codes come from [IP Group](./IPGroup.md); changing the contents of the group takes effect immediately for every site naming it) |

Lines starting with `#` are comments. A malformed pattern is rejected when you save and the offending line is named,
never silently ignored. Saving is enough - no restart needed.

::: warning Only plain requests are silenced
**Security events** from an excluded IP (rule hits, blocks) are still recorded - an office exit is often one
NAT-shared address, and silencing it outright would make a real attack invisible.

Excluded requests write no log row, are not counted in request statistics and never reach the Source & Path Analysis
rollups, while their inbound and outbound bytes are still metered, so they remain visible on the traffic charts.
:::

Besides this per-site list there is a **global list** in Log Settings on the Access Log page (see
[Visit Log](./VisitLog.md)); addresses that are global by nature, such as an office exit or a monitoring probe,
are easier to maintain there.

### 5.3 Access Timeout Settings  

Supported since v1.3.9-beta.13, Default is 60 seconds. Unit: seconds. If set to 0, there is no limit.  

![Access Timeout Settings](/images/response_timeout.png)   

Here is the translation:

## 6. Export and Import  
### 6.1 Export  
The export function allows you to export all host information. If this is your first time, it can be used as the template for initialization imports.

### 6.2 Import  
There are two options for importing host information:
- Import new host codes (for new data)
- Import retained host codes (for old data)  
![Import Parameters](/images/import_host.png)

> Import is a site import write operation and requires the **Security Administrator** or **Super Administrator** role. Rows with a static site enabled are treated as new sites and their static directories are validated row by row; see [17.2](#_17-2-static-file-directory-restrictions).

PS: SamWaf is lightweight. For migrating old data, we recommend shutting down the service and directly copying all the data from the directories to the new server.
  
## 7. Bind Multiple Domains Simultaneously

Multiple domains can be supported, one per line. Wildcard domains are also supported.

![Bind Multiple Domains Simultaneously](/images/bind_more_domain.png) 

## 8. Health Check

When enabled, scheduled health checks run every 5 seconds and update backend health using consecutive failure/success thresholds. With load balancing enabled, unhealthy backends are excluded and used again after recovery. The **Health Check** tab in the website editor lets you configure these checks and diagnose origin responses before saving.

### 8.1 Custom Configuration

![Custom Configuration](/images/healthy_config.png)

| Field | Description |
| --- | --- |
| Enable Health Check | Enables/disables scheduled checks. You can still edit the conditions and run a manual test when off. |
| Check Method | GET / HEAD; default GET. Confirm that the backend supports HEAD before using it. |
| Check Path | Default `/`; an empty value also checks `/`. Use a site-relative path starting with `/`; query parameters are allowed. Maximum 2048 bytes; full URLs, addresses starting with `//`, fragments and control characters are rejected. |
| Expected Status Codes | Default `200,`. Separate multiple HTTP codes with commas; a trailing comma is allowed. Codes must be 100–599 and the list must not exceed 512 bytes. Empty uses `200,201,202,203,204,301,302,303,307,308`. |
| Response Timeout | Default 5 seconds. Manual tests accept an integer from 1 to 120 seconds. |
| Consecutive Failures | Default 3, range 1–10. Scheduled checks accumulate these failures before changing runtime health. |
| Consecutive Successes | Default 3, range 1–10. Scheduled checks accumulate these successes to restore health. |

### 8.2 Health Status Display

![Status Display](/images/healthy_loadbalance.png)

Health status in the website list and load balancing comes from scheduled checks. A manual test's result describes one request and does not represent runtime health status.

### 8.3 Test Health Check Before Saving

1. Edit the website, open **Health Check**, and set the method, path, expected status codes and timeout.
2. Confirm that the current backend domain, IP and port on the **Basic Content** tab describe the intended target.
3. Click **Test Health Check** without saving first. The button shows a loading state and prevents repeated clicks while testing.
4. Review the completed count and each backend's result. Use the dial address, check URL, request Host, expected/actual status codes, elapsed time and reason to diagnose the response.

<!-- Image: manual health test button, progress and per-backend results -->

A **single origin** uses the current form's origin settings. **Load balancing** uses the saved backend list for this website together with the current form's origin settings. Larger lists are tested in batches, with results added until all backends have been checked. For a new website using load balancing, save the website and configure its backends before testing.

| Result | Meaning |
| --- | --- |
| Passed | This request returned an expected status code. |
| Failed | The connection failed, timed out, or returned an unexpected status code. Review the reason. |
| Skipped | A valid check request could not be constructed for the target, for example because of an unresolved wildcard or invalid backend settings. |

::: tip Manual tests are diagnostic
A manual test does not save configuration, change runtime health status or consecutive counts, or trigger health status notifications. Tests remain available when scheduled checks are off; the page states that scheduled checks remain off. A failed test leaves the scheduled thresholds and switch at their configured values.
:::

Changing health or origin settings marks existing results as **outdated**; run the test again. Closing the website editor cancels the current manual request. Reopening clears old results, and a previous response cannot overwrite another website or a newer test. Requests already received by the origin cannot be recalled; scheduled checks continue independently.

Manual checks send GET/HEAD to the origin and use the same connection and Host behavior as scheduled checks. **The check URL, dial address and request Host may differ**. Diagnose the values shown in the result rather than inferring the target from its domain alone. If HEAD returns an unexpected code, first confirm that the application supports it.

#### Common notices

| Notice | Cause and what to do |
| --- | --- |
| The target is a local SamWaf listening port; enter the origin address | The origin IP/port points at SamWaf itself (the management port or a local business listener). Enter the real origin address; origins on other local ports are not affected. |
| Health tests are busy; please retry later | Several test batches are already running. Retry in a moment. |

A manual test runs at most 4 batches at a time, with at most 5 backends per batch. Larger backend lists are tested batch by batch, and the run only reports completion after every batch finishes.

## 9 Website List Page

After opening the "Website Configuration" page, you can see the list of all protected websites and a set of management actions.

### 9.1 Toolbar Buttons

| Button | Description |
| --- | --- |
| New Protection | Opens the add-website form to add a protected site |
| Export Data | Exports all website information to Excel (can be used as an import template, see Section 6) |
| Import Data | Imports website information from Excel, supporting two strategies: "import new host codes" / "import retained host codes" (see Section 6) |
| Batch Protection Switch | Changes the protection status of all sites at once; choose `Protected` or `Unprotected` (a second confirmation appears) |
| Batch Copy Configuration | Copies selected configuration modules from a source site to multiple target sites (see 9.4) |
| Batch Import Nginx Sites | Jumps to the "Batch Import Sites" tab of the "One-Key Modify" page to extract sites from an Nginx configuration in bulk and add them as protected hosts (see [One-Key Modify](./OneKeyMod.md)) |
| Port Overview | Shows which websites occupy each port on this machine and with which protocol (see 9.6) |

The top-right area supports filtering by **Website** and clicking **Search**; the website, main port, backend IP, backend port, and remarks columns also support in-column input filtering.

Right below the toolbar there is a **group navigation bar** for filtering websites by group. Creating and maintaining groups also happens on that same row (see 9.5).

<!-- Image: Website list -->

### 9.2 List Display

Each row shows: Website (with nickname, SSL tag, bound multi-domains/multi-ports), Listen Ports, **Group**, Stats, Status, Backend IP, Backend Port, Remarks, Create Time, and Operation.

The **Listen Ports** column shows every port of the site as a "port·protocol" tag, e.g. `443·HTTPS`, `80·HTTP`.
If the site declares a protocol different from another site on the same port, the tags turn red and a "Port conflict"
marker is appended; hover it for guidance.

The **Group** column shows the group tag of the website; clicking a tag filters the list down to that group. Websites without a group show "Ungrouped", and the global website shows `-`.

The **Stats** column shows in real time: PV, UV, Blocked (today's attacks), Inbound/Outbound traffic, QPS, and Connections.

The **Status** column contains several switches and tags:

| Item | Description |
| --- | --- |
| Health Status | Backend health (shows normal/abnormal when health check is enabled) |
| Guard Status | Protection toggle, `Protected` / `Unprotected`; a confirmation appears when toggled |
| Start Status | Startup toggle, `Auto Start` / `Manual Start`; a confirmation appears when toggled |
| Static Service | Shows an "On" tag if the static website feature is enabled |
| Strict Source Port | Shows a tag if strict source port is disabled |

### 9.3 Row Actions

The **Operation** column shows the two most frequently used actions directly:

| Action | Description |
| --- | --- |
| Edit | Opens the configuration form of this website |
| Auto Cert | Short label for "SSL Auto Apply"; hover to see the full name |

The remaining actions live under the **More** dropdown:

| Action | Description |
| --- | --- |
| Copy | Quickly create a new site based on this one; SSL and bindings are cleared |
| Delete | After deletion the site info and rules are cleared and **cannot be recovered** |

> Note: The global website can only have its guard status configured — it cannot be copied, edited, deleted, or issued certificates.

> Tip: When there are many columns the table scrolls horizontally. The **Operation column stays pinned to the right** and the selection column stays pinned to the left, so you never have to scroll to the end just to act on a row.

### 9.4 Batch Copy Configuration

After clicking **Batch Copy Configuration**:

1. Select the **Source Site** (an already configured site).
2. Tick the **Copy Modules**; currently supported: Cache Configuration, Response compression.
3. In the **Target Sites** list, tick one or more sites (Select All is available); the source site is automatically excluded.
4. Click **One-Click Copy**. The dialog shows the copy progress and reports success on completion.

<!-- Image: Batch copy config dialog -->

### 9.5 Website Groups

Once you have many websites, locating one by fuzzy domain search gets tedious and batch operations mean ticking rows one by one. **Website groups** let you classify sites by your own criteria (production / test / intranet, by customer, by data center, ...).

> **A group is only an organizing and filtering dimension.** It does not apply any protection configuration to a website and does not affect how the WAF handles requests. Moving websites in and out of groups changes nothing about protection behavior.

#### 9.5.1 Group Navigation Bar

The row right below the toolbar is the group navigation, from left to right:

| Item | Description |
| --- | --- |
| Group | Label |
| All Sites *N* | No filter; shows every website (including the global website) |
| Ungrouped *N* | Only websites that have not been assigned to a group |
| Each group *N* | Click to filter by that group; the number is the site count in it |
| + New Group | Creates a group |
| Move to Group (*N*) | Moves the websites ticked in the list into a group; greyed out when nothing is selected |

Switching groups automatically returns the list to **page 1**.

#### 9.5.2 Creating and Maintaining Groups

- **Create**: click "+ New Group", enter a group name (1-50 characters, must not duplicate an existing group), pick one of the 8 preset tag colors, and optionally add remarks.
- **Maintain**: hover over a group to reveal `⋮`, which offers **Rename / Change Color**, **Move Left**, **Move Right** and **Delete**. Move Left/Right reorders the group on the navigation bar.
- **Delete**: deleting a group **does not delete the websites**. They fall back to "Ungrouped" and their configuration and protection status are untouched. The confirmation tells you how many websites the group contains.

#### 9.5.3 Assigning Websites to a Group

Two ways:

1. **One website**: on the "Basic" tab of the add/edit website form there is a **Group** select; leave it empty for ungrouped. The "+ New Group" link next to it creates a group in place and fills it in automatically.
2. **In bulk**: tick websites in the list (leftmost selection column), then click "Move to Group" on the group navigation bar and pick a target group, or pick "Move out (Ungrouped)" to unassign them. Up to 500 websites per operation.

> The global website does not take part in grouping; its checkbox is disabled, and the backend skips it even if it is included some other way.

#### 9.5.4 FAQ

- **The Group column shows "Unknown Group"**: the group referenced by that website no longer exists. The usual cause is importing website data (the `hosts` table) from another SamWaf instance without importing the group data as well. The list does not error out — just use "Move to Group" to reassign it.
- **Groups are empty after upgrading**: expected. Groups are a new feature; after upgrading every website starts out "Ungrouped", which behaves exactly as before.

### 9.6 Port Overview

Click "Port Overview" in the toolbar to see how **every port on this machine** is currently occupied.
A port is a machine-wide shared resource: one listener, one protocol — this table is the place to look when
a port you configured does not behave as expected.

<!-- Image: Port Overview -->

| Column | Description |
| --- | --- |
| Port | Port number |
| Active Listener | The protocol and IP version actually in effect on that port; shows "Not listening" when no listener is up |
| Websites | All sites occupying the port, each tag showing the protocol it declared; the main port carries a "main" suffix and a port implicitly taken by "Force 80 redirect HTTPS" carries an "auto (HTTPS redirect)" suffix |
| Status | "OK" / "Protocol conflict" / "Not listening"; conflicting rows are highlighted in red |

A "Protocol conflict" means several sites declared different protocols on the same port; the **site loaded first**
wins. Fix it by editing the sites to agree on one protocol, or by moving one of them to another port.

## 10 Built-in Engine Protection

In the "Engine Protection" tab of the add/edit website form, you can toggle the built-in detections per site:

| Detection | Description |
| --- | --- |
| Bot Detection | Detects whether search engines are spoofed |
| SQL Injection Detection | Detects SQL injection |
| XSS Detection | Detects XSS attacks |
| Scanner Detection | Detects scanning tools |
| RCE Detection | Remote code execution detection |
| Sensitive Word Detection | Sensitive word detection |
| Directory Traversal Detection | Directory traversal detection |
| OWASP Set Detection | OWASP rule set detection |
| AI Detection (Beta) | Detects anomalous requests with a machine-learning model; requires uploading a model package and enabling the global AI switch first. Use observation mode to verify false positives before switching to blocking. |

### 10.1 Log-only Mode

When "Log-only Mode" is enabled, SamWaf records attack logs but does not block attack requests — useful for observing false positives early after going live.

### 10.2 IP Extraction Mode

Selects how the client IP is extracted from a request; this setting applies to all features such as CC protection, CAPTCHA, and IP whitelist:

- **NIC Mode**: gets the client IP directly from the network connection (for direct-connection scenarios).
- **Proxy Mode**: gets the real IP from HTTP headers (X-Forwarded-For, etc.) (for scenarios using CDN, Nginx, and other proxies).

### 10.3 Real IP Source (Proxy-mode hardening)

When **Proxy Mode** is selected, a **Real IP Source** dropdown appears to decide how the real client IP is safely extracted from headers, preventing a direct-connect attacker from spoofing proxy headers to bypass the blocklist/allowlist. **This is ignored in NIC mode. Empty keeps the legacy behavior — zero impact for existing sites.**

Selecting a source shows a live description under the dropdown and reveals the matching config fields:

- **Default (compat, leftmost XFF)**: takes the leftmost IP of `X-Forwarded-For`. The leftmost value can be spoofed and its source is not verified. Zero impact for existing sites; new sites should prefer one of the three hardened modes below.
- **Specific HTTP header**: reads the real IP only from the header you specify (**Real IP Header**, e.g. `X-Real-IP`/`CF-Connecting-IP`). Good when the upstream sets exactly this one header; still recommended to set **Trusted Proxy CIDRs** to verify the source.
- **XFF depth / trusted proxy**: takes the Nth hop counting from the right of `X-Forwarded-For` based on the number of reverse-proxy layers (nginx etc. append the real IP on the right). Set **Nth hop from right** + **Trusted Proxy CIDRs**; most accurate with multiple self-hosted proxies / load balancers.
- **CDN provider preset**: selecting a CDN vendor automatically uses that vendor's real-IP header and verifies the source against the central store's official origin ranges (spoofing is rejected). For vendors without public origin ranges (e.g. EdgeOne, Aliyun), first configure or fetch the ranges on the [CDN Origin IPs](./CDNIP.md) page, otherwise source validation falls back to the network-layer IP. Once a vendor is selected, this shows the vendor's central-store downloaded count and last update time (read-only, no manual entry).

<!-- Image: Real IP Source dropdown and per-mode fields under Proxy mode -->

#### Field Reference

| Field | Description |
| --- | --- |
| Real IP Source | Decides how the real client IP is extracted in proxy mode; empty = legacy (leftmost XFF, spoofable). |
| Real IP Header | In "Specific HTTP header" mode, the header to read the real IP from. |
| Nth hop from right | In "XFF depth / trusted proxy" mode, the Nth non-trusted hop counting from the right of XFF. |
| Trusted Proxy CIDRs | Comma-separated CIDR/IP. The real-IP header is trusted only when the direct peer is within these ranges (or the selected CDN's origin ranges), preventing spoofing. |
| CDN Provider | The vendor selected in "CDN provider preset" mode; determines the real-IP header and the official origin ranges used for source validation. |

## 11 Cookie Security

Configured on the **Cookie Security** tab of the website edit page. When enabled, SamWaf hardens the `Set-Cookie` headers returned by the backend on the response path — **add-if-missing only, never overriding values the application already set** — and preserves all original cookie content (Path / Domain / Max-Age / Expires, etc.). Over HTTP, Secure is not auto-added to avoid breaking cookies.

<!-- Image: "Cookie Security" tab on the website edit page -->

### 11.1 Steps

1. Edit the website and switch to the **Cookie Security** tab.
2. Turn on **Enable cookie security** (click **Recommended** to fill in suggested values in one click).
3. Set HttpOnly / Secure / SameSite / Excluded cookie names as needed.
4. Save the website configuration to apply.

### 11.2 Field Reference

| Field | Description |
| --- | --- |
| Enable cookie security | Off / On. Set-Cookie is processed only when on. |
| HttpOnly | Leave as-is / Add if missing. Appends HttpOnly when absent to prevent scripts from reading the cookie (mitigates XSS session theft). |
| Secure | Leave as-is / Force add / Auto-add on HTTPS only. Adding Secure over HTTP breaks the cookie, so "Auto-add on HTTPS only" appends it just when the current request is HTTPS. |
| SameSite | Leave as-is / Lax / Strict / None. Choosing None also adds Secure (browsers require Secure for SameSite=None). |
| Excluded cookie names | Matched cookies are left untouched (comma-separated). Useful for third-party / SSO cookies that need cross-site behavior, e.g. `_ga,sso_token`. |

> Recommended policy: On + HttpOnly "Add if missing" + Secure "Auto-add on HTTPS only" + SameSite=Lax.

## 12 CSRF Protection

Configured on the **CSRF Protection** tab of the website edit page. When enabled, SamWaf validates the `Origin` / `Referer` of **state-changing requests** (POST / PUT / DELETE / PATCH, etc.) against this site; if the source is not this site, the request is treated as Cross-Site Request Forgery (CSRF) and blocked. This runs entirely on the WAF side and is transparent — no backend changes are required, and safe methods like GET / HEAD are never checked.

`Origin` is used first (more reliable); when a request has no `Origin`, `Referer` is used instead. This site's domain and any domains listed under "Bind Multiple Domains" are automatically trusted.

::: tip Prerequisite
CSRF protection is part of the request inspection chain and only takes effect when the website's **protection is enabled** (protection shown as on in the website list). If "Log-only mode" is on for the website, matches are only logged and not actually blocked.
:::

<!-- Image: "CSRF Protection" tab on the website edit page -->

### 12.1 Steps

1. Edit the website and switch to the **CSRF Protection** tab.
2. Turn on **Enable CSRF protection** (click **Recommended** to fill in suggested values in one click).
3. Check the protected methods, fill in extra allowed origins, and set the no-origin-header behavior and excluded paths as needed.
4. Save the website configuration to apply.

> You can also toggle **CSRF Protection** and **Cookie Security** on/off directly from the overview on the **Protection** tab, then click **Configure** to jump to the corresponding tab for details.

### 12.2 Field Reference

| Field | Description |
| --- | --- |
| Enable CSRF protection | Off / On. Origin validation runs only when on. |
| Protected Methods | Only the checked methods (POST / PUT / DELETE / PATCH) are origin-validated; safe methods (GET / HEAD / OPTIONS) are skipped. |
| Extra Allowed Origins | This site's domain and bound domains are allowed automatically; add extra trusted origins here. One per line, supports `host`, `scheme://host`, or wildcard `*.example.com`. |
| When No Origin/Referer | How to handle requests with neither Origin nor Referer: Allow (default) / Block. Native apps, curl, and server-to-server calls often have no such headers, so Allow avoids false blocks; switch to Block for stricter policy. |
| Excluded Path Prefixes | Paths matching a prefix skip CSRF checks, one per line. Good for webhooks, callbacks, and token-authenticated APIs that have no browser origin headers, e.g. `/api/webhook`. |

> Recommended policy: On + protect POST/PUT/DELETE/PATCH + Allow when no origin header, and configure excluded paths for API / webhook endpoints.

## 13 Web Page Anti-Tampering

Configured on the "Web Page Anti-Tampering" tab of the website edit page. Once enabled, SamWaf learns a "correct page" baseline (content hash + body) for the static URLs you specify, then compares the hash of every response for those URLs. If a page is tampered with (origin compromised, files modified), SamWaf serves the learned correct copy back to the visitor, raises an alert, and logs an attack record.

It uses **reverse-proxy response baseline comparison**, so SamWaf does not need to be on the same machine as the site files — a remote backend is protected too; and there is no extra origin fetch, since the proxy already forwards to the backend and anti-tampering just compares the hash once on the way back. Both egress paths are covered: reverse proxy, and SamWaf's own static serving (static site service / path-routing static files).

::: tip Prerequisite
Web page anti-tampering is part of the response handling chain and only takes effect when the website's **defense is enabled**. If the website has "Log-only mode" on, a hit is only logged and not actually replaced. Pages whose baseline body exceeds the "Baseline Size Cap" are neither learned nor protected.
:::

::: warning Only for byte-stable static assets
A byte-for-byte hash baseline only suits assets that return identical content every time: truly static `.html` / `.js` / `.css` / images, etc. If the page body embeds content that **changes on every request** (real-time timestamps, CSRF tokens, random numbers, etc.), it will be misjudged as tampered — do not protect such dynamic pages (or use "Alert only" first to observe).
:::

<!-- Image: "Web Page Anti-Tampering" tab on the website edit page -->

### 13.1 Steps

1. Edit the website and switch to the "Web Page Anti-Tampering" tab.
2. Turn "Enable Web Page Anti-Tampering" on (click "Recommended" to fill in suggested values: On + Serve correct copy + 1MB cap).
3. **Save the website first** (protected URL rules are stored per website and require the website to exist).
4. Back on the "Web Page Anti-Tampering" tab, under "Protected URLs" click "Add Protected URL" and enter an exact path (e.g. `/index.html`, `/app.js`, `/logo.png`).
5. After saving, the **baseline is learned automatically on the first visit** to that URL, and the status changes from "Pending" to "Learned".

> You can also toggle "Web Page Anti-Tampering" on/off directly in the overview on the "Defense" tab, and click "Configure" to jump to this tab.

### 13.2 Extract Protected URLs from a Page in Bulk

When adding URLs one by one is tedious, use "Extract from Page" to discover them automatically:

1. Above "Protected URLs" click "Extract from Page".
2. Pick the "Domain" (the dropdown lists the site's primary domain plus its bound extra domains), then enter a page path (default `/`).
3. Click "Extract" — SamWaf fetches this page via the website's configured backend and parses the **same-site** js / css / html / images referenced by the page, listed with type tags.
4. All candidates are selected by default; adjust as needed, tick "Ignore URL Params" if desired, and click "Add Selected" to create rules in bulk (existing ones are skipped automatically).

::: tip Fetches this site only, no external address
Extraction only fetches via the website's configured backend (the same backend it normally proxies to); it never visits any external address you type, and only lists same-site resources — third-party CDN references on the page are dropped automatically.
:::

### 13.3 Relearning and Bulk Actions

- **Relearn**: after you **legitimately update a page**, its content changes and would be flagged as tampered; click "Relearn" on that row — SamWaf immediately re-fetches the URL from the backend and rebuilds the baseline on the spot (for a website with no backend configured, it falls back to "relearn on next visit").
- **Relearn Selected / Relearn All**: relearn multiple selected rows in bulk, or relearn all protected URLs of the site at once (handy after a release).
- **Delete Selected**: delete multiple selected rows at once.
- **View Baseline**: inspect the current baseline's content type / size / hash / learned time; text can be expanded and images previewed, and you can "Download Baseline" to verify.
- The protected URL list supports **sorting and filtering** by each column (URL, rule name, enabled, baseline status, etc.).

### 13.4 Field Reference

**Site-level configuration**

| Field | Description |
| --- | --- |
| Enable Web Page Anti-Tampering | Off / On. Only when on are protected URLs learned and compared. |
| On Detection | Serve correct copy (recommended) / Alert only (monitor). "Serve correct copy" returns the baseline correct copy to the visitor on mismatch and alerts + logs an attack; "Alert only" merely alerts and still serves the backend page — good for observing early after go-live. |
| Baseline Size Cap (KB) | Pages larger than this are neither learned nor protected; default 1024 (1MB). Key static pages are usually tens of KB. |

**Protected URL rules**

| Field | Description |
| --- | --- |
| Protected URL | Exact path match, e.g. `/index.html`, `/app.js`; wildcards `/*`, directories and query params are not supported. |
| Rule Name / Remarks | Optional name and note for easy identification. |
| Enabled | Disable / enable this rule. |
| Ignore URL Params | On (default): match by path and compare regardless of cache-busting params like `?v=timestamp` (recommended for static assets); Off: requests with a query are passed through without comparison (for pages whose content varies by params). |
| Baseline Status | Pending / Learned / Over Limit. |
| Size / Hits | Baseline body size / cumulative tamper hit count. |

> Recommended policy: On + On Detection "Serve correct copy" + 1MB cap; only add truly byte-stable static assets as protected URLs.

::: warning Does not scan server files
This feature protects against "the content of a protected page being changed"; it does not scan the server file system or detect newly added files (such as an uploaded webshell) — that is the domain of host-based file anti-tampering.
:::

## 14 File Upload Inspection

Configured on the "Upload Inspection" tab of the website edit page. Once enabled, SamWaf inspects `multipart/form-data` file uploads and blocks dangerous files. Four inspection dimensions can be toggled independently: **dangerous extension blacklist**, **webshell content signatures**, **declared-type vs real-content mismatch**, and **per-file size limit**.

Only file-upload requests are inspected (zero overhead otherwise); only file fields (those with a filename) are processed, while ordinary form fields are covered by SQL injection / XSS detection. After reading the upload content the request is passed intact to the backend, so legitimate files are unaffected.

::: tip Prerequisite
Upload inspection requires the site's **Defense to be on**. Under "Log-only mode" a hit is logged but not actually blocked. It is **off by default**, and blocks when enabled — existing sites are unaffected.
:::

<!-- Image: "Upload Inspection" tab on the website edit page -->

### 14.1 Steps

1. Edit the website and switch to the "Upload Inspection" tab.
2. Set "Enable Upload Inspection" to on (click "Recommended" to fill in: all four dimensions on + built-in default blacklist + 10MB cap + block over-limit).
3. Adjust the dimension toggles, extension blacklist, size limit, and inspect/exclude paths as needed.
4. Save the website.

> You can also toggle "Upload Inspection" directly in the overview table on the "Defense" tab, and click "Details" to jump to this tab. When enabling from the overview while all four dimensions are currently off, the recommended policy (all four on) is applied automatically, so you never end up with "the master switch on but nothing inspected".

### 14.2 Field Reference

| Field | Description |
| --- | --- |
| Enable Upload Inspection | Off / On. Uploads are inspected only when on. |
| Extension Blacklist | On / Off. Uploads whose extension hits the blacklist are blocked. **All** extension segments of the filename are checked (defeats double-extension `shell.php.jpg`) and null-byte bypass is handled. |
| Dangerous Extension Blacklist | Comma-separated, e.g. `php,jsp,asp,exe`; empty = built-in default blacklist (php/jsp/asp/exe/sh/bat and other executable/script suffixes). Shown only when "Extension Blacklist" is on. |
| Webshell Content Signatures | On / Off. Scans the file head for webshell signatures (PHP/JSP/ASP script markers combined with dangerous calls such as `eval`/`system`/`Runtime.exec`) and blocks on hit. A lone `eval` in minified JS won't false-positive. |
| Real Type Check | On / Off. Sniffs the real file type: blocks when a file claims to be an image but the content is actually a script / HTML (renamed extension + spoofed Content-Type). |
| Per-file Size Limit | On / Off. Blocks a single file exceeding the size limit. |
| Size Limit (KB) | Per-file size limit, also the inspectable buffer cap for the request body. Default 10240 (10MB). |
| Over-limit Action | Block (recommended) / Pass without inspection. What to do when the upload body exceeds the inspectable limit. Default "Block" prevents padding a malicious file over the limit to bypass content inspection; sites with legitimate large uploads can raise the limit or choose "Pass without inspection". |
| Inspect Paths Only | One path prefix per line; empty = inspect all uploads. When non-empty, only uploads matching these prefixes are inspected. |
| Excluded Paths | One path prefix per line; matches skip inspection. **Takes priority over "Inspect Paths Only"**. Good for trusted internal upload endpoints. |

> Recommended policy: all four dimensions on + built-in default blacklist + 10MB cap + block over-limit.

::: warning Inspection scope
Only `multipart/form-data` uploads are inspected; non-standard uploads such as base64 embedded in JSON are out of scope. Webshell content only scans the head of each file (first 64KB), which is sufficient for one-liner shells / signatures identifiable at the head.
:::

## 15 Path Route Rules

Configured on the "Path Routes" tab of the website edit page. It works like Nginx `location`: within a single website, it dispatches requests to different destinations by URL path — forward to another backend, serve local static files directly, or redirect. Requests that don't match any rule are still forwarded to the website's original backend.

<!-- Image: "Path Routes" tab on the website edit page -->

### 15.1 Steps

1. Edit the website and switch to the "Path Routes" tab.
2. Click "New", fill in "Match Path" and "Match Type", and choose a "Target Type".
3. Fill in the parameters for the chosen target type (Backend Proxy / Static Files / Redirect).
4. Save. Rules take effect immediately without restart.

::: tip Priority and match order
A request may match several rules at once. In that case the rule with the smallest "Priority" number wins (default 100); on a tie, exact match beats prefix match and a longer path wins. Give more specific rules a smaller priority number.
:::

### 15.2 Common Fields

| Field | Description |
| --- | --- |
| WebSite | The website this rule belongs to. |
| Rule Name | Name of the rule; must be unique within the same website. |
| Match Path | URL path starting with `/`. Prefix match e.g. `/api/`, exact match e.g. `/index.html`. |
| Match Type | Prefix Match / Exact Match / Regex Match. |
| Priority | Lower number = higher priority, default 100. |
| Target Type | Backend Proxy / Static Files / Redirect. Choosing one expands its parameters. |
| Remarks | Optional note. |

### 15.3 Target Type: Backend Proxy

Forwards matched requests to the specified backend.

| Field | Description |
| --- | --- |
| Backend Protocol | Protocol used to connect the backend: **Auto (follow client)** / HTTP / HTTPS / **gRPC (cleartext h2c)** / **gRPCS (TLS HTTP/2)**. Auto follows the client's protocol; for gRPC upstreams, choose `gRPC (cleartext h2c)` or `gRPCS (TLS HTTP/2)` to enable path-level streaming passthrough (see [18 gRPC Streaming Passthrough](#_18-grpc-streaming-passthrough)). |
| Backend Host | Backend domain, e.g. `backend.example.com`. |
| Backend Port | Backend port. |
| Backend IP (optional) | Empty = resolve the backend hostname; when set, connects to this IP directly, bypassing DNS resolution. |
| Response Timeout (s) | Timeout waiting for the backend **response headers**. `0` = inherit the website's "Access Timeout" setting; raise it for large downloads or slow-starting backends. |
| Record Access Requests | Off by default. When enabled, requests matching this rule are written to the **program log** (URL, target, status code, cost), helping you check whether a request reached the backend. |
| Strip Path Prefix | Yes / No. Whether to strip the matched path prefix before forwarding, e.g. after matching `/api/`, strip `/api/` before forwarding to the backend. |

Below the form, a "Forwarding Preview" shows two live example lines — "Client request" and "Forwarded to" — based on your input, so you can confirm the forwarding behavior.

::: tip Response Timeout only bounds the "wait for the first byte"
"Response Timeout" only limits how long to **wait for the backend to start responding** (first byte / response headers); it does NOT limit the response body download/transfer time. So as long as the backend starts responding promptly, a multi-GB download can take as long as it needs without being cut off by this timeout. Only backends that "stay silent for a long time before responding" (e.g. dynamically packaging a large file before returning) need a larger value or the website's unlimited wait.
:::

::: tip Path routing supports WebSocket (ws / wss) automatically
No extra switch is needed. The WebSocket handshake runs over HTTP(S) and follows the "Backend Protocol":
- **Backend Protocol = Auto**: a `wss://` client is proxied over wss, a `ws://` client over ws;
- **= HTTPS**: connects the backend via `wss://`; **= HTTP**: connects via `ws://`.

Long-lived connections are NOT bound by "Response Timeout" — that timeout only covers waiting for response headers; once the handshake (`101`) completes, the bidirectional traffic is never cut off by it. Browser ws/wss uses HTTP/1.1 upgrade by default, so no extra configuration is required.
:::

### 15.4 Target Type: Static Files

Serves matched requests directly from a local directory via SamWaf.

| Field | Description |
| --- | --- |
| Static Files Root | Local server directory used for serving static files. It must be under the built-in `data/static_site` directory or a directory declared in `security.static_site_allowed_dirs` in `conf/config.yml`; see [17.2](#_17-2-static-file-directory-restrictions). |
| SPA Fallback Mode | When enabled, falls back to `index.html` if no matching file exists (for Vue/React Router history mode). |
| Strip Path Prefix | Yes / No. Same as Backend Proxy — whether to strip the matched prefix before mapping to the static directory. |

### 15.5 Target Type: Redirect

Redirects matched requests to another URL.

| Field | Description |
| --- | --- |
| Redirect URL | Redirect target, e.g. `https://example.com/new-path`. |
| Redirect Code | 302 Found / 301 Moved Permanently, default 302. |

## 16 Access Authentication (per site)

[Access Authentication](./AccessConfig.md) is a global feature: once enabled, visiting any site proxied by the WAF requires signing in first. This tab creates exceptions for an **individual site**.

Notice on the tab: **Access Authentication: once enabled, visitors must sign in before reaching this site. Accounts are managed under [Access Auth - Access Accounts]; the master switch and the auth center live on the [Access Auth] config page.**

<!-- Image: Access Auth tab on the site edit page -->

### 16.1 Site policy

| Value | Description |
| --- | --- |
| Inherit global | Follow the master switch in system config (recommended) |
| Force on | Require sign-in even when the master switch is off (good for protecting a single admin site) |
| Force off | Always allow through even when the master switch is on (good for public sites) |

::: tip
Existing sites all default to **Inherit global**, so upgrading changes nothing.
:::

### 16.2 Bypass paths

Matched on **path segments**, one per line. For health checks, webhook callbacks and other callers that cannot sign in.

Entering `/api` lets that whole subtree through:

| Request path | Result |
| --- | --- |
| `/api` | Allowed |
| `/api/` | Allowed |
| `/api/user/list` | Allowed |
| `/apixxx` | Not allowed |

A trailing slash makes no difference — `/api` and `/api/` mean the same thing.

::: tip
What gets through is a subtree, not every path sharing the prefix — `/health` does **not** also let `/healthz` through, and `/admin` does not let `/adminconsole` through.
The ACME path `/.well-known/acme-challenge/` is always allowed and does not need to be listed.
:::

### 16.3 Bypass IP group

Sources matching this [IP Group](./IPGroup.md) are let through without signing in. Useful for internal networks; one edit to the group applies to every site referencing it.

### 16.4 Two-step verification

**Inherit global / Force / Exempt**. Force means this site always asks for a code (the account must have it bound). Per-account settings take precedence over this.

### 16.5 Unauthenticated response

**Auto** (recommended): browser navigation gets a redirect to the sign-in page, API/WebSocket get 401 JSON; **Always redirect**: force 302; **Always 401**: everything gets JSON, suitable for API-only sites.

::: tip
WebSocket always gets 401 regardless, since it does not follow redirects.
:::

### 16.6 Cross-origin access (CORS)

Only needed when the page and this site's API are on different origins. Leaving all four fields empty
**inherits the global configuration**; entering a single dash `-` under "Allowed origins" means this site
**allows no cross-origin access at all** (and does not inherit the global list).

See [Authentication Settings - Cross-origin access](./AccessConfig.md#_4-5-cross-origin-access-cors)
for the full explanation, the limitations, and a simpler alternative.

::: warning
An allow list on its own is not enough: the front end must send `withCredentials` for a cross-origin
request to carry the sign-in state.
:::

### 16.7 Risk when web caching is also enabled

If [web caching](./CacheRule.md) is enabled on the same site, a red warning appears at the bottom of the tab:

> Warning: web caching is also enabled on this site. Cache keys do not include user identity, so one user's private page may be cached and served to another signed-in user. Consider disabling web caching, or caching static assets only.

::: warning
Access Authentication keeps **unauthenticated** visitors out, but it does not prevent cache bleed **between signed-in users**. When protecting private content, disable web caching on that site or restrict cache rules to static assets.
:::

### 16.8 Field reference

| Field | Description |
| --- | --- |
| Site policy | Inherit global / Force on / Force off |
| Bypass paths | Site-specific bypass path prefixes, one per line |
| Bypass IP group | IP group let through on this site |
| Two-step verification | Inherit global / Force / Exempt |
| Unauthenticated response | Inherit global / Auto / Always redirect / Always 401 |
| Allowed origins | Cross-origin page origins allowed on this site, one per line; empty inherits the global list, `-` blocks cross-origin here |
| Allowed methods | Methods allowed when answering a preflight; empty inherits the global value |
| Allowed request headers | Request headers allowed when answering a preflight; empty inherits the global value |
| Preflight cache | Seconds a browser may cache a preflight result; empty or 0 inherits the global value, capped at 7200 |

## 17 Static Site and Static File Directories

### 17.1 Steps

1. Click **Edit** on the site row and switch to the **Static Site** tab.
2. Set **Enable Static Site** to **On**, enter the **Static File Path**, and optionally the **URL Prefix**.
3. In **Static File Security Settings** lower on the same tab, set sensitive paths, sensitive extensions, allowed extensions, sensitive patterns and security response headers as needed.
4. Click **Confirm** to save.

::: tip
These security settings apply both to the host-level static site and to path rules whose target type is "Static Files"; when you only use static files through path rules, the host-level static site does not need to be enabled.
:::

### 17.2 Static File Directory Restrictions

When you add a static site or change its static directory, the directory must:

- be under the built-in **`data/static_site`** directory (relative to the SamWaf program directory; you can create it yourself if it does not exist), or
- be declared in `security.static_site_allowed_dirs` in `conf/config.yml`.

```yaml
security:
    static_site_allowed_dirs: /srv/www/a.com,/srv/www/b.com
```

- Paths must be **absolute**, multiple directories are separated by English commas, and SamWaf must be **restarted** after the change. Relative paths are ignored.
- The list can **only be edited in `conf/config.yml`**. It is not maintained through the console and is not stored in the database. After upgrading, the key appears in the file automatically.
- Directories may be symlinks, but the resolved real path is checked.
- SamWaf's own **`conf/`** and **`data/`** directories cannot be used (except the built-in `data/static_site`), and directories must not point to key files.
- A directory that does not exist yet does not block saving: you can save the configuration first and add the files later.

Saved directories that are not changed keep working (for both sites and path rules): editing other site fields or saving other configuration does not reject an existing directory that is outside the allowed locations. The rules above are checked only when a directory is added or changed to a different path.

Excel bulk import is treated as adding new sites and validates the static directory of every row; rows that fail are reported individually in the import result.

### 17.3 Runtime Protection

When a static site serves files, SamWaf checks the real path of each file about to be returned. Requests for files under SamWaf's own configuration directory (`conf/`), data directory (`data/`, except the built-in `data/static_site`) or key files return **403** and record a security event (rule name "静态文件安全检查: 访问程序自身文件").

### 17.4 Field reference

| Field | Description |
| --- | --- |
| Enable Static Site | When on, SamWaf serves static files from the directory directly. |
| Static File Path | The directory on the server that holds the static files; must satisfy 17.2. |
| URL Prefix | URL prefix for static files, e.g. `/static` serves them at `/static/xxx`. |
| Sensitive Paths | Paths that need special protection, separated by English commas. |
| Sensitive Extensions | File extensions that need special protection, separated by English commas. |
| Allowed Extensions | Whitelist of file extensions that may be served, separated by English commas. |
| Sensitive Patterns | Regular expressions for sensitive filenames, separated by English commas. |
| Security Response Headers | Custom security response headers. Empty uses system defaults; an empty value falls back to its default; extra headers beyond the default set can also be added. |

When the target type of a path rule is "Static Files", its **Static Files Root** is subject to the same directory restrictions (17.2) and runtime protection (17.3); see [15.4 Target Type: Static Files](#_15-4-target-type-static-files).

### 17.5 Static Directory Review

At startup, SamWaf reviews enabled static sites and static path routes:

- whether each directory still satisfies 17.2;
- whether sensitive paths, sensitive extensions or sensitive patterns have fewer entries than the built-in defaults, or allowed extensions have more entries than the built-in defaults.

Findings are recorded in [Security Audit](./AccessAudit.md) as "Static directory review" events, with the account shown as a system task. The review **only records findings — it does not change configuration or affect service**, and the same object, directory and finding are not recorded again. After adjusting the configuration as suggested, check the results in Security Audit.

## 18 gRPC Streaming Passthrough

### 18.1 Overview

Designed for applications that rely on **HTTP/2 bidirectional streaming**, such as NetBird, Headscale, and gRPC microservices. When enabled, SamWaf bypasses request-body pre-reading and response buffering for matching gRPC streams, forwards upstream over HTTP/2 (cleartext `h2c` or TLS HTTP/2) with immediate flushing, and lifts the short response-header timeout so long-lived streams are not cut off while waiting for server pushes.

<!-- Image: "gRPC Streaming" settings under SSL & Outbound Protocol in the site editor -->

::: tip Prerequisites
- Client ingress must be an **HTTPS site** with **Outbound HTTP/2** set to **Enabled (default)** (Phase 1 supports HTTPS/HTTP2 ingress to cleartext `h2c` or TLS HTTP/2 upstreams; cleartext HTTP client ingress for h2c is not included).
- If Outbound HTTP/2 is disabled on the site, enabling gRPC displays a conflict warning with a one-click **Enable HTTP/2** button.
:::

### 18.2 Configuration Steps

**Option 1: Pure gRPC Site (Site-wide Toggle)**

1. Edit the HTTPS website, locate **gRPC Streaming** under **Basic Info → SSL & Outbound Protocol**, and switch it to **Enabled**.
2. Choose **Upstream Protocol** according to your origin:
   - Cleartext internal HTTP/2 origin (e.g. `http://127.0.0.1:50051`): select **Auto** or **Cleartext HTTP/2 (h2c)**.
   - TLS HTTP/2 origin (`https://`): select **Auto** or **TLS HTTP/2 (grpcs)** (enable "Skip Backend Cert Verification" if using self-signed certs).
3. Save to hot-reload immediately.

**Option 2: Hybrid Site (Web/API + gRPC on the Same Domain, Recommended)**

For example, `netbird.xxxx.com:9443` serving both a web dashboard/REST API and gRPC bidirectional streams:

1. Point the site's default backend to the web dashboard (standard HTTP) and **leave the site-wide gRPC toggle off**.
2. Open the **Path Routing** tab and add backend proxy rules for gRPC prefixes (such as `/signalexchange.SignalExchange/` and `/management.ManagementService/`), selecting **gRPC (cleartext h2c)** or **gRPCS (TLS HTTP/2)** as the **Backend Protocol**.
3. Keep normal API paths (such as `/api/`) on **HTTP/HTTPS** so they remain under full WAF inspection, strictly isolated from gRPC streams.

### 18.3 Field Reference

| Field | Location | Description |
| --- | --- | --- |
| gRPC Streaming | Site Editor → Basic Info | **Disabled (default)** / **Enabled**. Stored in `transport_json`; older configs and OpenAPI callers omitting these fields stay disabled. |
| Upstream Protocol | Site Editor → Basic Info (shown when enabled) | **Auto (follow upstream scheme)** / **Cleartext HTTP/2 (h2c)** / **TLS HTTP/2 (grpcs)**, matching Nginx `grpc://` and `grpcs://`. |
| Backend Protocol (Path Rule) | Site Editor → Path Routing | Adds **gRPC (cleartext h2c)** and **gRPCS (TLS HTTP/2)** options for path-scoped gRPC streaming passthrough. |

### 18.4 WAF Protection Scope & Health Checks

Streaming passthrough activates **only** when all three conditions hold: gRPC is enabled on the site or matched path rule, the request uses **HTTP/2**, and `Content-Type` is `application/grpc` (or `application/grpc+*`). HTTP/1.1 requests that forge `Content-Type: application/grpc` fall back to standard full WAF body inspection.

| Category | Features |
| --- | --- |
| **Active (Protected)** | IP allow/deny lists, geo-blocking, CC rate limiting, path routing, URL & header inspection, and access logging (request body recorded as `[gRPC 流式透传，未读取请求体]`). |
| **Not Applied (Skipped)** | Request/response body inspection (body SQLi / XSS / OWASP CRS / sensitive words / upload checks), response buffering, response compression, tamper protection, and response caching; short response-header timeout is also waived. |

::: tip Automatic Health Check Compatibility
When health checks (including pre-save manual tests) run on a site with **gRPC Streaming** enabled, SamWaf automatically switches to a **TCP connect probe** (`h2c` mode) or a **TLS + ALPN `h2` handshake probe** (`tls_h2` mode), preventing pure HTTP/2 gRPC origins from being falsely marked offline for rejecting HTTP/1.1 `GET /`.
:::

## Update History

| Applicable version | Changes |
| --- | --- |
| >v1.3.25 (unreleased) | Added **gRPC Streaming Passthrough**: site-level toggle with upstream protocol selection (Auto / Cleartext h2c / TLS HTTP/2), path-rule backend protocols `gRPC (cleartext h2c)` and `gRPCS (TLS HTTP/2)`, explicit WAF protection scope, and automatic TCP / TLS(h2) health-check probing for gRPC origins. |
| >v1.3.25 (unreleased) | Added **Upstream SNI** configuration (Auto, Passthrough Visitor Host, Use Site Domain, and Custom Domain modes across standard proxying, load balancing, HTTPS path routes, and website diagnostics), plus quick-jump links for Upstream SNI and Skip Cert Verify on the HTTPS backend section header. |
| v1.3.25 | Added "Static Site and Static File Directories": static sites and path rules (static files) must use a directory under the built-in `data/static_site` or one declared in `security.static_site_allowed_dirs` in `conf/config.yml`; saved directories that are not changed keep working. SamWaf's own configuration, data and key files are not served through static sites; startup reviews existing static directories and lists and records findings in Security Audit. |
| v1.3.25 | Write operations for sites, path routes, load balancing, site groups and site import require the Security Administrator or Super Administrator role; the Audit Administrator is read-only. See the role permissions in [Account Management](./Account.md). |
| v1.3.25-beta.8 | Documented the origin Host option's default, wildcard-domain examples, and custom request header configuration for `X-Forwarded-Host: ${host}`. |
| v1.3.25-beta.8 | Added health tests before saving, per-backend diagnostics, outdated-result notices and cancellation on closing; manual tests leave saved configuration and runtime health unchanged, and never probe local SamWaf listening ports as origins. |
| v1.3.25-beta.8 | Saving a change to health check settings (the toggle or any probe parameter) now clears that host's health status and restarts counting immediately: disabling the check shows "Check off" in the list without leftover data, and re-enabling starts from "No data yet". The dashboard's abnormal-host count also excludes hosts with the check disabled. |
