# OO Dev：`dev-oo` 的 CloudWatch 日志组

Region：`us-east-1`。以下映射来自 ECS 服务使用的任务定义。部署更改日志配置后，以当前任务定义为准。

| serviceName | 别名 | logGroup |
|---|---|---|
| `app-notification-service` | | `/ecs/dev-oo/app-notification-service` |
| `dev-delivery-service` | | `/ecs/delivery-service` |
| `dev-gmb-dashboard` | | `/ecs/oo-dashboard-dev` |
| `dev-online-order-customer-backend-ng-service` | | `/ecs/dev-online-order-customer-backend-ng` |
| `dev-online-order-customer-frontend-ng` | | `/ecs/dev-online-order-customer-frontend-ng` |
| `dev-online-order-dashboard-backend-ng` | | `/ecs/dev-online-order-dashboard-backend-ng` |
| `dev-oo-bot` | | `/ecs/oo-bot-dev` |
| `dev-oo-bot2` | | `/ecs/oo-bot2-dev` |
| `dev-oo-dashboard` | | `/ecs/oo-dashboard-dev` |
| `dev-oo-oms` | | `/ecs/oo-oms` |
| `dev-oo-otter` | | `/ecs/performance-oo-task` |
| `dev-oo-service` | C端服务 | `/ecs/performance-oo-task` |
| `dev-review-short-link` | | `/ecs/review-short-link-dev` |
| `dev-sqs-pull-server` | | `/ecs/sqs-pull-server-task` |
| `merchant-info-api-container-service-p3sqfahe` | | `/ecs/dev-oo/merchant-info-api-container-service-p3sqfahe` |
| `token-cache-service` | | `/ecs/dev-oo/token-cache-service` |

- `dev-gmb-dashboard` 和 `dev-oo-dashboard` 共用 `/ecs/oo-dashboard-dev`。
- `dev-oo-otter` 和 `dev-oo-service` 共用 `/ecs/performance-oo-task`；日志组名带 `performance`，但这两个服务是 Dev。
- `dev-delivery-service` 和 QA 的 `qa-delivery-service` 共用 `/ecs/delivery-service`。
- Dev 和 QA 共用部署在 `performance-oo` 的 `order-api-service`；Dev 也查 `/ecs/performance-order-api`，不在 `dev-oo` 找同名服务。
