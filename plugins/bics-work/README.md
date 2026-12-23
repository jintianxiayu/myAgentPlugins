# bics-work

插件包含 Git 提交、迭代分支创建、CloudWatch 日志查询、AWS SDK 开发技能和四个 MCP 服务。日志技能内置 AWS 账号信息、OO 的 Dev、QA、Prod 服务映射和 CHAGEE Prod 服务映射，适合在有权访问这些信息的环境中使用。请勿直接公开分发。

| 组件 | 用途 | 使用条件 |
|---|---|---|
| [git-commit](skills/git-commit/SKILL.md) | 起草中文 Conventional Commits 消息，按指定范围创建本地提交 | 可直接根据提供的 diff 写消息。操作仓库时需要 Git |
| [create-iteration-branches](skills/create-iteration-branches/SKILL.md) | 按版本为指定仓库批量创建或检查远端 preview 和 release 分支 | Node.js 20+、Git 和本地仓库。创建时需要 origin 的分支创建权限 |
| [query-cloudwatch-logs](skills/query-cloudwatch-logs/SKILL.md) | 跨账号查询 CloudWatch 日志，动态发现 ECS 服务，统计异常并按关联 ID 追踪业务流程 | AWS MCP 的 `run_script` 和 `aws_profile`，或本机 boto3。需要目标账号的相应读取和查询权限 |
| [aws-sdk-js-v3-usage](skills/aws-sdk-js-v3-usage/SKILL.md) | 编写 JavaScript 或 TypeScript 的 AWS SDK v3 代码 | 可独立阅读，附 11 份参考文档 |
| [atlassian](https://support.atlassian.com/atlassian-ai-gateway/docs/get-started-with-the-atlassian-remote-mcp-server) | 查询 Jira 工作项和 Confluence 页面 | 通过 OAuth 授权目标站点 |
| [aws-mcp](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/getting-started-aws-mcp-server.html) | 通过本地代理访问 AWS MCP 的美东一区端点 | `uvx`、AWS 凭证及相应权限 |
| [context7](https://context7.com/docs/resources/all-clients) | 查询库文档和代码示例 | 首次使用时通过 OAuth 登录 |
| [sequential-thinking](https://github.com/modelcontextprotocol/servers/blob/main/src/sequentialthinking/README.md) | 提供分步分析工具 | Node.js 24+ 和 `npx` |

## 安装

在 **myAgentPlugins 仓库根目录**执行所选客户端的命令。已经注册本地市场时可以跳过第一行。

### Claude Code

```sh
claude plugin marketplace add "$PWD"
claude plugin install bics-work@my-agent-plugins
claude plugin details bics-work@my-agent-plugins
```

只想临时试用时，运行 `claude --plugin-dir ./plugins/bics-work`。如果拿到的是 ZIP，将内容解压到名为 `bics-work` 的目录，确认其中直接包含 `plugin.json`、`mcp.json`、`.mcp.json` 和 `skills/`，然后把该目录传给 `--plugin-dir`。

### Codex

```sh
codex plugin marketplace add "$PWD"
codex plugin add bics-work@my-agent-plugins
codex plugin list --marketplace my-agent-plugins
codex mcp list
```

## 首次使用

1. 确认启动客户端的环境能找到 `uvx` 和 `npx`。首次启动需联网下载代理和本地服务。如果下载耗时导致 AWS 服务启动超时，可先在终端运行 `uvx mcp-proxy-for-aws-cli@latest --help` 缓存依赖，再重开客户端。
2. AWS 代理使用本机 AWS 凭证。按下方说明核对 profile。日志技能只执行只读操作，代理实际可调用的操作由 AWS 权限决定。查询明细会在本机私有临时目录保存原始日志，按敏感数据处理。
3. Atlassian 使用 `https://mcp.atlassian.com/v2/mcp`。在 Claude Code 的 `/mcp` 中选择 `plugin:bics-work:atlassian`，或在终端运行 `codex mcp login atlassian`，按浏览器提示登录并选择要授权的站点。
4. Context7 使用 `https://mcp.context7.com/mcp/oauth`。按客户端提示授权。Claude Code 可在 `/mcp` 中查看连接，Codex CLI 可用 `codex mcp login context7`。无需复制 CC Switch 中的 Authorization 请求头。
5. 打开新会话，选择带有 `bics-work:` 前缀的技能。如果已经单独安装了同名技能或 MCP，检查当前客户端实际加载的来源，避免重复调用。

| 试用 | Claude Code | Codex CLI |
|---|---|---|
| 只写提交信息 | `/bics-work:git-commit 根据暂存区写提交信息，关联 PROJ-123，不提交` | `$bics-work:git-commit 根据暂存区写提交信息，关联 PROJ-123，不提交` |
| 创建本地提交 | `/bics-work:git-commit 只提交已暂存的改动` | `$bics-work:git-commit 只提交已暂存的改动` |
| 只预览迭代分支 | `/bics-work:create-iteration-branches 只检查 v1.2.3 的 shop-a 和 shop-b` | `$bics-work:create-iteration-branches 只检查 v1.2.3 的 shop-a 和 shop-b` |
| 用 SDK v3 列出 S3 对象 | `/bics-work:aws-sdk-js-v3-usage 用 TypeScript 分页列出 S3 对象` | `$bics-work:aws-sdk-js-v3-usage 用 TypeScript 分页列出 S3 对象` |
| 检查日志映射，无需访问 AWS | `/bics-work:query-cloudwatch-logs 只根据映射说明 QA Beta C 端使用的日志组` | `$bics-work:query-cloudwatch-logs 只根据映射说明 QA Beta C 端使用的日志组` |
| 对比两个环境 | `/bics-work:query-cloudwatch-logs 对比 OO QA 和 Prod 的 OMS 最近 5 分钟日志量` | `$bics-work:query-cloudwatch-logs 对比 OO QA 和 Prod 的 OMS 最近 5 分钟日志量` |
| 查询 CHAGEE 生产日志 | `/bics-work:query-cloudwatch-logs 统计 CHAGEE Prod 的 order-api 最近 5 分钟日志量` | `$bics-work:query-cloudwatch-logs 统计 CHAGEE Prod 的 order-api 最近 5 分钟日志量` |

## 创建迭代分支

版本确定后，在会话里说「为 shop-a 和 shop-b 创建 v3.9.36.8 的迭代分支」。也可用 `$bics-work:create-iteration-branches v3.9.36.8 shop-a shop-b`。每次指定本轮参与的仓库，可用名称或本地根目录。只想查看现状时加上「只检查」。

每个仓库独立读取自己的远端 `auto-deploy-production`，从同一个提交创建 `preview/v3.9.36.8` 和 `release/v3.9.36.8`。已存在的分支保持原样。脚本不切换本地分支，也不发起或合并 PR。远端已有的流水线仍可能因新分支而触发。

也可以从插件源码根目录（含 `plugin.json`）运行下列命令。第一条只读，第二条会在指定远端创建分支。

```sh
node skills/create-iteration-branches/scripts/create.mjs v1.2.3 /path/to/shop-a /path/to/shop-b
node skills/create-iteration-branches/scripts/create.mjs --apply v1.2.3 /path/to/shop-a /path/to/shop-b
```

脚本优先在同一仓库内原子推送。远端明确不支持时，仍要求每个待建分支都不存在。单个仓库失败不影响其他仓库，批次会返回非零退出码。根据回查结果处理失败项后，用原版本重试即可补齐缺少的分支。

## CloudWatch 多账号查询

[mcp.json](mcp.json) 通过 `--profile` 启用 [AWS MCP 多 profile 支持](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/multi-account-access.html)。请核对本机与[账号配置](skills/query-cloudwatch-logs/references/accounts.md)中的名称。第一个 profile 是代理的默认身份，本插件将 OO 生产只读身份放在首位。日志技能每次调用都显式指定 profile，并校验 STS 返回的账号。非生产 profile 具备 PowerUser 权限，技能的只读约束不会缩小其 IAM 权限。

如果本机使用不同名称，可在启动客户端前设置 `AWS_MCP_PROXY_PROFILES`（以空格分隔的 profile 列表，优先于启动参数），并在请求中说明对应的账号和 profile。修改代理配置后重启客户端，检查 `run_script` 是否提供 `aws_profile` 参数。升级后如果仍只看到旧技能，请刷新本地插件安装并开启新会话。

- OO 的环境、别名和跨集群服务见 [OO 映射](skills/query-cloudwatch-logs/references/systems/oo/overview.md)。
- CHAGEE 生产环境见 [chagee-prod 服务表](skills/query-cloudwatch-logs/references/systems/chagee/chagee-prod.md)。若已设置 `AWS_MCP_PROXY_PROFILES`，请将 `982081057976_Cloudwatch_ECS` 加入该列表。
- 查询其他系统时可以给出账号、区域和服务名或日志组。例如“在 nonprod 的 us-east-1 列出 pos-one-qa 集群的服务及日志组，只查元数据”。无需预先创建映射文件。

## 维护和卸载

- 技能源文件在 `skills/`，与 CC Switch 各自独立。服务配置只编辑 [mcp.json](mcp.json)，再从仓库根目录运行 `node scripts/marketplaces.mjs` 同步 Claude Code 配置和两个市场。
- AWS 代理通过 [uvx](https://docs.astral.sh/uv/guides/tools/) 使用 `mcp-proxy-for-aws-cli@latest`，Sequential Thinking 通过 [npx](https://docs.npmjs.com/cli/v11/commands/npm-exec/) 使用 `@modelcontextprotocol/server-sequential-thinking@latest`。启动时解析版本，已运行的服务不会自动切换。上游更新可能改变兼容性。Atlassian 和 Context7 直接连接远程服务。
- 归档包含技能和 MCP 启动配置，服务端、账号凭证和令牌均不随包分发。
- 在 Claude Code 中运行 `claude plugin uninstall bics-work@my-agent-plugins`，在 Codex 中运行 `codex plugin remove bics-work@my-agent-plugins`。
