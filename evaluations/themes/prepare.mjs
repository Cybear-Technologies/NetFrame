// NetFrame — prepare an isolated consumer of the actual packed npm package
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ARTIFACTS = path.join(REPO, '.theme-evaluation');

export function prepareConsumer() {
  fs.mkdirSync(ARTIFACTS, { recursive: true });
  const consumer = fs.mkdtempSync(path.join(os.tmpdir(), 'netframe-theme-consumer-'));
  try {
    // npm <=11 prints an array; npm 12 prints an object keyed by package name.
    const parsed = JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', consumer], {
      cwd: path.join(REPO, 'packages/netframe'), encoding: 'utf8',
    }));
    const packed = Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0];
    const tarball = path.join(consumer, packed.filename);
    fs.writeFileSync(path.join(consumer, 'package.json'), JSON.stringify({ name: 'netframe-theme-consumer', private: true, dependencies: { netframe: `file:./${packed.filename}` } }, null, 2));
    execFileSync('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: consumer, encoding: 'utf8' });
    const metadata = {
      packageVersion: packed.version,
      packageSha256: crypto.createHash('sha256').update(fs.readFileSync(tarball)).digest('hex'),
      packageIntegrity: packed.integrity,
      skillsSha256: Object.fromEntries(['netframe-usage', 'netframe-theming', 'netframe-interactive'].map((name) => [name,
        crypto.createHash('sha256').update(fs.readFileSync(path.join(consumer, 'node_modules/netframe/skills', name, 'SKILL.md'))).digest('hex'),
      ])),
    };
    // Preserve the exact supplied package, not merely its pre-release version.
    fs.copyFileSync(tarball, path.join(ARTIFACTS, `${metadata.packageSha256}.tgz`));
    return { consumer, metadata };
  } catch (error) {
    fs.rmSync(consumer, { recursive: true, force: true });
    throw error;
  }
}
