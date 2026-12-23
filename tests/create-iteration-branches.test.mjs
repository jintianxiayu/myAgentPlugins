import { strict as assert } from 'node:assert'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../plugins/bics-work/skills/create-iteration-branches/scripts/create.mjs', import.meta.url))
const production = 'auto-deploy-production'
const version = 'v3.9.36.8'
const preview = `preview/${version}`
const release = `release/${version}`
const env = {
  ...process.env,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: process.platform === 'win32' ? 'NUL' : '/dev/null',
  GIT_ALLOW_PROTOCOL: 'file',
}

function run(...args) {
  const result = spawnSync(process.execPath, [script, ...args], { env, encoding: 'utf8' })
  if (result.error) throw result.error
  return { status: result.status, output: result.stdout + result.stderr }
}

function git(cwd, ...args) {
  return execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...args], {
    cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()
}

function repo(t, name = 'shop') {
  const parent = realpathSync(tmpdir())
  const root = mkdtempSync(join(parent, 'iteration-test-'))
  t.after(() => {
    assert.equal(dirname(realpathSync(root)), parent)
    rmSync(root, { recursive: true, force: true })
  })
  const remote = join(root, 'remote.git')
  const path = join(root, `本地 ${name}`)
  git(root, 'init', '--bare', remote)
  git(root, 'init', '-b', 'feature/current', path)
  const local = (...args) => git(path, ...args)
  const server = (...args) => git(remote, ...args)
  local('remote', 'add', 'origin', remote)
  local('commit', '--allow-empty', '-m', name)
  const base = local('rev-parse', 'HEAD')
  local('push', 'origin', `HEAD:refs/heads/${production}`)
  const head = branch => server('rev-parse', `refs/heads/${branch}`)
  const branches = () => server('for-each-ref', '--format=%(refname:short)', 'refs/heads').split(/\r?\n/)
  return { path, local, server, base, head, branches, remote }
}

test('只读预览和非法输入都不会写入远端', t => {
  const { path, branches } = repo(t)
  const plan = run(version, path)
  assert.equal(plan.status, 0, plan.output)
  assert.match(plan.output, /将创建/)
  for (const args of [[version], ['v1.2.3:main', path], ['../main', path], ['v1.2.3', path, '--force']]) {
    assert.equal(run('--apply', ...args).status, 1)
  }
  assert.deepEqual(branches(), [production])
})

test('批量创建使用各仓库远端生产提交，保留本地分支、暂存和未暂存内容', t => {
  const a = repo(t, 'a')
  const b = repo(t, 'b')
  // 让 a 的远端生产提交前进，本地还没取回该对象。
  const tree = a.server('rev-parse', `${production}^{tree}`)
  const latest = a.server('commit-tree', tree, '-p', a.base, '-m', 'latest')
  a.server('update-ref', `refs/heads/${production}`, latest)
  const file = join(a.path, 'work.txt')
  writeFileSync(file, 'staged')
  a.local('add', 'work.txt')
  writeFileSync(file, 'unstaged')
  a.local('tag', '-a', 'local-only', '-m', 'local tag')
  a.local('config', 'push.followTags', 'true')
  const result = run('--apply', version.slice(1), a.path, b.path)
  assert.equal(result.status, 0, result.output)
  assert.equal(result.output.match(/已创建/g)?.length, 4, result.output)
  for (const [project, sha] of [[a, latest], [b, b.base]]) {
    assert.deepEqual(project.branches(), [production, preview, release])
    for (const branch of [production, preview, release]) assert.equal(project.head(branch), sha)
  }
  assert.equal(a.server('tag'), '')
  assert.equal(a.local('branch', '--show-current'), 'feature/current')
  assert.equal(a.local('rev-parse', 'HEAD'), a.base)
  assert.equal(a.local('show', ':work.txt'), 'staged')
  assert.equal(readFileSync(file, 'utf8'), 'unstaged')
})

test('只补缺失的 release，重复执行不会重置已有分支', t => {
  const r = repo(t)
  r.local('commit', '--allow-empty', '-m', 'feature merged')
  const feature = r.local('rev-parse', 'HEAD')
  r.local('push', 'origin', `HEAD:refs/heads/${preview}`)
  const first = run('--apply', version, r.path)
  assert.equal(first.status, 0, first.output)
  assert.equal(r.head(preview), feature)
  assert.equal(r.head(release), r.base)
  r.server('update-ref', `refs/heads/${production}`, feature)
  const again = run('--apply', version, r.path)
  assert.equal(again.status, 0, again.output)
  assert.doesNotMatch(again.output, /已创建/)
  assert.equal(r.head(preview), feature)
  assert.equal(r.head(release), r.base)
})

test('生产分支缺失或推送目标不一致时跳过该仓库，并报告批次失败', t => {
  const a = repo(t, 'a')
  const b = repo(t, 'b')
  const c = repo(t, 'c')
  a.server('update-ref', '-d', `refs/heads/${production}`)
  b.local('remote', 'set-url', '--push', 'origin', a.remote)
  const result = run('--apply', 'v1.2.3', a.path, b.path, c.path)
  assert.equal(result.status, 1, result.output)
  assert.match(result.output, /缺少 auto-deploy-production/)
  assert.match(result.output, /拉取与推送地址一致/)
  assert.equal(a.server('for-each-ref'), '')
  assert.deepEqual(b.branches(), [production])
  assert.deepEqual(c.branches(), [production, 'preview/v1.2.3', 'release/v1.2.3'])
})

test('远端已有同名上级分支 release，原子推送因名称冲突失败', t => {
  const r = repo(t)
  r.server('update-ref', 'refs/heads/release', r.base)
  const result = run('--apply', version, r.path)
  assert.equal(result.status, 1, result.output)
  assert.match(result.output, /remote rejected/)
  assert.deepEqual(r.branches(), [production, 'release'], result.output)
})

test('检查后有人抢先创建 preview，即使可以快进也不覆盖', t => {
  const r = repo(t)
  r.local('commit', '--allow-empty', '-m', 'new production')
  r.local('push', 'origin', `HEAD:refs/heads/${production}`)
  // 仅在推送开始时，模拟另一个人从旧生产提交建分支。
  r.local('config', 'remote.origin.receivepack',
    `git --git-dir=../remote.git update-ref refs/heads/${preview} ${r.base} && git-receive-pack`)
  const result = run('--apply', version, r.path)
  assert.equal(result.status, 1, result.output)
  assert.match(result.output, /stale info/, result.output)
  assert.equal(r.head(preview), r.base)
  assert.deepEqual(r.branches(), [production, preview])
})

test('远端不支持原子推送时仍可创建，部分失败后可以重试', t => {
  const r = repo(t)
  r.server('config', 'receive.advertiseAtomic', 'false')
  r.server('config', 'receive.hideRefs', 'refs/heads/preview/')
  const partial = run('--apply', version, r.path)
  assert.equal(partial.status, 1, partial.output)
  assert.deepEqual(r.branches(), [production, release], partial.output)
  assert.match(partial.output, /release\/v3\.9\.36\.8  已创建/)
  assert.match(partial.output, /deny updating a hidden ref/)
  r.server('config', '--unset', 'receive.hideRefs')
  const retry = run('--apply', version, r.path)
  assert.equal(retry.status, 0, retry.output)
  assert.equal(r.head(preview), r.base)
  assert.equal(r.head(release), r.base)
})
