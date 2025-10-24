# Vitest Orphaned Workers Bug Reproduction

Minimal reproduction for vitest issue where fork pool workers become orphaned when parent process receives SIGPIPE.

## Bug Description

When using the default fork pool with `isolate: false`, vitest workers become orphaned and never terminate if the parent process is killed by SIGPIPE (e.g., when piping output to `head`). The orphaned workers continue running indefinitely, eventually consuming 16GB+ of RAM.

## Prerequisites

- Linux/Unix environment (tested on WSL)
- Node.js 22.x
- This bug **cannot** be reproduced in StackBlitz or browser environments due to requiring:
  - Shell pipes
  - Process forking
  - System-level process management

## Setup

```bash
npm install
```

## Reproduction Steps

1. **Run the test with pipe to trigger SIGPIPE:**
   ```bash
   npm run test 2>&1 | head -3
   ```
   
   Note: Using `head -3` breaks the pipe very early, ensuring workers are still running.

2. **Check for orphaned workers immediately after:**
   ```bash
   ps aux | grep 'node (vitest'
   ```
   
   You should see multiple workers still running (3-7 depending on CPU cores).

3. **Monitor memory usage over time:**
   ```bash
   watch -n 5 'ps aux | grep "node (vitest" | grep -v grep'
   ```
   
   Workers will continue running and consuming memory indefinitely.

4. **Kill orphaned workers:**
   ```bash
   pkill -9 -f vitest
   ```

## Expected Behavior

All vitest processes (parent and workers) should terminate when the parent receives SIGPIPE.

## Actual Behavior

- Parent vitest process exits when `head` closes the pipe
- Multiple worker processes remain running (orphaned) - typically 3-7 depending on CPU cores
- Workers never terminate and continue consuming CPU (~100% each)
- Memory usage grows over time, eventually consuming excessive RAM (16GB+ reported)

## Workaround

In `vitest.config.ts`, explicitly set `pool: 'threads'`:

```typescript
export default defineConfig({
  test: {
    isolate: false,
    pool: 'threads',  // This fixes the issue
  },
});
```

## Environment

- **Vitest:** 3.2.4
- **Node:** 22.x
- **OS:** Linux (WSL)
- **Shell:** bash/zsh

## Notes

- Without the pipe (running `npm run test` normally), workers DO clean up properly
- The issue is specific to SIGPIPE causing parent termination while workers are forked
- Thread pool workers handle parent termination correctly
