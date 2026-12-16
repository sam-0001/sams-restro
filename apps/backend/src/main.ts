import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Registers monorepo node_modules paths traced by @vercel/nft when @vercel/backends
 * places compiled dist/ at /var/task/src/main.js and dependencies under
 * /var/task/apps/backend/node_modules.
 */
function registerMonorepoNodeModules(): void {
  const candidates = [
    join(__dirname, '..', 'apps', 'backend', 'node_modules'),
    '/var/task/apps/backend/node_modules',
  ];
  const extraPaths = candidates.filter((dir) => existsSync(dir));
  if (extraPaths.length === 0) return;

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Module = require('node:module') as { _initPaths: () => void };
  const current = process.env.NODE_PATH
    ? process.env.NODE_PATH.split(':').filter(Boolean)
    : [];
  const merged = Array.from(new Set([...extraPaths, ...current]));
  process.env.NODE_PATH = merged.join(':');
  Module._initPaths();
}

registerMonorepoNodeModules();

// Load the NestJS bootstrap only after NODE_PATH is initialized so CJS imports
// inside bootstrap.js resolve against /var/task/apps/backend/node_modules.
// eslint-disable-next-line @typescript-eslint/no-require-imports
require('./bootstrap');
