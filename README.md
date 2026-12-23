# My Agent Plugins

个人 AI Agent 插件仓库。每个插件放在 `plugins/<插件名>/`，用 [Agent Plugins](https://agent-plugins.org/) 的 `plugin.json` 声明名称和版本，用 [Agent Skills](https://agentskills.io/specification) 的 `SKILL.md` 编写行为。Claude Code 和 Codex 共用同一份技能，其他支持 Agent Skills 的工具可以单独加载技能目录。

| 插件 | 内容 |
|---|---|
| [bics-work](plugins/bics-work/README.md) | 中文 Git 提交、批量创建迭代分支、跨账号 CloudWatch 日志查询（含 OO Dev、QA、Prod 及 CHAGEE Prod）和 AWS SDK for JavaScript v3 开发指南。另含 Atlassian、AWS MCP、Context7 和 Sequential Thinking。 |
| [example](plugins/example/plugin.json) | 最小示例，用 [hello](plugins/example/skills/hello/SKILL.md) 测试插件是否加载。 |

以下命令均从仓库根目录运行。安装工作插件请看 [bics-work 安装说明](plugins/bics-work/README.md#安装)，下文以 example 演示。

## 试用示例

在 Claude Code 中临时加载插件，无需注册市场。

```sh
claude --plugin-dir ./plugins/example
```

输入 `/example:hello Bics`，预期回复 `Hello, Bics!`。省略名字时预期回复 `Hello, Agent!`。

## 安装到常用工具

按需选择一种方式。市场文件已随仓库提供，使用插件无需运行构建脚本。

### Claude Code

```sh
claude plugin marketplace add "$PWD"
claude plugin install example@my-agent-plugins
claude plugin details example@my-agent-plugins
```

新会话中使用 `/example:hello Bics`。卸载示例用 `claude plugin uninstall example@my-agent-plugins`。

### Codex

```sh
codex plugin marketplace add "$PWD"
codex plugin add example@my-agent-plugins
codex plugin list --marketplace my-agent-plugins
```

在新的 Codex CLI 会话中输入 `$` 选择 `example:hello`，再输入名字，例如 `$example:hello Bics`。卸载示例用 `codex plugin remove example@my-agent-plugins`。

### Gemini CLI 和其他支持 Agent Skills 的工具

[Gemini CLI](https://geminicli.com/docs/cli/skills/) 可以直接链接源码目录。

```sh
gemini skills link "$PWD/plugins/example/skills/hello" --scope user
gemini skills list
```

在新会话中输入「请用 hello 技能向 Bics 问好」。取消链接用 `gemini skills uninstall hello --scope user`。

如果工具支持 `.agents/skills/`（如 [OpenCode](https://opencode.ai/docs/skills/)），也可以将整个 `plugins/example/skills/hello/` 目录复制到目标项目的 `.agents/skills/hello/`。先检查是否有同名技能。独立安装时技能名为 `hello`，没有插件前缀。同一工具选一种安装方式即可。

## 添加自己的插件

一个插件可以包含多个相关技能。只给现有插件增加技能时，在它的 `skills/` 下新增目录和 `SKILL.md` 即可。需要独立安装和版本管理时，再新建插件。

1. 复制 `plugins/example/` 到 `plugins/<插件名>/`，修改 `plugin.json` 的 `name`、`description` 和 `version`。保留 `$schema`。
2. 重命名 `skills/hello/`，修改其中 `SKILL.md` 的 `name`、触发描述和正文。两处 `name` 分别与各自的目录名一致，使用小写字母、数字和单个连字符。
3. 如需脚本和参考资料，放在该技能的 `scripts/`、`references/` 下，用相对路径引用。共享正文尽量避免依赖某个客户端独有的工具名、变量或命令。
4. 需要 MCP 时，参考 [bics-work/mcp.json](plugins/bics-work/mcp.json) 在插件根目录声明服务。脚本会生成 Claude Code 的 `.mcp.json`。不要手工修改这个生成文件。
5. 运行以下命令同步市场。发布变更时更新插件版本，将插件和生成的文件一起提交。

```sh
node scripts/marketplaces.mjs
node scripts/marketplaces.mjs --check
```

[同步脚本](scripts/marketplaces.mjs) 使用 Node.js 20+ 内置模块。它扫描 `plugins/`，生成 [Claude Code 市场](.claude-plugin/marketplace.json) 和 [Codex 市场](.agents/plugins/marketplace.json)。`--check` 检查基本目录结构、插件元数据、MCP 配置和生成文件是否同步，不会写文件。

脚本按 [Agent Plugins MCP 规范](https://agent-plugins.org/plugin-authors/mcp-servers) 读取配置，支持 `stdio` 的 `command` 和 `args`，以及 `streamable-http` 的 HTTPS 地址。它将后者转成 [Claude Code MCP 配置](https://code.claude.com/docs/en/plugins/components#mcp-servers) 的 `http` 类型。服务使用本机凭证或客户端 OAuth。不要把密钥写入参数、URL 或配置文件。移除全部 MCP 时，同时移除 `mcp.json` 和 `.mcp.json`。只复制技能目录不会安装 MCP。

安装了 Claude Code 时，还可以校验市场和插件内容。第二条命令中的 `example` 换成实际插件名。

```sh
claude plugin validate . --strict
claude plugin validate ./plugins/example --strict
```

本地市场指向此仓库，移动仓库后需要更新注册路径。修改技能后，已安装的副本可能仍使用缓存。开发时可用 `--plugin-dir` 直接试用源码，或更新安装后开新会话验证。

官方说明见 [Claude Code 插件市场](https://code.claude.com/docs/en/plugins/create-marketplace)、[Claude Code 默认组件目录](https://code.claude.com/docs/en/plugins/manifest-reference#standard-layout) 和 [Codex 插件打包](https://developers.openai.com/plugins/build/plugins)。
