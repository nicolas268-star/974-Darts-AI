import {authorizeAdminApi} from '@/lib/auth/session';
import {clubs,summarize} from '@/lib/voc/model';
import {campaignId,readResponses} from '@/lib/voc/storage';
export const dynamic='force-dynamic';
const headers={'cache-control':'private, no-store'};
export async function GET(request:Request){const authorization=await authorizeAdminApi();if(!authorization.ok){authorization.response.headers.set('cache-control','private, no-store');return authorization.response;}if(authorization.auth.demo)return Response.json({error:'Données réelles indisponibles en démonstration.'},{status:403,headers});const campaign=campaignId();if(!campaign)return Response.json({error:'Campagne non configurée.'},{status:503,headers});const club=new URL(request.url).searchParams.get('club')||undefined;if(club&&!clubs.some(x=>x===club))return Response.json({error:'Filtre invalide.'},{status:400,headers});try{const data=summarize(await readResponses(campaign,club));return Response.json({campaign,open:process.env.VOC_CAMPAIGN_OPEN==='true',suppressed:!!club&&data.count<5,summary:club&&data.count<5?null:data},{headers});}catch{return Response.json({error:'Données indisponibles.'},{status:503,headers});}}
