# OO QA：`performance-oo` 的 CloudWatch 日志组

Region：`us-east-1`。以下是部署在 `performance-oo` 的 ECS 服务；其中 `order-api-service` 由 QA 和 Dev 共用。部署更改日志配置后，以当前任务定义为准。

| serviceName | 别名 | logGroup |
|---|---|---|
| `menu-api-service` | | `/ecs/performance-menu-api` |
| `merchant-api-service` | | `/ecs/performance-merchant-api` |
| `oo-scheduler-service2` | | `/ecs/oo2-scheduler` |
| `order-api-service` | | `/ecs/performance-order-api` |
| `pos-sentry` | | `/ecs/performance-pos-sentry` |
| `qa-delivery-service` | | `/ecs/delivery-service` |
| `qa-gmb-dashboard` | | `/ecs/oo-dashboard-qa` |
| `qa-online-order-customer-backend-ng-service` | | `/ecs/qa-online-order-customer-backend-ng` |
| `qa-online-order-customer-frontend-ng` | | `/ecs/qa-online-order-customer-frontend-ng` |
| `qa-online-order-dashboard-backend-ng` | | `/ecs/qa-online-order-dashboard-backend-ng` |
| `qa-oo-bot` | | `/ecs/oo-bot` |
| `qa-oo-dashboard` | | `/ecs/oo-dashboard-qa` |
| `qa-oo-dashboard-beta` | | `/ecs/oo-dashboard-qa-beta` |
| `qa-oo-oms` | | `/ecs/oo-oms-qa` |
| `qa-oo-otter` | | `/ecs/oo-otter-qa` |
| `qa-oo-service` | C端服务 | `/ecs/performance-oo-task-qa` |
| `qa-oo-service-beta` | C端beta服务 | `/ecs/performance-oo-task-qa-beta` |
| `qa-order-redirect` | | `/ecs/order-redirect-qa` |
| `qa-review-short-link` | | `/ecs/review-short-link-qa` |

- `qa-gmb-dashboard` 和 `qa-oo-dashboard` 共用 `/ecs/oo-dashboard-qa`。
- `qa-delivery-service` 和 Dev 的 `dev-delivery-service` 共用 `/ecs/delivery-service`。
