import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const args = process.argv.slice(2)
if (args.length && (args.length !== 1 || args[0] !== '--check')) {
  console.error('请运行 node scripts/marketplaces.mjs [--check]')
  process.exit(1)
}
const check = args.includes('--check')
const name = 'my-agent-plugins'
const validName = value => value.length <= 64 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)

function directories(path) {
  return readdirSync(path, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
    .map(entry => entry.name)
    .sort()
}

// Only translate portable fields that both clients can use without embedded credentials.
function claudeMcp(source) {
  const path = `${source}/mcp.json`
  if (!existsSync(path)) {
    if (existsSync(`${source}/.mcp.json`)) {
      throw new Error(`${source}/.mcp.json 缺少对应的 mcp.json，请核对是否应删除旧配置`)
    }
    return
  }
  const { $schema, mcpServers, ...extra } = JSON.parse(readFileSync(path, 'utf8'))
  if ($schema !== 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json' ||
      !mcpServers || typeof mcpServers !== 'object' || Array.isArray(mcpServers) ||
      !Object.keys(mcpServers).length || Object.keys(extra).length) {
    throw new Error(`${path} 需要 Agent Plugins 1.0.0 的 MCP schema 和非空 mcpServers`)
  }

  const entries = Object.entries(mcpServers).map(([id, server]) => {
    const invalid = detail => new Error(`${path} 中的 ${id} 配置无效，${detail}`)
    if (server?.type === 'stdio') {
      const { command, args = [] } = server
      if (Object.keys(server).some(key => !['type', 'command', 'args'].includes(key)) ||
          typeof command !== 'string' || !/^[\w.-]+$/.test(command) ||
          !Array.isArray(args) || args.some(arg => typeof arg !== 'string')) {
        throw invalid('stdio 仅支持 PATH 中的命令和字符串参数列表')
      }
      const translated = args.map(arg => arg
        .replaceAll('${PLUGIN_ROOT}', '${CLAUDE_PLUGIN_ROOT}')
        .replaceAll('${PLUGIN_DATA}', '${CLAUDE_PLUGIN_DATA}'))
      return [id, { type: 'stdio', command, args: translated }]
    }
    if (server?.type === 'streamable-http') {
      if (typeof server.url !== 'string' || !URL.canParse(server.url)) throw invalid('服务地址无效')
      const url = new URL(server.url)
      if (Object.keys(server).some(key => !['type', 'url'].includes(key)) ||
          url.protocol !== 'https:' || url.username || url.password || url.hash || url.search) {
        throw invalid('请只提供 HTTPS 服务地址，认证由客户端完成')
      }
      return [id, { type: 'http', url: server.url }]
    }
    throw invalid('当前支持 stdio 和 streamable-http')
  })
  return { mcpServers: Object.fromEntries(entries) }
}

const mcpConfigs = new Map()
const plugins = directories('plugins').map(folder => {
  const source = `./plugins/${folder}`
  const file = `${source}/plugin.json`
  const manifest = JSON.parse(readFileSync(file, 'utf8'))
  if (manifest.$schema !== 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json') {
    throw new Error(`${file} 请声明 Agent Plugins 1.0.0 的 $schema`)
  }
  if (manifest.name !== folder || !validName(folder)) {
    throw new Error(`${file} 的 name 应与目录同名，使用小写字母、数字和连字符`)
  }
  for (const key of ['version', 'description']) {
    if (typeof manifest[key] !== 'string' || !manifest[key].trim()) {
      throw new Error(`${file} 缺少有效的 ${key}`)
    }
  }
  const skills = directories(`${source}/skills`)
  if (!skills.length) throw new Error(`${source} 缺少技能`)
  for (const skill of skills) {
    if (!validName(skill)) throw new Error(`${source}/skills/${skill} 的技能目录名无效`)
    const path = `${source}/skills/${skill}/SKILL.md`
    if (!readFileSync(path, 'utf8').trim()) throw new Error(`${path} 为空`)
  }
  const mcp = claudeMcp(source)
  if (mcp) mcpConfigs.set(source, mcp)
  return { name: folder, source, version: manifest.version, description: manifest.description }
})

function sync(path, catalog) {
  const content = JSON.stringify(catalog, null, 2) + '\n'
  if (existsSync(path) && readFileSync(path, 'utf8') === content) return
  if (check) {
    console.error(`${path} 未同步，请运行 node scripts/marketplaces.mjs`)
    process.exitCode = 1
    return
  }
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
  console.log(`已更新 ${path}`)
}

for (const [source, config] of mcpConfigs) sync(`${source}/.mcp.json`, config)

sync('.claude-plugin/marketplace.json', {
  name,
  owner: { name: 'bics' },
  description: '可在多个 AI Agent 中使用的个人插件集合。',
  plugins,
})

sync('.agents/plugins/marketplace.json', {
  name,
  interface: { displayName: 'My Agent Plugins' },
  plugins: plugins.map(({ name, source }) => ({
    name,
    source: { source: 'local', path: source },
    policy: { installation: 'AVAILABLE', authentication: mcpConfigs.has(source) ? 'ON_USE' : 'ON_INSTALL' },
    category: 'Productivity',
  })),
})
