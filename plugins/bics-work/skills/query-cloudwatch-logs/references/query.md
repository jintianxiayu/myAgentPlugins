# 查询与取回结果

## 确定时间窗

按给定的起止时间查，或围绕操作时刻选择窗口。以用户指定或上下文已确认的时区解释“昨天”等日期，缺省用北京时间（UTC+8）并注明。没有时间线索时从最近 15 分钟查起，按 OO 订单 ObjectId 定位时先用 [OO 时间规则](systems/oo/overview.md)。跨环境对比用同一绝对时间范围，报告时统一时区。

## 设置筛选条件

- 只需按已有条件找日志，或要还原流程且已有明确的关联 ID（如 `requestId`、`traceId`）时，**直接查**。
- 要还原流程但缺少关联 ID 时，**先定位**。按业务对象 ID、接口或报错线索取少量日志找关联 ID。同一业务流程可以包含多个请求。用户指定某次操作且无法区分候选时，列出候选请用户确认。

追踪时，在已定窗口内按关联 ID 取全各级别日志，按时间升序排列。用已核实的关联 ID（如消息或任务 ID）追踪下游和异步步骤。

筛选时优先精确匹配已核实的结构化字段，ID 用完整值。搜 `@message` 时用转义后的字面量。明细保留 `@timestamp`、`@log`、`@logStream`、`@message` 及所需业务字段。

跨服务追踪时，按各服务的来源条件和关联 ID 检索用户范围内的日志组。不同服务的字段名或日志格式不同时分别查询。统计异常时先核实级别字段、错误码或消息模式，说明统计单位是事件数、请求数还是业务对象数。

### 按需控制扫描量

- 同一日志组和时间窗内的多个已核实 ID 可合并筛选。结构化字段用 `in`，文本匹配逐个转义完整 ID 后再合并。用 `parse` 或字段匹配替换 `@message` 搜索且需要等价覆盖时，在同一范围核对命中差异，补查未覆盖的日志格式。
- 只需确认存在或取任意样本时，可用 Logs Insights QL 的 `limit any N`，达到样本数后提前结束扫描。需要完整链路、准确计数或按时间选取记录时，查询应覆盖整个指定范围。
- 查询时间跨度较大或涉及大量日志组，且扫描量难以判断时，可在查询语句末尾用 `estimate` 预估，再按需调整日志组或时间窗。短时间窗通常直接查，实际扫描量见 `statistics.bytesScanned`。 [AWS 查询参考](https://github.com/aws/agent-toolkit-for-aws/blob/main/plugins/aws-core/skills/aws-observability/references/cloudwatch/log-insights.md#before-you-run-a-query)

## 提交查询并取回结果

按 [账号与身份](accounts.md) 调用 CloudWatch Logs。按 profile、账号、日志 Region、时间窗和筛选条件分批。查询条件不同的共享组要独立查询或在每个筛选分支限定 `@log`，避免串入其他来源。

1. 在日志 Region 调用 `StartQuery`，传入 `startTime`、`endTime`（Unix 秒）和 `queryString`，记录返回的 `queryId`。单组用 `logGroupName`。同批多组用 `logGroupNames`，每批最多 50 组。根据 `@log` 识别来源。
2. 在同一 Region 用 `GetQueryResults` 查询该 `queryId`。状态为 `Scheduled` 或 `Running` 时，间隔轮询同一 ID。只用 `Complete` 的返回下结论。查询失败、权限错误或超时时，说明具体状态。目标范围已查完且没有匹配时才报告零命中。
3. `Complete` 后读取 `results` 的 `field` / `value` 对，并保留 `statistics`。对 Logs Insights QL，按 [GetQueryResults](https://docs.aws.amazon.com/AmazonCloudWatchLogs/latest/APIReference/API_GetQueryResults.html) 返回的 `nextToken` 和同一 `queryId` 继续取页。
4. 取完可用分页后，如果还需补齐截断的明细，在原范围按日志组或时间分段查，按时间合并，按 `@ptr` 等记录标识去除跨段重复。必要时用相同条件的 `stats count(*)` 核对。若合并结果被采样或截断，要逐组报告零命中时，单独补查未出现在结果中的日志组。

部分 AWS MCP 版本会在脚本执行前拒绝读取 `GetQueryResults.nextToken`。小型聚合可直接返回结果和统计信息，无需在脚本中引用该字段。需要完整明细时，优先用支持分页的本地 boto3 在同一身份和 Region 接续已有 `queryId`，或分段查询并核对总数。工具未暴露 token 不能证明结果已取全。

多批次结果按事件时间升序合并，并标注来源。去重时保留账号、Region、日志组边界，按业务 ID 做关联时不要丢弃不同服务各自的记录。合并统计先检查各批次口径与覆盖范围，避免累加重叠时间、重复日志组或直接相加各组去重计数。

### 查询示例

已确定来源范围后，可用下列 Logs Insights QL 统计各组事件数。只查询特定服务时先加已核实的来源过滤条件。

```text
stats count(*) as events by @log
```

还原请求时，以下示例假定 `traceId` 已确认是结构化字段。替换为已转义的完整值，补上必要的来源条件。

```text
fields @timestamp, @log, @logStream, @message, @ptr
| filter traceId = "TRACE_ID"
| sort @timestamp asc
```

### 补查日志组创建时间之前的事件

Insights 会跳过时间戳早于日志组创建时间的事件。若查询报创建时间边界错误，或已知窗口全部或部分早于该边界，必要时用 `DescribeLogGroups` 核实目标组的 `creationTime`。用 `FilterLogEvents` 补查原窗口中早于 `creationTime` 的区间。 [Insights 时间限制](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html)

`FilterLogEvents` 的起止时间用 Unix 毫秒。保留已核实的日志流和环境范围，用等价的 `filterPattern`，或在授权范围内取候选事件后按原条件筛选。若筛选所需的转换后字段无法从原始事件核实，说明覆盖缺口。按 `nextToken` 取到末页，即使中途有空页也继续。保留事件时间、日志流和消息，按 `eventId` 去重后与其他明细按时间合并。 [FilterLogEvents API](https://docs.aws.amazon.com/AmazonCloudWatchLogs/latest/APIReference/API_FilterLogEvents.html)

目标不支持 Insights 或只具备 `FilterLogEvents` 读取权限时，也可按以上方式逐组查询。在本地重建筛选或统计前先确认条件等价且分页完整。无法覆盖的部分单独列出。
