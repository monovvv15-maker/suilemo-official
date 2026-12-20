import fs from 'node:fs';
import {releaseCatalog} from './release.mjs';
const read=f=>JSON.parse(fs.readFileSync(f));
const now=Date.now(),file='public/music.json',plan=read('plan.json');
const {catalog,status}=await releaseCatalog(plan,read(file),now);
console.log(status);
if(status.due!==status.confirmed.length)throw Error('Incomplete confirmation. Keep last deployment.');
fs.writeFileSync(file,JSON.stringify(catalog,null,2));
