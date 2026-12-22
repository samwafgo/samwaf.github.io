import { sidebar } from "vuepress-theme-hope";

export const enSidebar = sidebar({
    "/en/guide/": [
        "/en/guide/README.md",
        {
            text: "Website Protection",
            collapsible: true,
            children: [
                "/en/guide/Host.md",
                "/en/guide/Rule.md",
                "/en/guide/SpecialRule.md",
                "/en/guide/IPWhite.md",
                "/en/guide/IPBlack.md",
                "/en/guide/IPGroup.md",
                "/en/guide/UrlWhite.md",
                "/en/guide/UrlBlack.md",
                "/en/guide/Ldp.md",
                "/en/guide/CC.md",
                "/en/guide/HumanVerify.md",
                "/en/guide/Sensitive.md",
                "/en/guide/FirewallIPBlock.md",
                "/en/guide/ThreatIP.md",
                "/en/guide/CDNIP.md",
                "/en/guide/BotPack.md",
                "/en/guide/IPLookup.md",
                "/en/guide/IPBan.md",
                "/en/guide/CacheRule.md",
                "/en/guide/HttpAuthBase.md",
                "/en/guide/SSL.md",
                "/en/guide/BlockingPage.md",
                "/en/guide/BatchTask.md",
                "/en/guide/WebsiteDiagnostic.md",
            ],
        },
        {
            text: "Data Analysis",
            collapsible: true,
            children: [
                "/en/guide/LiveIncident.md",
                "/en/guide/Analysis.md",
                "/en/guide/SourcePathAnalysis.md",
                "/en/guide/Spider.md",
            ],
        },
        {
            text: "Protection Logs",
            collapsible: true,
            children: [
                "/en/guide/VisitLog.md",
                "/en/guide/LogExport.md",
                "/en/guide/AttackLog.md",
                "/en/guide/LogFileWrite.md",
            ],
        },
        {
            text: "Tunnel Protection",
            collapsible: true,
            children: [
                "/en/guide/Tunnel.md",
            ],
        },
        {
            text: "App Management",
            collapsible: true,
            children: [
                "/en/guide/Application.md",
            ],
        },
        {
            text: "Access Authentication",
            collapsible: true,
            children: [
                "/guide/AccessConfig.md",
                "/guide/AccessAccount.md",
                "/guide/AccessSession.md",
            ],
        },
        {
            text: "Account",
            collapsible: true,
            children: [
                "/en/guide/Account.md",
                "/en/guide/AccountLog.md",
                "/en/guide/LoginHistory.md",
                "/en/guide/Otp.md",
            ],
        },
        {
            text: "System Settings",
            collapsible: true,
            children: [
                "/en/guide/VpConfig.md",
                "/en/guide/HostGuard.md",
                "/en/guide/FileManage.md",
                "/en/guide/IPLocation.md",
                "/en/guide/SysLog.md",
                "/en/guide/AccessAudit.md",
                "/en/guide/SystemConfig.md",
                "/en/guide/ConfigBackup.md",
                "/en/guide/PrivateInfo.md",
                "/en/guide/SecurityReport.md",
                "/en/guide/DataRetention.md",
                "/en/guide/Owasp.md",
                "/en/guide/AIDetection.md",
                "/en/guide/AiAssistant.md",
                "/en/guide/RuntimeInfo.md",
                "/en/guide/RunDiagnostic.md",
                "/en/guide/UpgradeNotice.md",
                "/en/guide/OneKeyMod.md",
                "/en/guide/Task.md",
                "/en/guide/SqlQuery.md",
            ],
        },
        {
            text: "Notification",
            collapsible: true,
            children: [
                "/en/guide/NotifyChannel.md",
                "/en/guide/NotifySubscription.md",
                "/en/guide/NotifyLog.md",
            ],
        },
        {
            text: "Open Platform",
            collapsible: true,
            children: [
                "/en/guide/OpenPlatform.md",
            ],
        },
    ],
    "/en/quickstart/": [
        {
            text: "QuickStart",
            link: "/en/quickstart/readme.md",
        },
        {
            text: "Supported Systems",
            link: "/en/quickstart/supported-systems.md",
        },
        {
            text: "XPPanel Deploy",
            link: "/en/quickstart/xppanel-install.md",
        },
        {
            text: "UpdateLog",
            link: "/en/quickstart/Update.md",
        },
    ],
    "/en/faq/": [
        {
            text: "Faq",
            link: "/en/faq/readme.md",
        },
    ],
    "/en/dev/": [
        {
            text: "Dev Manual",
            link: "/en/dev/readme.md",
        },
        {
            text: "OpenAPI Cookbook",
            link: "/en/dev/openapi-cookbook.md",
        },
        {
            text: "Command-Line Management",
            link: "/en/dev/CLI.md",
        },
    ],
    "/en/api/": [
        {
            text: "API Interface",
            link: "/en/api/",
        },
    ],
});
