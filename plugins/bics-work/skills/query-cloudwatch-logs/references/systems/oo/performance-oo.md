# OO QA 集群 `performance-oo` 的 CloudWatch 日志组

见 [OO 环境与账号](overview.md)。以下服务和日志组已于 2026-12-22 在 `us-east-1` 核对，部署变化时以目标时间窗的实际配置为准。

| serviceName | 别名 | logGroup |
|---|---|---|
| `menu-api-service` | menu-api | `/ecs/performance-menu-api` |
| `merchant-api-service` | merchant-api | `/ecs/performance-merchant-api` |
| `oo-scheduler-service2` | | `/ecs/oo2-scheduler` |
| `order-api-service` | order-api | `/ecs/performance-order-api` |
| `pos-sentry` | | `/ecs/performance-pos-sentry` |
| `qa-delivery-service` | Delivery | `/ecs/delivery-service` |
| `qa-gmb-dashboard` | GMB Dashboard | `/ecs/oo-dashboard-qa` |
| `qa-online-order-customer-backend-ng-service` | C 端 NG、C 端 NG 后端 | `/ecs/qa-online-order-customer-backend-ng` |
| `qa-online-order-customer-frontend-ng` | C 端 NG 前端 | `/ecs/qa-online-order-customer-frontend-ng` |
| `qa-online-order-dashboard-backend-ng` | Dashboard NG、Dashboard NG 后端 | `/ecs/qa-online-order-dashboard-backend-ng` |
| `qa-oo-bot` | | `/ecs/oo-bot` |
| `qa-oo-dashboard` | Dashboard | `/ecs/oo-dashboard-qa` |
| `qa-oo-dashboard-beta` | Dashboard Beta | `/ecs/oo-dashboard-qa-beta` |
| `qa-oo-oms` | OMS | `/ecs/oo-oms-qa` |
| `qa-oo-otter` | Otter | `/ecs/oo-otter-qa` |
| `qa-oo-service` | C 端、C端服务 | `/ecs/performance-oo-task-qa` |
| `qa-oo-service-beta` | C 端 Beta、C端beta服务 | `/ecs/performance-oo-task-qa-beta` |
| `qa-order-redirect` | | `/ecs/order-redirect-qa` |
| `qa-review-short-link` | | `/ecs/review-short-link-qa` |

- `qa-gmb-dashboard` 和 `qa-oo-dashboard` 共用 `/ecs/oo-dashboard-qa`。
- `qa-delivery-service` 和 Dev 的 `dev-delivery-service` 共用 `/ecs/delivery-service`。
- `order-api-service` 同时接收 Dev 请求，见 [OO 跨集群服务](overview.md)。
