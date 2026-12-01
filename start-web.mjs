import {existsSync} from 'node:fs';import {dirname,join,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
if(Number(process.versions.node.split('.')[0])<24)throw Error('Install Node.js 24 or newer first.');
const root=dirname(fileURLToPath(import.meta.url));
process.env.NODE_ENV||='development';process.env.ERP_DATA_DIR||=join(root,'data');process.env.ERP_DB||=join(process.env.ERP_DATA_DIR,'erp.sqlite');process.env.ERP_BACKUP_DIR||=join(root,'backups');process.env.ERP_HOST||='127.0.0.1';process.env.ERP_PORT||='4173';process.env.ERP_SQLITE_WAL||='1';
if(!existsSync(resolve(process.env.ERP_DB)))throw Error('Run node setup.mjs first to create your empty company and admin password.');
await import('./server.mjs');
