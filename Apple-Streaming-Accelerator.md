# Apple Streaming Accelerator v1.1.0

Apple TV / Fitness+ 媒体 CDN 的独立 Loon DNS 优化与可选强制直连套件。建议使用 Loon **3.5.4 或更新版本**（多 DNS Host Map、DOMAIN-WILDCARD；诊断 API 最低 Build 988）。

## 安装与直连开关

1. 主插件（DNS 优化；已安装 v1.0.0 的用户更新原插件即可）
   `https://raw.githubusercontent.com/wohaosha2023/Loon-Plugins/main/Plugins/Apple-Streaming-Accelerator.plugin`
2. 可选子插件（直连开关；首次需要单独添加）
   `https://raw.githubusercontent.com/wohaosha2023/Loon-Plugins/main/Plugins/Apple-Streaming-Direct.plugin`

| 主插件 | 直连子插件 | 效果 |
| --- | --- | --- |
| 开 | 关 | CDN 多 DNS 并发解析；原有流量策略不变 |
| 开 | 开 | CDN 多 DNS 并发解析；匹配的媒体域名使用 DIRECT |
| 关 | 开 | 仅直连规则，无本套件 DNS 优化 |
| 关 | 关 | 不应用本套件的 DNS 映射与路由规则 |

Loon 公开插件参数语法没有提供用于 `[Rule]` 的布尔启停绑定；因此使用原生插件启停作为真正的独立开关，不通过 HTTP 脚本或 MITM 模拟网络层分流。两个插件均可独立关闭，无需改全局 DNS、Wi-Fi DNS 或其他插件。直连子插件只包含 `[Rule]`；主插件只提供 DNS 映射和诊断。

使用 Loon 自动分流模式。Loon 本地规则优先于插件规则，其他匹配规则、全局代理模式或外部 VPN 也可能影响最终出站；若未走 DIRECT，请检查请求详情中的命中规则和最终节点。直连不可达时关闭直连子插件即可回到原有分流，不自动切换代理。

## 覆盖范围

| 类型 | DNS 映射和可选直连匹配 |
| --- | --- |
| Apple TV 点播 | `vod-*.tv.apple.com` |
| Fitness+ 媒体 HLS | `hls.itunes.apple.com` |
| Fitness+ 媒体 HLS | `hls-svod.itunes.apple.com` |

Fitness+ 域名来自 DualSubs Universal 的 Apple Fitness 播放列表与字幕匹配模板。这些域名也可能被其他 Apple 媒体服务共用；不等同于 Fitness+ 独占。没有覆盖所有 Apple 域名，也没有强制登录、账号验证、支付或 `amp-api.fitness.apple.com` 等业务 API 直连。MLS / F1 的实际直播与回放可能使用额外 CDN，仍需结合请求日志确认。

## DNS 诊断
- 对范围内域名并发查询 1.1.1.1、8.8.8.8、223.5.5.5、系统 DNS，Loon 自动使用最先返回的有效 DNS 结果。
- 手动诊断并默认每 6 小时、网络变化时自动诊断；可在主插件参数关闭自动诊断。
- 自动诊断覆盖四个具体 TV 视频域名和上述两个 Fitness+ HLS 域名（共六个），不会尝试解析 DNS 通配符本身。
- 输出 A / AAAA / CNAME、TTL、DNS 查询耗时、缓存及失败状态、去重候选 IP；缓存结果不参加最快非缓存 DNS 统计。
- 只输出 Loon 本地脚本日志，不上传、不读取账号数据。诊断脚本需要网络访问权限；无需额外开启 MITM。
- DNS 响应耗时不等于 CDN 实际下载速度；没有逐 IP 吞吐量优选或动态 Host Map 写回，也不会固定 CDN IP。

## 验证
在自动分流模式下打开 Fitness+ 或 Apple TV 并播放相同内容；先单独开启主插件，再开启/关闭直连子插件。查看 Loon 请求记录，搜索 `hls.itunes.apple.com`、`hls-svod.itunes.apple.com` 或 `vod-`，检查高下载量请求的最终出站及远端 IP。另在 DNS 记录和诊断日志中查看 DNS 测试结果。保持其他插件、网络、内容不变，对比缓冲、首帧和清晰度。

## 参考
- https://nsloon.app/docs/Plugin/
- https://nsloon.app/docs/DNS/hostmap/
- https://nsloon.app/docs/Rule/domain_rule/
- https://nsloon.app/docs/Rule/
- https://nsloon.app/docs/Script/script_api/
- https://github.com/DualSubs/Universal/blob/main/template/loon.handlebars
- https://www.v2ex.com/t/1164561

与 Apple、NSRingo 或 DualSubs 无官方关联。没有修改 TVKit / DualSubs 的字幕功能；尚未在 Loon 真机播放测试。
