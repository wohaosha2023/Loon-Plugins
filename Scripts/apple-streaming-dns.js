// Apple Streaming Accelerator v1.1.0
// Diagnostic-only: no network uploads, no Host Map mutations.
// Requires Loon Build >= 988; plugin Host Map requires Loon 3.5.4+.
(function () {
  "use strict";
  var domains = ["vod-ap1-aoc.tv.apple.com","vod-ap-aoc.tv.apple.com","vod-ap1-svod.tv.apple.com","vod-ap1-amt.tv.apple.com","hls.itunes.apple.com","hls-svod.itunes.apple.com"];
  var servers = ["1.1.1.1","8.8.8.8","223.5.5.5","system"];
  var trigger = typeof $argument === "string" ? $argument : "manual";
  var done = false;

  function finish(title, lines) {
    if (done) return;
    done = true;
    var content = lines.join("\n");
    console.log(title + "\n" + content);
    if (trigger === "manual") $done({title: title, content: content});
    else $done();
  }

  function query(domain, server) {
    return new Promise(function (resolve) {
      var start = Date.now();
      var settled = false;
      function finishQuery(error, result) {
        if (settled) return;
        settled = true;
        var ms = Math.max(0, Date.now() - start);
        if (error || !result || !Array.isArray(result.answers)) {
          resolve({dns:server, ms:ms, error:error && (error.code || error.message) || "NO_ANSWER", answers:[]});
          return;
        }
        var answers = result.answers.filter(function (a) {
          return a && ["A","AAAA","CNAME"].indexOf(a.type) >= 0 && typeof a.value === "string";
        }).map(function (a) {
          return {type:a.type, value:a.value, ttl:typeof a.ttl === "number" ? a.ttl : null};
        });
        var hasIP = answers.some(function (a) { return a.type === "A" || a.type === "AAAA"; });
        resolve({dns:server, ms:ms, cache:result.fromCache === true, error:hasIP ? null : "NO_IP", answers:answers});
      }
      try {
        $dns.query({domain:domain, protocol:"udp", server:server, timeout:3000}, finishQuery);
      } catch (error) {
        finishQuery(error, null);
      }
    });
  }

  function linesFor(domain, rows) {
    var lines = [domain];
    var valid = rows.filter(function (r) { return !r.error; });
    var fresh = valid.filter(function (r) { return !r.cache; }).sort(function (a,b) { return a.ms-b.ms; });
    rows.forEach(function (r) {
      var detail = r.answers.map(function (a) {
        return a.type + " " + a.value + (a.ttl === null ? "" : " (TTL " + a.ttl + "s)");
      }).join("; ");
      lines.push("  " + r.dns + ": " + r.ms + "ms" +
        (r.cache ? " [缓存]" : "") + (r.error ? " [" + r.error + "]" : "") +
        (detail ? " | " + detail : ""));
    });
    var ips = [];
    valid.forEach(function (r) {
      r.answers.forEach(function (a) {
        if ((a.type === "A" || a.type === "AAAA") && ips.indexOf(a.value) === -1) ips.push(a.value);
      });
    });
    lines.push("  非缓存查询中响应最快: " + (fresh.length ? fresh[0].dns + " (" + fresh[0].ms + "ms)" : "暂无") +
      "；候选IP数量: " + ips.length);
    lines.push("  候选IP(未验证吞吐量): " + (ips.join(", ") || "无"));
    return lines;
  }

  async function run() {
    if (typeof $dns === "undefined" || typeof $dns.query !== "function") {
      finish("Apple CDN DNS 诊断不可用", ["当前 Loon 不支持 $dns.query；请使用 3.5.4 或更新版本。"]);
      return;
    }
    var lines = ["触发: " + trigger, "时间: " + new Date().toISOString(),
      "仅测 DNS 解析耗时，不测 CDN 下载速度；不会自动修改 Host 映射。"];
    for (var i=0; i<domains.length; i++) {
      var domain = domains[i];
      // Limit concurrency to four DNS requests per domain.
      var rows = await Promise.all(servers.map(function (server) { return query(domain, server); }));
      lines = lines.concat([""], linesFor(domain, rows));
    }
    finish("Apple CDN DNS 诊断", lines);
  }

  run().catch(function (error) {
    finish("Apple CDN DNS 诊断失败", [String(error && (error.message || error.code) || error)]);
  });
})();
