# 支持的系统

## 发布平台与 CPU 架构

| 平台 | CPU 架构 |
| --- | --- |
| Windows（标准版） | x86_64（amd64） |
| Windows（旧系统兼容版，面向 Windows 7、Windows 8 和 Windows Server 2008 R2） | x86_64（amd64） |
| Linux | x86_64（amd64）、arm64（aarch64） |
| macOS | x86_64（Intel 芯片）、arm64（Apple 芯片） |
| Docker（Linux 容器） | `linux/amd64`、`linux/arm64` |

安装包、镜像和启动命令见[快速上手](./readme.md)。

## 具体操作系统与 CPU 架构

| 操作系统 | CPU 架构 |
| --- | --- |
| Windows Server 2019 | x86_64 |
| Windows Server 2022 | x86_64 |
| Ubuntu 24.04 LTS | arm64 |
| Ubuntu 24.04.5 LTS | x86_64 |
| Debian 13.5 | x86_64 |
| CentOS Stream 9 | x86_64 |
| Alpine Linux 3.24.4 | x86_64 |
| openEuler 24.03 LTS-SP3（仅容器） | x86_64 |

未列出的版本不代表不支持；部署前请在自己的环境中试跑。欢迎通过 [GitHub](https://github.com/samwafgo/SamWaf/issues) 或 [Gitee](https://gitee.com/samwaf/SamWaf/issues) 补充你实际用过的**操作系统完整版本、CPU 架构、SamWaf 版本、部署方式和运行结果**。
