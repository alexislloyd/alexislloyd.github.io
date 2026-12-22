// The poem maker, shared by all three designs. It knows nothing about the page.
const ABOUT={
 'Anything':null,
 'Music':/music|song|sing|hum|piano|guitar|violin|drum|organ|orchestra|melod|trumpet|tune|choir|chant|horn/,
 'Weather and water':/\b(wind(?!s? (down|up))s?|windy|rain\w*|thunder(?!ing (foot|app|hoof))\w*|storm\w*|water\w*|waves?|splash\w*|drip\w*|ocean|sea|river|stream|lightning|breeze|ice|snow)\b/,
 'Animals':/\b(dogs?|cats?|birds?|horses?|bark(s|ing)|crows?|owls?|insects?|crickets?|wolf|wolves|neigh\w*|whinn\w+|caw\w*|fly|flies|bees?|cows?|cattle|sheep|goats?|pigs?|roosters?|chickens?|ducks?|geese|frogs?|gulls?|seagulls?|pigeons?|ravens?|coyotes?|lions?|bears?|monkeys?|elephants?|snakes?|rats?|mice|animals?|meow\w*|hooves)\b/,
 'Doors and rooms':/\b(doors?|doorbell|doorknob|knock\w*|lock\w*|unlock\w*|windows?|floor\w*|creak\w*|stairs?|footsteps?|keys?|elevator|clock|drawers?|curtains?|gate|hinges|latch\w*)\b/,
 'Machines':/engine|phone|car\b|siren|beep|horn|train|motor|helicopter|plane|machine|alarm|radio|computer|static|click|truck|tires|brake/,
 'Bodies':/breath|sigh|sob|cry|cries|laugh|gasp|heart|cough|sniff|moan|groan|pant|kiss|chuckl|whimper|yawn|snor|scream/};
const STAGE={
 begin:/^(?!.*(fire|scream|sob|cry)).*\b(begins?|starts?|starting|opens|opening|approach\w*|wakes|turns on|powers? (on|up)|arriv\w+|dials|unlock\w*|intro|dawn|rooster)\b/,
 calm:/\b(soft|softly|gentle|gently|quiet|quietly|faint|faintly|birds?|chirping|humming|hums|breathing|footsteps|crickets|ticking|wind blow\w*|murmur\w*|whisper\w*|rustl\w+|lapping|purr\w*)\b/,
 rise:/\b(builds?|building|intensif\w+|swell\w*|louder|grow\w*|rising|rises|tense|suspenseful|ominous|dramatic|faster|rapid\w*|rumbl\w+|panting|pounding|accelerat\w+|revving|creak\w*)\b/,
 peak:/\b(scream\w*|explo\w+|crash\w*|shatter\w*|gunshots?|gunfire|roar\w*|shriek\w*|thunder\w*|slam\w*|blar\w+|yell\w*|smash\w*|climax\w*|cheering)\b/,
 fall:/\b(distance|distant|distantly|sobb?\w*|sighs?|sighing|weakly|exhales|echo\w*|recedes?|receding|departs?|departing|slows|slowly|sniffl\w+|panting softly|whimper\w*)\b/,
 end:/\b(fades?|fading|stops|ends|ceases?|silence|dies|closes|hangs up|turns off|powers down|flatline\w*|goes dead|disconnect\w*|click off|clicks off|subsides?)\b/};
