// NetFrame — fresh, context-isolated consumer skill generation trials
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { prepareConsumer, REPO } from './prepare.mjs';

const [run, model = 'openai/gpt-6.1-sol', only] = process.argv.slice(2);
if (!run || !/^[a-z0-9-]+$/.test(run)) throw new Error('Usage: node evaluations/themes/generate.mjs <new-run-name> [provider/model] [task-id]');
const root = path.join(REPO, 'evaluations/themes');
const tasks = JSON.parse(fs.readFileSync(path.join(root, 'tasks.json'), 'utf8'));
const selected = tasks.tasks.filter((task) => !only || task.id === only);
if (!selected.length) throw new Error('Unknown task');
const directory = path.join(root, 'runs', run);
fs.mkdirSync(directory, { recursive: true });
const { consumer, metadata } = prepareConsumer();
try {
  for (const task of selected) {
    const out = path.join(directory, task.id);
    if (fs.existsSync(out)) throw new Error(`Refusing to overwrite original trial: ${out}`);
    fs.mkdirSync(out);
    const skill = (name, file) => `@${path.join(consumer, 'node_modules/netframe/skills', name, file)}`;
    const refs = [
      skill('netframe-usage', 'SKILL.md'), skill('netframe-usage', 'references/classes.md'),
      skill('netframe-theming', 'SKILL.md'), skill('netframe-theming', 'references/tokens.md'),
      skill('netframe-interactive', 'SKILL.md'), skill('netframe-interactive', 'references/patterns.md'),
    ];
    const prompt = `${tasks.shared}\n\nTask ${tasks.version}/${task.id}: ${task.prompt}`;
    fs.writeFileSync(path.join(out, 'prompt.txt'), prompt + '\n');
    const args = ['--print', '--mode', 'json', '--model', model, '--thinking', 'low', '--no-session', '--no-context-files',
      '--no-extensions', '--no-mcp', '--no-skills', '--no-prompt-templates', '--no-themes', '--no-tools', '--offline', ...refs, prompt];
    const result = spawnSync('pi', args, { cwd: consumer, encoding: 'utf8', timeout: 240_000, maxBuffer: 16 * 1024 * 1024 });
    fs.writeFileSync(path.join(out, 'raw.jsonl'), result.stdout ?? '');
    fs.writeFileSync(path.join(out, 'stderr.txt'), result.stderr ?? '');
    const events = (result.stdout ?? '').split('\n').filter((line) => line.startsWith('{')).flatMap((line) => {
      try { return [JSON.parse(line)]; } catch { return []; }
    });
    const messages = events.filter((event) => event.type === 'message_end' && event.message?.role === 'assistant').map((event) => event.message);
    const last = messages.at(-1);
    // Retain the original result exactly. Do not strip fences or repair markup
    // and then report the original generation as passing.
    const html = last?.content?.filter((block) => block.type === 'text').map((block) => block.text).join('\n') ?? '';
    fs.writeFileSync(path.join(out, 'index.html'), html);
    const record = { taskVersion: tasks.version, task: task.id, prompt, suppliedReferences: refs.map((ref) => ref.split('/node_modules/')[1]),
      ...metadata, requestedModel: model, actualModel: last?.model ?? null, provider: last?.provider ?? null,
      exitStatus: result.status, stopReason: last?.stopReason ?? null,
      error: result.error?.message ?? last?.errorMessage ?? null,
      generationStatus: result.status === 0 && html && last?.stopReason !== 'error' ? 'produced-output' : 'failed', generatedAt: new Date().toISOString(), outputBytes: Buffer.byteLength(html),
      evaluation: 'not-run', note: 'Fresh isolated generation; no project context, tool access or human repairs. Existing files are never overwritten.' };
    fs.writeFileSync(path.join(out, 'generation.json'), JSON.stringify(record, null, 2) + '\n');
    console.log(`${task.id}: process exit ${result.status}; ${record.outputBytes} output bytes; model ${record.actualModel}`);
  }
} finally {
  fs.rmSync(consumer, { recursive: true, force: true });
}
