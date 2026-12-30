import { randomBytes } from 'node:crypto';
import { mkdtempSync, unlinkSync, rmdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { openDatabase } from '../database/database.js';
import { setupAdmin } from '../routes/auth.js';
import { createApp } from '../server.js';

export async function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'tulip-test-'));
  const db = openDatabase(dir);
  const user = { username: 'tester', password: randomBytes(20).toString('hex') };
  await setupAdmin(db, user.username, user.password);
  const server = createApp(db).listen(0, '127.0.0.1');
  await once(server,'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  return {
    db, user, base, dir,
    async close() {
      await new Promise(resolve => server.close(resolve));
      db.close();
      for (const ext of ['', '-shm','-wal']) {
        const file = join(dir, 'tulip.sqlite' + ext);
        if (existsSync(file)) unlinkSync(file);
      }
      rmdirSync(dir);
    }
  };
}
