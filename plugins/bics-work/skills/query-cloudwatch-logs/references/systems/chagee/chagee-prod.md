# CHAGEE Prod 集群 `chagee-prod` 的 CloudWatch 日志组

使用[账号配置](../../accounts.md)中的 `chagee-prod`，ECS 集群和日志组均在 `us-east-1`。以下映射于 2026-12-22 按 ECS 任务定义和 CloudWatch 日志组核对。

| serviceName | 别名 | logGroup |
|---|---|---|
| `adapter-service` | adapter、adapter-server | `/ecs/chagee-adapter-server-task` |
| `crm-integration-service` | crm-integration、CRM 集成 | `/ecs/crm-integration-task` |
| `dispatcher-server` | dispatcher | `/ecs/dispatcher-server-task` |
| `order-api-service` | order-api、Order API | `/ecs/chagee-order-api-task` |

在 CHAGEE Prod 范围内按服务名或别名匹配，忽略大小写。`order-api-service` 与 OO QA 的服务同名，查询时保留 CHAGEE 的账号和集群。只有部分日志组名含 `chagee`，查全服务时按[服务发现规则](../../discovery.md)核对集群清单。
