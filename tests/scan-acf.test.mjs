import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const scanner = path.resolve(__dirname, '../skills/wp-acf-to-blocks/scripts/scan-acf.mjs');

function runScannerWithFixture(filename, content) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp-acf-test-'));
  try {
    fs.writeFileSync(path.join(dir, filename), content, 'utf8');
    const stdout = execFileSync(process.execPath, [scanner, dir, '--json'], { encoding: 'utf8' });
    return JSON.parse(stdout);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('negative fixture: imported non-ACF function named get_field in namespaced PHP is ignored', () => {
  const result = runScannerWithFixture('namespaced-import.php', `<?php
namespace App\\Templates;

use function App\\Helpers\\get_field;

echo get_field('title');
`);
  assert.equal(result.scanned, 1);
  assert.equal(result.matched, 0);
  assert.equal(result.callCount, 0);
});

test('negative fixture: aliased and grouped use function imports do not trigger ACF matches', () => {
  const result = runScannerWithFixture('grouped-import.php', `<?php
namespace App\\Theme;

use function App\\Meta\\{get_field, read_row as have_rows};
use function Other\\Pkg\\render_val as the_field;

if (have_rows('items')) {
    echo get_field('title');
    the_field('subtitle');
}
`);
  assert.equal(result.matched, 0);
  assert.equal(result.callCount, 0);
});

test('negative fixture: namespace-local function get_field shadows global ACF', () => {
  const result = runScannerWithFixture('local-fn.php', `<?php
namespace App\\Local;

function get_field(string $name): string {
    return $name;
}

echo get_field('demo');
`);
  assert.equal(result.matched, 0);
  assert.equal(result.callCount, 0);
});

test('negative fixture: unconditional namespace-level function get_field declared AFTER call shadows global ACF', () => {
  const result = runScannerWithFixture('hoisted-local-fn.php', `<?php
namespace App\\Local;

echo get_field('demo');

function get_field(string $name): string {
    return $name;
}
`);
  assert.equal(result.matched, 0);
  assert.equal(result.callCount, 0);
});

test('positive fixture: class method named get_field in namespace does not shadow subsequent free get_field() call', () => {
  const result = runScannerWithFixture('class-method-not-shadowing.php', `<?php
namespace App\\Theme;

class FieldWrapper {
    public function get_field(string $name): string {
        return $name;
    }
}

echo get_field('title');
`);
  assert.equal(result.matched, 1);
  assert.equal(result.callCount, 1);
  assert.deepEqual(result.files[0].fields, { title: 1 });
});

test('positive fixture: explicit global \\get_field() inside namespaced file is still detected', () => {
  const result = runScannerWithFixture('mixed-global.php', `<?php
namespace App\\Templates;

use function App\\Helpers\\the_field;

the_field('ignored');
echo \\get_field('hero_title');
`);
  assert.equal(result.matched, 1);
  assert.equal(result.callCount, 1);
  assert.deepEqual(result.files[0].fields, { hero_title: 1 });
});

test('positive fixture: global use function get_field; is detected as ACF', () => {
  const result = runScannerWithFixture('global-use.php', `<?php
namespace App\\Templates;

use function get_field;

echo get_field('hero_title');
`);
  assert.equal(result.matched, 1);
  assert.equal(result.callCount, 1);
  assert.deepEqual(result.files[0].fields, { hero_title: 1 });
});

test('positive fixture: classic template repeater calls are inventoried', () => {
  const result = runScannerWithFixture('repeater.php', `<?php
if (have_rows('slides')) {
    while (have_rows('slides')) {
        the_row();
        echo get_sub_field('caption');
    }
}
`);
  assert.equal(result.matched, 1);
  assert.equal(result.callCount, 3);
  assert.equal(result.files[0].complexity, 'Moderate (Repeater)');
});
