import {rm,lstat} from 'node:fs/promises';
import path from 'node:path';
const project=process.cwd();
const root=path.resolve(project,'.next','standalone');
if(path.relative(project,root)!==path.join('.next','standalone'))throw new Error('Unexpected build path');
for(const name of ['.data','.npm-cache','.qa','.env','.env.local','.env.production']){
 const target=path.resolve(root,name);
 if(path.dirname(target)!==root)throw new Error('Unsafe build cleanup target');
 try{await lstat(target);await rm(target,{recursive:true,force:true});console.log('Excluded local artifact from release: '+name)}catch(e){if(e.code!=='ENOENT')throw e}
}
