import {createRemoteJWKSet,jwtVerify} from 'jose';
const keys=createRemoteJWKSet(new URL('https://token.actions.githubusercontent.com/.well-known/jwks'),{timeoutDuration:5000});
export const WORKER_AUDIENCE='myfeed-news-worker';
export function validWorkerClaims(payload){return payload.repository_id==='1474473416'&&String(payload.repository).toLowerCase()==='dexterchhoria/myfeed'&&payload.ref==='refs/heads/main'&&String(payload.workflow_ref).toLowerCase()==='dexterchhoria/myfeed/.github/workflows/prepare-news.yml@refs/heads/main'&&['schedule','workflow_dispatch'].includes(payload.event_name);}
export async function authorizeNewsWorker(authorization,keySet=keys){if(!authorization?.startsWith('Bearer '))return false;try{const {payload}=await jwtVerify(authorization.slice(7),keySet,{issuer:'https://token.actions.githubusercontent.com',audience:WORKER_AUDIENCE,algorithms:['RS256'],maxTokenAge:'10m',clockTolerance:10});return validWorkerClaims(payload);}catch{return false;}}
