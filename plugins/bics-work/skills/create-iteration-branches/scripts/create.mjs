import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { parseArgs } from 'node:util'

const heads = 'refs/heads/'
const production = `${heads}auto-deploy-production`

function git(cwd, ...args) {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    // push --porcelain 的逐分支拒绝原因在 stdout，stderr 往往只有汇总。
    const refused = result.stdout.split(/\r?\n/).filter(line => line.startsWith('!\t'))
    const reason = [...refused, result.stderr.trim()].join('\n').trim().replace(/(https?:\/\/)[^\s/]+@/gi, '$1***@')
    throw new Error(reason || `git ${args[0]} 执行失败`, { cause: result })
  }
  return result.stdout.trim()
}

function checkOrigin(path) {
  const cwd = realpathSync(path)
  if (realpathSync(git(cwd, 'rev-parse', '--show-toplevel')) !== cwd) {
    throw new Error('请指定 Git 仓库根目录')
  }
  const origin = git(cwd, 'remote', 'get-url', '--all', 'origin')
  const push = git(cwd, 'remote', 'get-url', '--push', '--all', 'origin')
  if (!origin || origin.includes('\n') || origin !== push) {
    throw new Error('origin 必须只有一个目标，且拉取与推送地址一致')
  }
  return cwd
}

function readRefs(cwd, targets) {
  const output = git(cwd, 'ls-remote', '--refs', 'origin', production, ...targets)
  const refs = new Map()
  for (const line of output.split(/\r?\n/)) {
    const [sha, ref] = line.split('\t')
    if (ref) refs.set(ref, sha)
  }
  return refs
}

function pushMissing(cwd, sha, missing) {
  // 仅取回生产提交对象，不更新本地分支、远端跟踪分支或 FETCH_HEAD。
  git(cwd, 'fetch', '--no-write-fetch-head', '--refmap=', '--no-tags', '--no-prune',
    '--no-recurse-submodules', 'origin', sha)

  // 空的期望值表示远端分支必须不存在。即使可以快进，也不能移动别人刚建的分支。
  const args = [
    '--porcelain', '--no-follow-tags', '--recurse-submodules=no',
    ...missing.map(ref => `--force-with-lease=${ref}:`),
    'origin', ...missing.map(ref => `${sha}:${ref}`),
  ]
  const push = (...flags) => git(cwd, '-c', 'remote.origin.mirror=false', 'push', ...flags, ...args)
  if (missing.length === 1) return push()
  try {
    return push('--atomic')
  } catch (error) {
    if (!error.message.startsWith('fatal: the receiving end does not support --atomic push')) throw error
    console.warn('  远端不支持原子推送，将保留逐分支的防覆盖检查并分别核验结果')
    return push()
  }
}

function prepare(cwd, targets, apply) {
  const before = readRefs(cwd, targets)
  const sha = before.get(production)
  if (!sha) throw new Error('远端缺少 auto-deploy-production，未执行创建')
  console.log(`  auto-deploy-production  ${sha}`)
  const missing = targets.filter(ref => !before.has(ref))
  if (!apply || !missing.length) {
    for (const ref of targets) {
      const status = before.has(ref) ? `保留 ${before.get(ref)}` : `将创建 ${sha}`
      console.log(`  ${ref.slice(heads.length)}  ${status}`)
    }
    return
  }

  let output
  try {
    output = pushMissing(cwd, sha, missing)
  } catch (error) {
    output = error.cause?.stdout
    console.error(`  执行失败，重新核对远端\n${error.message}`)
    process.exitCode = 1
  }
  let after
  try {
    after = readRefs(cwd, targets)
  } catch (error) {
    throw new Error(`无法核实推送后的远端状态，${error.message}`)
  }
  for (const ref of targets) {
    const head = after.get(ref)
    let status = '保留'
    if (head !== (before.get(ref) ?? sha)) {
      status = head ? '提交与预期不同，请核对' : '未创建或已被删除'
      process.exitCode = 1
    } else if (!before.has(ref)) {
      status = output?.includes(`*\t${sha}:${ref}\t`) ? '已创建' : '已存在，创建方未确认'
    }
    console.log(`  ${ref.slice(heads.length)}  ${status} ${head ?? ''}`)
  }
}

function main() {
  const { values, positionals: [input, ...paths] } = parseArgs({
    allowPositionals: true,
    options: { apply: { type: 'boolean' } },
  })
  if (!input || !/^v?\d+(?:\.\d+){2,}$/.test(input) || !paths.length) {
    throw new Error('用法 node create.mjs [--apply] <版本号，如 v1.2.3> <仓库根目录> [其他仓库根目录...]')
  }
  const version = input.startsWith('v') ? input : `v${input}`
  const targets = ['preview', 'release'].map(name => `${heads}${name}/${version}`)
  console.log(`${values.apply ? '创建' : '只读预览'}迭代分支 ${version}`)
  for (const path of new Set(paths)) {
    console.log(path)
    try {
      prepare(checkOrigin(path), targets, values.apply)
    } catch (error) {
      console.error(`  失败，${error.message}`)
      process.exitCode = 1
    }
  }
}

try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
