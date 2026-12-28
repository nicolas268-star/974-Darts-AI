import {createHash,randomBytes} from 'node:crypto';
import {campaignVersion,validateAnswers} from '@/lib/voc/model';
import {campaignId,insertResponse} from '@/lib/voc/storage';
export const runtime='nodejs';
const secret=randomBytes(32).toString('hex');
const buckets=new Map<string,{count:number;until:number}>();
const bodyLimit=16384;
const headers={'cache-control':'no-store'};
function response(status:number,error:string){return Response.json({error},{status,headers});}
function allowRate(request:Request){const now=Date.now();for(const [key,value] of buckets){if(value.until<=now)buckets.delete(key);}const peer=request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim().slice(0,128)||'unknown';const key=createHash('sha256').update(secret+peer).digest('hex');for(const [id,max] of [['global',120],[key,12]] as const){const v=buckets.get(id)||{count:0,until:now+60_000};if(v.count>=max)return false;v.count++;buckets.set(id,v);}return true;}
async function boundedJSON(request:Request){const length=Number(request.headers.get('content-length'));if(length>bodyLimit)throw new Error('too large');const reader=request.body?.getReader();if(!reader)throw new Error('missing body');let size=0;const chunks:Uint8Array[]=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>bodyLimit){await reader.cancel();throw new Error('too large');}chunks.push(value);}return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;}
export async function POST(request:Request){
 const campaign=campaignId();if(process.env.VOC_CAMPAIGN_OPEN!=='true'||!campaign)return response(403,'Campagne fermée.');
 const origin=request.headers.get('origin');const expected=process.env.NEXT_PUBLIC_SITE_URL||new URL(request.url).origin;if(!origin||origin!==new URL(expected).origin)return response(403,'Origine refusée.');
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return response(415,'Format invalide.');
 if(!allowRate(request))return response(429,'Trop de tentatives.');
 let value:unknown;try{value=await boundedJSON(request);}catch{return response(400,'Requête invalide.');}
 if(!value||typeof value!=='object'||Array.isArray(value))return response(400,'Réponses invalides.');
 const v=value as Record<string,unknown>;if(Object.keys(v).some(k=>!['id','campaign','version','answers','website'].includes(k))||v.campaign!==campaign||v.version!==campaignVersion||typeof v.id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v.id)||v.website!=='')return response(400,'Réponses invalides.');
 const answers=validateAnswers(v.answers);if(!answers)return response(400,'Réponses invalides.');
 try{await insertResponse(campaign,v.id,answers);return Response.json({ok:true},{status:201,headers});}catch{return response(503,'Enregistrement indisponible.');}
}
