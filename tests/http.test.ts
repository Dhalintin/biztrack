import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readJSON} from '../lib/http';
const req=(body:string,type='application/json')=>new Request('http://localhost/api/test',{method:'POST',headers:{'content-type':type},body});
test('bounded JSON reader accepts valid JSON and rejects content-type or malformed input',async()=>{assert.deepEqual(await readJSON(req('{"ok":true}')),{ok:true});await assert.rejects(()=>readJSON(req('{}','text/plain')),/JSON content/);await assert.rejects(()=>readJSON(req('{broken')))});
test('bounded JSON reader rejects oversized streams before JSON parsing',async()=>{await assert.rejects(()=>readJSON(req(JSON.stringify({value:'x'.repeat(1000)})),100),/too large/)});
import {checkOrigin} from '../lib/auth';
test('origin validation supports Next.js bind addresses while rejecting other sites',()=>{assert.doesNotThrow(()=>checkOrigin(new Request('http://0.0.0.0:3000/api/test',{headers:{host:'localhost:3000',origin:'http://localhost:3000'}})));assert.throws(()=>checkOrigin(new Request('http://0.0.0.0:3000/api/test',{headers:{host:'localhost:3000',origin:'https://attacker.example'}})),/Invalid request origin/)});
