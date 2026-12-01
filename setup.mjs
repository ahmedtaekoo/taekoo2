import {DatabaseSync} from 'node:sqlite';
import {copyFileSync,existsSync,mkdirSync,constants} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes,scryptSync} from 'node:crypto';
import {createInterface} from 'node:readline';
import {Writable} from 'node:stream';
import {createScheduledBackup} from './backup-database.mjs';
const root=dirname(fileURLToPath(import.meta.url)),data=resolve(process.env.ERP_DATA_DIR||join(root,'data')),database=resolve(process.env.ERP_DB||join(data,'erp.sqlite')),backups=resolve(process.env.ERP_BACKUP_DIR||join(root,'backups'));
if(Number(process.versions.node.split('.')[0])<24)throw Error('Node.js 24 or newer is required.');
if(existsSync(database))throw Error('A database already exists at '+database+'. Setup will not overwrite it.');
let muted=false;
const output=new Writable({write(chunk,encoding,done){if(!muted)process.stdout.write(chunk,encoding);done();}});output.isTTY=process.stdout.isTTY;
const rl=createInterface({input:process.stdin,output,terminal:Boolean(process.stdin.isTTY&&process.stdout.isTTY)}),input=rl[Symbol.asyncIterator]();
async function ask(prompt,secret=false){process.stdout.write(prompt);muted=secret;const answer=await input.next();muted=false;if(secret&&process.stdin.isTTY)process.stdout.write('\n');if(answer.done)throw Error('Setup cancelled: input ended.');return answer.value;}
try{
 const name=(await ask('Company name [AK]: ')).trim()||'AK';if(name.length>100)throw Error('Company name must be at most 100 characters.');
 const password=await ask('Choose admin password (12+ characters): ',true),confirmation=await ask('Confirm admin password: ',true);
 if(password.length<12||password.length>200||password!==confirmation)throw Error('Passwords must match and contain 12 to 200 characters.');
 mkdirSync(dirname(database),{recursive:true,mode:0o700});mkdirSync(data,{recursive:true,mode:0o700});mkdirSync(backups,{recursive:true,mode:0o700});
 copyFileSync(join(root,'seed','empty-company.sqlite'),database,constants.COPYFILE_EXCL);
 const db=new DatabaseSync(database);try{db.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE');if(db.prepare('SELECT COUNT(*) n FROM users').get().n!==1)throw Error('Unexpected seed user accounts');const salt=randomBytes(16).toString('hex'),hash='scrypt-v2$'+salt+'$'+scryptSync(password,salt,64).toString('hex');db.prepare('UPDATE users SET password=?,must_change_password=0 WHERE id=1').run(hash);db.prepare('UPDATE shop_settings SET name=? WHERE id=1').run(name);db.exec('COMMIT');if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Database integrity failed');}finally{db.close();}
 await createScheduledBackup({databasePath:database,backupDirectory:backups,retentionDays:30});
 console.log('\nSetup complete. Admin account: 1 (المدير). Password was not printed.');console.log('Database: '+database);console.log('Backups: '+backups);console.log('Run: node start-web.mjs. The server activation page will show its device code.');
}finally{muted=false;rl.close();}
