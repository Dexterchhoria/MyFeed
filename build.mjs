import {cp,mkdir} from 'node:fs/promises';
import {build} from 'esbuild';
await mkdir('build',{recursive:true});
await cp('dist','build',{recursive:true});
await build({entryPoints:['dist/app.js'],bundle:true,format:'esm',outfile:'build/app.js',minify:true,target:['es2022']});
console.log('Built MyFeed print-media reader.');
