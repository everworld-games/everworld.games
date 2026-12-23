# everworld.games：腾讯云 DNSPod 接入

网站继续由 GitHub Pages 托管。目标地址为 `https://everworld.games/`，
英文入口 `/en/`，中文入口 `/zh/`，根路径默认进入英文。
`www.everworld.games` 配置正确后由 GitHub Pages 跳转到主域名。

## 腾讯云解析记录

打开 [腾讯云 DNSPod 控制台](https://console.cloud.tencent.com/cns)，选择
`everworld.games` → 记录管理 → 添加记录。使用逐条添加，不使用只接受
一个网站 IP 的快速解析表单。

| 主机记录 | 记录类型 | 线路类型 | 记录值 | TTL |
| --- | --- | --- | --- | --- |
| `@` | A | 默认 | `185.199.108.153` | 600 |
| `@` | A | 默认 | `185.199.109.153` | 600 |
| `@` | A | 默认 | `185.199.110.153` | 600 |
| `@` | A | 默认 | `185.199.111.153` | 600 |
| `www` | CNAME | 默认 | `jn-sidao.github.io` | 600 |

CNAME 记录值只有主机名，不包含 `https://`、`/EverWorld/` 或语言路径。
检查域名当前权威 DNS 确实指向 DNSPod；在腾讯云购买域名并不保证解析仍由
DNSPod 托管。如果已有旧网站的 `@` 或 `www` 地址记录，核对后替换冲突项，
保留 MX/TXT 等与邮箱或验证有关的记录。

可先在 GitHub 账号 Settings → Pages → Add a domain 中验证
`everworld.games`：将 GitHub 给出的 TXT 名称和值加入 DNSPod，验证完成后保留。
验证域名所有权与下方仓库绑定是两个独立步骤。

## 协调切换

1. 在分支完成根路径适配并运行下方检查，保留旧站正常运行。
2. 域名管理员准备好上述 DNS 记录后，在仓库
   [Settings → Pages](https://github.com/jn-sidao/EverWorld/settings/pages)
   把 Custom domain 设置为 `everworld.games`，同时提交 DNS 记录。
3. 紧接着将已验证的根路径改动合入 `main`，由现有 Actions 部署。
   绑定域名和发布根路径构建必须在同一次切换中完成，避免继续给自定义域名
   提供依赖 `/EverWorld/` 前缀的旧构建。
4. 等待 DNS 检查与 GitHub 托管证书就绪，启用 Enforce HTTPS。
   DNS 传播和证书签发可能需要等待，GitHub 文档提示 HTTPS 选项可能需要最多
   24 小时才可用。
5. 检查 `/`、`/en/`、`/zh/`、两个 `/guide/` 页面、媒体、字幕、分享链接，
   以及 `www` 跳转。README 链接随此次代码切换更新。

本站使用自定义 GitHub Actions 工作流部署。GitHub Pages 的域名配置保存在
仓库 Pages 设置中，**不需要 CNAME 文件**；在该发布模式下，GitHub 会忽略
仓库中的 CNAME 文件。

## 已准备的代码适配

- Astro `site` 为 `https://everworld.games`，`base` 为 `/`。
- 视频、字幕、图像与导航继续使用统一的 `asset()` 路径函数。
- 根入口跳转、canonical、语言 alternate 与 Open Graph 链接使用新域名。
- README、站点地址清单、构建检查与 Playwright 使用新路径。
- 不需要修改或重新生成媒体，不需要购买腾讯云服务器或 CDN。

```bash
cd website
npm ci
npm run content:sync
npm run verify
npm test
```

若在正式切换前预览此分支，打开本地服务器的 `/zh/` 或 `/en/`。
分支预览通过不代表 DNS 和 HTTPS 已经生效；正式发布后仍需验证线上地址。

参考：[腾讯云添加解析](https://cloud.tencent.com/document/product/302/3446) ·
[GitHub Pages 自定义域名](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
