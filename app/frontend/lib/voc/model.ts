export const campaignVersion = 1;
export const clubs = ['Papangue Darts Club','Tampon Darts Club','3B Darts Club','Kaz A Darts','Autre club','Joueur indépendant','Je préfère ne pas répondre'] as const;
export const experience = ['Moins d’un an','1 à 3 ans','Plus de 3 à 5 ans','Plus de 5 ans','Je préfère ne pas répondre'] as const;
export const awareness = ['Oui, je l’utilise','Oui, mais je ne l’utilise pas','Non'] as const;
export const frequencies = ['Tous les jours','Plusieurs fois par semaine','Après les compétitions','Occasionnellement','Jamais'] as const;
export const devices = ['Smartphone','Tablette','Ordinateur'] as const;
export const barriers = ['Je ne connaissais pas son existence','Je manque de temps','Je préfère utiliser Nakka','Je trouve mes informations ailleurs','Les fonctionnalités ne correspondent pas à mes besoins','Je rencontre des difficultés de navigation','Autre','Aucune difficulté particulière'] as const;
export const satisfaction = ['Design du site','Facilité de navigation','Fiabilité des données','Rapidité de mise à jour des résultats','Lisibilité des statistiques','Utilisation sur smartphone','Utilité globale du site'] as const;
export const benefits = ['Comprendre mes performances','Identifier mes axes de progression','Suivre mon évolution','Me comparer aux autres joueurs','Suivre la vie des clubs','Rester motivé'] as const;
export const features = ['Résultats des interclubs','Classements des équipes','Statistiques individuelles','Classement individuel','Classement MVP','180 et meilleurs finishes','Player Card','Tournois et BDC','Calendrier','Jeux et entraînements','Cours théoriques','974Darts TV','Aucune actuellement'] as const;
export const priorities = ['Application mobile dédiée','Notifications personnalisées','Actualisation plus rapide des résultats','Recommandations d’entraînement adaptées à mes statistiques','Conseils personnalisés par intelligence artificielle','Défis entre joueurs et entre clubs','Organisation de compétitions en ligne','Meilleure personnalisation de mon espace joueur','Davantage de contenus pédagogiques','Un espace privé dédié aux capitaines d’équipe pour faciliter la préparation, la gestion et le suivi des rencontres officielles','Autre / à préciser','Aucune amélioration particulière'] as const;
export const captainRoles = ['Oui, actuellement','Non','Je préfère ne pas répondre'] as const;
export const captainNeeds = ['Préparation des compositions d’équipe','Analyse des performances des adversaires','Préparation des rencontres interclubs','Gestion des disponibilités des joueurs','Échange de données entre Nakka et 974Darts','Validation et suivi des résultats','Communication avec les joueurs','Autre / à préciser à la question 12','Aucun besoin particulier'] as const;
export const costEstimates = ['De 0 € à moins de 30 €','De 30 € à moins de 50 €','De 50 € à moins de 100 €','De 100 € à moins de 250 €','De 250 € à moins de 500 €','De 500 € à moins de 1 000 €','De 1 000 € à moins de 2 000 €','2 000 € ou plus','Je ne sais pas','Je préfère ne pas répondre'] as const;
export type Rating = number | null;
export type Answers = {club:string; experience:string; captainRole:string; captainNeeds:string[]; awareness:string; frequency:string; device:string; barriers:string[]; satisfaction:Record<string,Rating>; features:string[]; benefits:Record<string,Rating>; priorities:string[]; difficulty:string; change:string; nps:Rating; comment:string; costEstimate:string};
export const emptyAnswers: Answers = {club:'',experience:'',captainRole:'',captainNeeds:[],awareness:'',frequency:'',device:'',barriers:[],satisfaction:{},features:[],benefits:{},priorities:[],difficulty:'',change:'',nps:null,comment:'',costEstimate:''};
export function isCaptain(a:Pick<Answers,'captainRole'>){return a.captainRole===captainRoles[0];}
export function isUser(a: Pick<Answers,'awareness'>){return a.awareness===awareness[0];}
export function needsBarriers(a:Pick<Answers,'awareness'|'frequency'>){return !isUser(a)||a.frequency===frequencies[3]||a.frequency===frequencies[4];}
export function normalize(a:Answers):Answers {return {...a,captainNeeds:isCaptain(a)?a.captainNeeds:[],frequency:isUser(a)?a.frequency:frequencies[4],device:isUser(a)?a.device:'',barriers:needsBarriers(a)?a.barriers:[],satisfaction:isUser(a)?a.satisfaction:{},features:isUser(a)?a.features:[],benefits:isUser(a)?a.benefits:{},difficulty:isUser(a)?a.difficulty.trim():'',nps:isUser(a)?a.nps:null,change:a.change.trim(),comment:a.comment.trim()};}
const member=(v:unknown, options:readonly string[])=>typeof v==='string'&&options.includes(v);
const choices=(v:unknown,opts:readonly string[],max:number,exclusive?:string)=>Array.isArray(v)&&v.length<=max&&new Set(v).size===v.length&&v.every(x=>member(x,opts))&&(!exclusive||!v.includes(exclusive)||v.length===1);
const object=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
const ratings=(o:unknown,opts:readonly string[])=>object(o)&&Object.keys(o).length===opts.length&&opts.every(k=>Object.hasOwn(o,k)&&(o[k]===null||(Number.isInteger(o[k])&&Number(o[k])>=1&&Number(o[k])<=5)));
const text=(v:unknown)=>typeof v==='string'&&v.length<=500;
export function validateAnswers(input:unknown): Answers | null {
  if(!object(input)||Object.keys(input).some(k=>!Object.hasOwn(emptyAnswers,k)))return null;
  const a=input as Answers;
  if(!member(a.club,clubs)||!member(a.experience,experience)||!member(a.captainRole,captainRoles)||!member(a.awareness,awareness)||!member(a.frequency,frequencies)||!text(a.difficulty)||!text(a.change)||!text(a.comment)||!member(a.costEstimate,costEstimates))return null;
  if(!choices(a.priorities,priorities,3,priorities[priorities.length-1])||!a.priorities.length)return null;
  if(!choices(a.captainNeeds,captainNeeds,3,captainNeeds[captainNeeds.length-1])||(isCaptain(a)?!a.captainNeeds.length:a.captainNeeds.length!==0))return null;
  if(isUser(a)){
    if(a.frequency===frequencies[4]||!member(a.device,devices)||!ratings(a.satisfaction,satisfaction)||!ratings(a.benefits,benefits)||!choices(a.features,features,3,features[12])||!a.features.length||!(a.nps===null||(Number.isInteger(a.nps)&&a.nps>=0&&a.nps<=10)))return null;
  } else if(a.frequency!==frequencies[4]||a.device!==''||!object(a.satisfaction)||Object.keys(a.satisfaction).length||!object(a.benefits)||Object.keys(a.benefits).length||!Array.isArray(a.features)||a.features.length||a.difficulty!==''||a.nps!==null)return null;
  if(!choices(a.barriers,barriers,barriers.length,barriers[7])||(!needsBarriers(a)&&a.barriers.length!==0))return null;
  return normalize(a);
}
export const steps = ['Votre profil','Votre utilisation','Votre expérience','Vos attentes','Recommandation'] as const;
export function visibleSteps(a:Answers){return isUser(a)?[0,1,2,3,4]:[0,1,3,4];}
export function stepError(step:number,a:Answers){
  if(step===0&&(!a.club||!a.experience||!member(a.captainRole,captainRoles)))return 'Veuillez sélectionner une réponse pour chaque question de profil.';
  if(step===1&&(!a.awareness||(isUser(a)&&(!a.frequency||a.frequency===frequencies[4]||!a.device))))return 'Veuillez compléter les questions affichées.';
  if(step===2&&(!ratings(a.satisfaction,satisfaction)||!ratings(a.benefits,benefits)||!a.features.length))return 'Merci de noter chaque critère (sans avis possible) et de sélectionner vos fonctionnalités.';
  if(step===3&&!a.priorities.length)return 'Sélectionnez au moins une priorité (ou aucune amélioration particulière).';
  if(step===3&&isCaptain(a)&&(!a.captainNeeds.length||!choices(a.captainNeeds,captainNeeds,3,captainNeeds[captainNeeds.length-1])))return 'Sélectionnez jusqu’à trois tâches de capitaine, ou aucun besoin particulier.';
  if(step===4&&!member(a.costEstimate,costEstimates))return 'Sélectionnez une estimation du coût mensuel, ou « Je ne sais pas » / « Je préfère ne pas répondre ».';
  return '';
}
export type ResponseRow={submitted_day:string;answers:Answers};
function percent(n:number,d:number){return d?Math.round(100*n/d):null;}
export function summarize(rows:ResponseRow[]){
  const a=rows.map(r=>r.answers), users=a.filter(isUser), nps=users.map(x=>x.nps).filter((x):x is number=>x!==null), overall=users.map(x=>x.satisfaction[satisfaction[6]]).filter((x):x is number=>typeof x==='number');
  const countChoices=(opts:readonly string[], selected:Answers[],key:'features'|'priorities'|'barriers'|'captainNeeds')=>opts.map(label=>({label,count:selected.filter(x=>x[key].includes(label)).length,percent:percent(selected.filter(x=>x[key].includes(label)).length,selected.length),base:selected.length})).sort((x,y)=>y.count-x.count);
  const rateRows=(opts:readonly string[], key:'satisfaction'|'benefits')=>opts.map(label=>{const values=users.map(x=>x[key][label]).filter((x):x is number=>typeof x==='number');return {label,base:values.length,mean:values.length?Math.round(values.reduce((s,v)=>s+v,0)/values.length*10)/10:null,positive:percent(values.filter(v=>v>=4).length,values.length)};});
  const p=nps.filter(x=>x>=9).length,d=nps.filter(x=>x<=6).length;
  const captains=a.filter(isCaptain);
  const eligibleBarriers=a.filter(needsBarriers).filter(x=>x.barriers.length);
  const distribution=(opts:readonly string[],people:Answers[],key:'club'|'experience'|'frequency'|'device'|'costEstimate')=>opts.map(label=>({label,count:people.filter(x=>x[key]===label).length,percent:percent(people.filter(x=>x[key]===label).length,people.length),base:people.length}));
  return {captainSummary:captains.length>=5?{count:captains.length,needs:countChoices(captainNeeds,captains,'captainNeeds')}:null,count:a.length, users:users.length, awareness:percent(a.filter(x=>x.awareness!==awareness[2]).length,a.length), adoption:percent(users.length,a.length), csat:percent(overall.filter(x=>x>=4).length,overall.length),csatBase:overall.length,nps:nps.length?Math.round(100*(p-d)/nps.length):null,npsBase:nps.length,promoters:p,passives:nps.length-p-d,detractors:d,features:countChoices(features,users,'features'),priorities:countChoices(priorities,a,'priorities'),barriers:countChoices(barriers,eligibleBarriers,'barriers'),satisfaction:rateRows(satisfaction,'satisfaction'),benefits:rateRows(benefits,'benefits'),clubs:distribution(clubs,a,'club'),experience:distribution(experience,a,'experience'),frequency:distribution(frequencies,a,'frequency'),devices:distribution(devices,users,'device'),costEstimate:distribution(costEstimates,a,'costEstimate'),costKnownBase:a.filter(x=>costEstimates.slice(0,-2).some(v=>v===x.costEstimate)).length,verb_atim:a.length>=5?a.flatMap(x=>[['Difficulté',x.difficulty],['Amélioration souhaitée',x.change],['Commentaire',x.comment]].filter(([,value])=>Boolean(value)).map(([label,value])=>({label,value}))):[]};
}
