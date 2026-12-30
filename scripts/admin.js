import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { openDatabase } from '../database/database.js';
import { setupAdmin } from '../routes/auth.js';

let hidden = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!hidden) process.stdout.write(chunk, encoding);
    done();
  }
});
const rl = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
rl.on('SIGINT', () => process.exit(1));
// Some Windows pseudo-terminals do not allow restoring console mode on exit.
let closing = false;
rl.on('error', error => {
  if (closing && error.syscall === 'setRawMode' && error.code === 'EPERM') process.exit(process.exitCode ?? 0);
  throw error;
});
async function secret(prompt) {
  process.stdout.write(prompt);
  hidden = true;
  const value = await rl.question('');
  hidden = false;
  process.stdout.write('\n');
  return value;
}
try {
  if (!process.stdin.isTTY) throw new Error('Bu komutu etkileşimli bir terminalde çalıştırın.');
  const reset = process.argv.includes('--reset');
  console.log(reset ? 'Yönetici parolasını değiştir' : 'Yeni yönetici oluştur');
  const name = (await rl.question('Kullanıcı adı: ')).trim();
  const password = await secret('Parola (14–128 karakter, ekranda görünmez): ');
  if (password !== await secret('Parolayı tekrarlayın: ')) throw new Error('Parolalar eşleşmedi.');
  const db = openDatabase();
  try { await setupAdmin(db, name, password, reset); }
  finally { db.close(); }
  console.log('İşlem tamamlandı. /admin adresinden giriş yapabilirsiniz.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  closing = true;
  rl.close();
  process.stdin.unref?.();
}
