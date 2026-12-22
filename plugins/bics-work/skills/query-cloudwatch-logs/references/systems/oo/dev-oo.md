# OO Dev 集群 `dev-oo` 的 CloudWatch 日志组

见 [OO 环境与账号](overview.md)。以下服务和日志组已于 2026-12-22 在 `us-east-1` 核对，部署变化时以目标时间窗的实际配置为准。

| serviceName | 别名 | logGroup |
|---|---|---|
| `app-notification-service` | app-notification | `/ecs/dev-oo/app-notification-service` |
| `dev-delivery-service` | Delivery | `/ecs/delivery-service` |
| `dev-gmb-dashboard` | GMB Dashboard | `/ecs/oo-dashboard-dev` |
| `dev-online-order-customer-backend-ng-service` | C 端 NG、C 端 NG 后端 | `/ecs/dev-online-order-customer-backend-ng` |
| `dev-online-order-customer-frontend-ng` | C 端 NG 前端 | `/ecs/dev-online-order-customer-frontend-ng` |
| `dev-online-order-dashboard-backend-ng` | Dashboard NG、Dashboard NG 后端 | `/ecs/dev-online-order-dashboard-backend-ng` |
| `dev-oo-bot` | | `/ecs/oo-bot-dev` |
| `dev-oo-bot2` | | `/ecs/oo-bot2-dev` |
| `dev-oo-dashboard` | Dashboard | `/ecs/oo-dashboard-dev` |
| `dev-oo-oms` | OMS | `/ecs/oo-oms` |
| `dev-oo-otter` | Otter | `/ecs/performance-oo-task` |
| `dev-oo-service` | C 端、C端服务 | `/ecs/performance-oo-task` |
| `dev-review-short-link` | | `/ecs/review-short-link-dev` |
| `dev-sqs-pull-server` | | `/ecs/sqs-pull-server-task` |
| `merchant-info-api-container-service-p3sqfahe` | | `/ecs/dev-oo/merchant-info-api-container-service-p3sqfahe` |
| `token-cache-service` | | `/ecs/dev-oo/token-cache-service` |

- `dev-gmb-dashboard` 和 `dev-oo-dashboard` 共用 `/ecs/oo-dashboard-dev`。
- `dev-oo-otter` 和 `dev-oo-service` 共用 `/ecs/performance-oo-task`。日志组名带 `performance`，但这两个服务是 Dev。
- `dev-delivery-service` 和 QA 的 `qa-delivery-service` 共用 `/ecs/delivery-service`。
- Dev 的 `order-api` 见 [OO 跨集群服务](overview.md)。
