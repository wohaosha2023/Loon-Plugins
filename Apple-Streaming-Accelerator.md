# Apple Streaming Accelerator v1.0.0

Apple 视频 CDN 独立 Loon 插件。要求 Loon **3.5.4 或更新版本**（新版多 DNS Host Map；诊断 API 最低 Build 988）。

## 安装
在 Loon 的配置 → 插件中添加：

`https://raw.githubusercontent.com/wohaosha2023/Loon-Plugins/main/Plugins/Apple-Streaming-Accelerator.plugin`

启用插件；如果希望使用诊断脚本，请在插件权限中允许网络访问。无需额外开启 MITM。TVKit / DualSubs 可独立启用。

## 功能及边界
- 对下列精确视频 CDN 域名并发查询 1.1.1.1、8.8.8.8、223.5.5.5、系统 DNS。Loon 使用最先返回的有效 DNS 结果。
  - `vod-ap1-aoc.tv.apple.com`
  - `vod-ap-aoc.tv.apple.com`
  - `vod-ap1-svod.tv.apple.com`
  - `vod-ap1-amt.tv.apple.com`
- 不覆盖全局 DNS、不修改 Wi-Fi DNS、不强制改变业务路由、不固定 CDN IP。
- 提供手动诊断，默认每 6 小时以及网络变化时自动诊断；可在插件参数关闭自动诊断。
- 列出 A / AAAA / CNAME、TTL、查询耗时、缓存状态与错误。候选 IP 去重；缓存结果不参加最快非缓存 DNS 统计。
- 诊断只输出 Loon 脚本日志；无 GitHub 上报、无额外持久化、无账户数据读取。
- **DNS 响应耗时不等于 CDN 播放性能。** 插件尚不具有逐 IP 下载测速、动态写入 Host Map、自动应用最快 CDN 的功能。若业务使用远端代理解析，Host Map 效果可能受路由和其他配置影响。
- 当前以公开观察到的 Apple 点播域名为初始范围，Fitness+、MLS、F1 的覆盖要通过实际播放日志确认；不宣称已覆盖全部直播/回放 CDN。

## 测试
安装后打开 Loon 的 DNS 诊断脚本并执行一次，再播放相同视频，对比启用/关闭时的实际加载时间、分辨率、缓冲次数及请求记录。避免同时启用针对相同域名的另一个 DNS 映射插件。若出现播放异常，关闭此插件即可取消其映射。

## 参考
- https://nsloon.app/docs/DNS/hostmap/
- https://nsloon.app/docs/Script/script_api/
- https://nsloon.app/docs/Script/script_v2/
- https://www.v2ex.com/t/1164561

本插件与 Apple、NSRingo、DualSubs 无官方关联；尚未在 Loon 真机实际运行验证。