const DULL=new Set('and the a an of in on at to over from with his her their its as by for is then off out up down into through all other sound sounds noise noises playing plays continues continue continuing indistinct indistinctly'.split(' '));
// Words too plain to build a refrain on.
const WEAK=new Set('being who what that this has have are was can not one two both several some each other another someone something heard very more after before while against around across toward towards along behind under onto near nearby are getting going coming goes comes makes making long short loud loudly soft softly quiet quietly begins starts stops continues'.split(' '));
const stem=w=>w.slice(0,4);
const words=t=>t.match(/[a-z']{3,}/g)||[];
const NAMES={a:'arc',r:'repetition',h:'haiku'};
let all=[],plain=[],byWord=new Map,poem=[],form='a',word='',last=[];const held=new Set;
const FORMS={
 h(p){return[5,7,5].map(n=>p.filter(c=>c.s===n))},
 a(p,n){const plan={5:['begin','calm','rise','peak','end'],6:['begin','calm','rise','peak','fall','end'],7:['begin','calm','rise','rise','peak','fall','end']}[n]||['begin','calm','rise','peak','fall','end'];
  const other={begin:'end',end:'begin',calm:'peak',peak:'calm'};
  return plan.map(k=>p.filter(c=>STAGE[k].test(c.t)&&!(other[k]&&STAGE[other[k]].test(c.t))))},
 r(p,n,keep){
  if(!keep){const m=new Map;for(const c of p)for(const w of new Set(words(c.t)))if(!DULL.has(w)&&!WEAK.has(w))m.set(w,(m.get(w)||0)+1);
   const ok=[...m].filter(([w,k])=>k>=n+6&&w!==word).map(([w])=>w);word=ok[Math.random()*ok.length|0]||word}
  // A refrain: the word opens the poem, returns once in the middle and closes it. Other sounds come between.
  const s=p.filter(c=>words(c.t).includes(word)),full=s.filter(c=>words(c.t).some(w=>w!==word&&!DULL.has(w))),turns=[0,n>6?3:2,n-1];
  const rest=p.filter(c=>{const k=c.t.split(' ').length;return k>2&&k<8&&!words(c.t).includes(word)});
  return Array.from({length:n},(_,k)=>turns.includes(k)?full.length>7?full:s:rest)}
};
const where=c=>[c.show,c.ep,!c.ep&&c.y].filter(Boolean).join(', ');
// want: '' for any form, or a, r, h. about: a key of ABOUT. on: a word the poem must hold.
function compose(want='',about='Anything',on=''){
 const keep=held.size>0&&!on;
 const has=c=>words(c.t).includes(on);let slots;
 if(on){held.clear();
  // Any structure with room for the word, but never the same one three times running.
  const can=['r',...'ah'].filter(f=>f==='r'||FORMS[f](plain,5).some(s=>s.some(has))),free=can.filter(f=>!(last[0]===f&&last[1]===f)),from=free.length?free:can;
  form=from[Math.random()*from.length|0];last=[form,...last].slice(0,2);if(form==='r')word=on}
 else if(!keep||(want&&want!==form)){let f=want;if(!f)do f='arh'[Math.random()*3|0];while(last[0]===f&&last[1]===f);form=f;last=[f,...last].slice(0,2)}
 const same=keep&&poem.length&&(form==='h'?poem.length===3:poem.length>3);if(keep&&!same)held.clear();
 const n=form==='h'?3:same?poem.length:5+(Math.random()*3|0),re=ABOUT[about];
 slots=FORMS[form](re?plain.filter(c=>re.test(c.t)):plain,n,!!on||(same&&!!word));
 if(slots.some(s=>s.length<4)){const wide=FORMS[form](plain,n,true);slots=slots.map((s,k)=>s.length<4?wide[k]:s)}
 if(on&&form!=='r'){ // one line, wherever it fits, holds the word; the others leave it alone
  const fits=slots.map((s,k)=>s.some(has)?k:-1).filter(k=>k>=0),at=fits[Math.random()*fits.length|0];
  slots=slots.map((s,k)=>s.filter(c=>has(c)===(k===at)))}
 const used=new Set(held),heads=new Set([...held].map(c=>c.t.split(' ')[0])),old=poem;
 const said=new Set(form==='r'?[stem(word)]:[]),fresh=c=>form!=='r'||!words(c.t).some(w=>w!==word&&!DULL.has(w)&&said.has(stem(w)));
 poem=slots.map((s,k)=>{if(old[k]&&held.has(old[k]))return old[k];let c;
  for(let j=0;j<200;j++){c=s[Math.random()*s.length|0];const w=c.t.split(' ')[0];if(!used.has(c)&&(j>60||!heads.has(w))&&(j>150||fresh(c))){heads.add(w);break}}
  used.add(c);for(const w of words(c.t))if(!DULL.has(w))said.add(stem(w));return c});
}
function ready(list){all=list;plain=list.filter(c=>!c.n);
 for(const c of plain)for(const w of new Set(words(c.t)))if(!DULL.has(w))byWord.set(w,(byWord.get(w)||0)+1)}
