# Bug Reproduction Example for Vitest Orphaned Workers Bug

This repo was made just for the https://github.com/vitest-dev/vitest/issues/8800 bug report.

Fork pool workers become orphaned when parent process receives SIGPIPE.

## Bug

When using the default fork pool, vitest workers become orphaned if the parent process is killed by SIGPIPE (e.g., when piping output to `head`). The orphaned workers continue running indefinitely, consuming CPU and memory until the system becomes unresponsive.

## Reproduction

```bash
npx vitest run 2>&1 | head -3
```

Then check for orphaned workers:
```bash
ps aux | grep 'node (vitest'
```

You should see multiple workers still running (2-7 depending on CPU cores).

**To kill orphaned workers:**
```bash
pkill -9 -f vitest
```

## Expected vs Actual

**Expected:** All vitest processes terminate when parent receives SIGPIPE.

**Actual:** 
- Parent process exits when `head` closes the pipe
- Worker processes remain running (orphaned)
- Workers consume ~100% CPU each and memory grows to ~3.6GB per worker
- System becomes unresponsive (WSL crash reported at ~7GB total usage)

## Workaround

Set `pool: 'threads'` in vitest config:

```javascript
export default defineConfig({
  test: {
    pool: 'threads',
  },
});
```

## Environment

- Vitest 3.2.4
- Node 22.x  
- WSL (Ubuntu) on Windows 11 64-bit
- Linux/Unix environments with shell pipes
