# OO Prod 集群 `oo2-prod` 的 CloudWatch 日志组

见 [OO 环境与账号](overview.md)。以下服务和日志组已于 2026-12-22 在 `us-east-1` 核对，部署变化时以目标时间窗的实际配置为准。

| serviceName | 别名 | logGroup |
|---|---|---|
| `app-notification-service` | app-notification | `/ecs/oo2-prod/app-notification-service` |
| `customer-ng` | C 端 NG、C 端 NG 后端 | `/ecs/online-order-customer-backend-ng` |
| `dashboard-ng` | Dashboard NG、Dashboard NG 后端 | `/ecs/online-order-dashboard-backend-ng` |
| `delivery-service` | Delivery | `/ecs/delivery-service` |
| `gmb-dashboard` | GMB Dashboard | `/ecs/oo2-dashboard` |
| `menu-api` | | `/ecs/menu-api-prod` |
| `merchant-api` | | `/ecs/merchant-api-prod` |
| `merchant-info-api-container-service` | | `/ecs/oo2-prod/merchant-info-api-container-service` |
| `online-order-customer-frontend-ng` | C 端 NG 前端 | `/ecs/online-order-customer-frontend-ng` |
| `oo-dashboard` | Dashboard | `/ecs/oo2-dashboard` |
| `oo-dashboard-beta` | Dashboard Beta | `/ecs/oo2-dashboard-beta` |
| `oo2-core` | C 端、C端服务 | `/ecs/oo2-server` |
| `oo2-core-beta` | C 端 Beta、C端beta服务 | `/ecs/oo2-server-beta` |
| `oo2-google` | Google | `/ecs/oo2-server` |
| `oo2-oms` | OMS | `/ecs/oo2-oms` |
| `oo2-otter` | Otter | `/ecs/oo2-otter` |
| `oo2-task` | | `/ecs/oo2-task` |
| `order-api` | Order API | `/ecs/order-api-prod` |
| `order-redirect` | | `/ecs/order-redirect` |
| `pos-sentry` | | `/ecs/pos-sentry-prod` |
| `prod-merchant-ops-service` | | `/ecs/merchant-ops-service` |
| `review-short-link` | | `/ecs/review-short-link` |
| `robot-ordering-service` | | `/ecs/robot-ordering` |

- `oo2-core` 和 `oo2-google` 共用 `/ecs/oo2-server`，日志流均以 `ecs/oo2-server-c/` 开头。
- `oo-dashboard` 和 `gmb-dashboard` 共用 `/ecs/oo2-dashboard`，日志流均以 `ecs/oo-dashboard-image/` 开头。
- 以上两组的前缀都无法单独确定服务，按[共享日志组规则](../../discovery.md)核实任务或事件来源。
