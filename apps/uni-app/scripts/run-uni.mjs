import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const moduleRequire = createRequire(import.meta.url)
const cli = path.join(
  path.dirname(moduleRequire.resolve('@dcloudio/vite-plugin-uni/package.json')),
  'bin/uni.js',
)

// DCloud 的虚拟入口按 UNI_INPUT_DIR 解析 ./locale/*.json，必须传入绝对路径。
const child = spawn(process.execPath, [cli, ...process.argv.slice(2)], {
  cwd: root,
  env: {
    ...process.env,
    UNI_INPUT_DIR: path.join(root, 'app', 'src'),
  },
  stdio: 'inherit',
})

child.on('error', (error) => {
  console.error(error)
  process.exitCode = 1
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exitCode = code ?? 1
})
