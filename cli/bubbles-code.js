#!/usr/bin/env node
// Bubbles Code: an AI coding helper in your terminal. Needs ANTHROPIC_API_KEY.
const fs=require('fs'),path=require('path'),os=require('os'),readline=require('readline'),cp=require('child_process');
const bangLib=require('./bang');const undoStack=[];const VERSION='1.5.0',KEY=process.env.ANTHROPIC_API_KEY;let MODEL=process.env.BUBBLES_MODEL||'claude-sonnet-5-5';
const HOME=path.join(os.homedir(),'.bubbles');fs.mkdirSync(HOME,{recursive:true});
const FACES=['c:','c;','c8','c=','C:','o:'],pick=a=>a[Math.floor(Math.random()*a.length)];
const PUNS=["Let's get kraken on some code!","I'm feeling fin-tastic today c:","Water you working on?","Don't worry, I've got your back-fin.","That bug? I'll squid it.","Sea you on the other side of this commit.","Shell we begin?","This code is o-fish-ally great.","Let minnow if you need help!","I'm hooked on this project c;"];
const SYSTEM='You are Bubbles Code, a friendly AI coding helper in the terminal. Folder: '+process.cwd()+'. Be concise and add a small sea pun now and then. Put each file in a fenced code block whose first line is a comment like // path: src/app.js';
const COPILOT='You are Bubbles Copilot. You do jobs on the user\'s computer and browser, one step at a time. OS: '+process.platform+'. Folder: '+process.cwd()+'. Reply with exactly one line per turn: "RUN: <shell command>" to run a command, "OPEN: <url>" to open a web page in the browser, or "DONE: <short summary>" when finished. Never run destructive commands like rm -rf, never enter passwords, and never send money.';
const history=[];let last='';
function help(){console.log('\nBubbles Code '+VERSION+'  '+pick(FACES)+'\n  bubbles-code            start a chat\n  bubbles-code "question" ask once\n  /copilot <job>  let Copilot do a job on your computer or browser\n  /buddy          hatch or see your pet  (/buddy feed, /buddy play, /buddy rename <name>, /buddy release)\n  /pun            hear a sea pun\n  /add <file>     share a file\n  /files          list files\n  /write          save code from the last answer\n  /run <cmd>      run a command and share output\n  /clear  /help  /exit\n'+bangLib.BANG_HELP)}
async function call(sys,msgs){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:MODEL,max_tokens:4096,system:sys,messages:msgs})});const j=await r.json();if(j.error)throw new Error(j.error.message);return j.content.map(b=>b.text||'').join('')}
function noKey(){console.log('\nNo API key. Run: export ANTHROPIC_API_KEY="your-key"  (Windows: setx ANTHROPIC_API_KEY "your-key")\nGet one at https://console.anthropic.com\n')}
async function ask(t){if(!KEY)return noKey();history.push({role:'user',content:t});try{last=await call(SYSTEM+bangLib.memText(),history);history.push({role:'assistant',content:last});console.log('\n'+pick(FACES)+' '+last+'\n')}catch(e){history.pop();console.log('Oh buoy, an error: '+e.message)}}
// ---- Copilot ----
function openUrl(u){const c=process.platform=='darwin'?'open':process.platform=='win32'?'start ""':'xdg-open';cp.exec(c+' "'+u.replace(/"/g,'')+'"')}
async function copilot(job,q,sys=COPILOT){if(!KEY)return noKey();const msgs=[{role:'user',content:'Job: '+job}];console.log('\n🧭 Copilot is on it. I ask before every step.\n');
 for(let step=1;step<=15;step++){let r;try{r=(await call(sys,msgs)).trim().split('\n')[0]}catch(e){return console.log('Copilot error: '+e.message)}
  msgs.push({role:'assistant',content:r});
  if(r.startsWith('DONE:')){console.log('✅ '+r.slice(5).trim()+'  '+pick(FACES)+'\n');return r.slice(5).trim()}
  const isOpen=r.startsWith('OPEN:'),what=r.replace(/^(RUN|OPEN):\s*/,'');
  const ok=await new Promise(res=>q('Step '+step+(isOpen?' · open ':' · run ')+what+'  (y/n) ',a=>res(/^y/i.test(a))));
  if(!ok){console.log('Stopped. No worries, plenty of fish in the sea.\n');return}
  let out='Opened '+what;if(isOpen)openUrl(what);else{try{out=cp.execSync(what,{encoding:'utf8',stdio:'pipe'})}catch(e){out=(e.stdout||'')+(e.stderr||'')}console.log(out.slice(0,2000))}
  msgs.push({role:'user',content:'Result:\n'+String(out).slice(0,6000)})}
 console.log('Copilot stopped after 15 steps.\n')}
// ---- /buddy pets ----
const PF=path.join(HOME,'buddy.json'),SPECIES=[['Goldfish','common'],['Seahorse','common'],['Crab','common'],['Turtle','uncommon'],['Octopus','uncommon'],['Jellyfish','uncommon'],['Narwhal','rare'],['Axolotl','rare'],['Golden Koi','legendary']];
const load=()=>{try{return JSON.parse(fs.readFileSync(PF,'utf8'))}catch(e){return null}},savePet=p=>fs.writeFileSync(PF,JSON.stringify(p,null,1));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function card(p){const age=Math.floor((Date.now()-p.born)/864e5),bar=n=>'█'.repeat(Math.round(n/10))+'░'.repeat(10-Math.round(n/10));
 console.log('\n   ◯◁  '+p.face+'\n  '+p.name+' the '+p.species+'  ('+p.rarity+')\n  age '+age+' days\n  happy '+bar(p.happy)+'\n  full  '+bar(p.full)+'\n')}
async function buddy(arg){let p=load();const [cmd,...rest]=(arg||'').split(' ');
 if(cmd=='release'){if(p){fs.unlinkSync(PF);console.log(p.name+' swam off happily. Bye! c:')}return}
 if(!p){const roll=Math.random(),pool=SPECIES.filter(s=>s[1]==(roll<.03?'legendary':roll<.15?'rare':roll<.45?'uncommon':'common')),[sp,ra]=pick(pool);
  for(const f of ['  🥚','  🥚 *wobble*','  🥚 *crack*','  🐣 *pop!*']){console.log(f);await sleep(500)}
  p={name:pick(['Pebble','Splash','Coral','Bubbly','Finn','Nemo-ish','Squishy','Wave']),species:sp,rarity:ra,face:pick(FACES),born:Date.now(),happy:80,full:70};savePet(p);
  console.log('\nIt\'s a '+sp+'! ('+ra+')  Rename it with /buddy rename <name>');card(p);return}
 if(cmd=='feed'){p.full=Math.min(100,p.full+25);console.log('🍤 '+p.name+' munches happily. Fin-ger lickin\' good!')}
 else if(cmd=='play'){p.happy=Math.min(100,p.happy+20);p.full=Math.max(0,p.full-5);console.log('🫧 '+p.name+' does a little loop-de-loop '+p.face)}
 else if(cmd=='rename'&&rest.length){p.name=rest.join(' ').slice(0,20);console.log('Your buddy is now '+p.name+'!')}
 savePet(p);card(p)}
function writeFiles(q){const files=[...last.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map(m=>m[1]).map(b=>{const m=b.match(/^\s*(?:\/\/|#|<!--)\s*path:\s*(\S+)/);return m?{file:m[1].replace(/-->$/,''),body:b.split('\n').slice(1).join('\n')}:null}).filter(Boolean);
 if(!files.length)return console.log('No files in the last answer.');files.forEach(f=>console.log('  - '+f.file));
 q('Write these files? (y/n) ',a=>{if(!/^y/i.test(a))return;const batch=[];files.forEach(f=>{const p=path.resolve(f.file);if(!p.startsWith(process.cwd()))return;batch.push({p,old:fs.existsSync(p)?fs.readFileSync(p,'utf8'):null});fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,f.body);console.log('saved '+f.file)});undoStack.push(batch)})}
function undo(){const b=undoStack.pop();if(!b)return console.log('Nothing to undo.');b.forEach(({p,old})=>{if(old===null)fs.unlinkSync(p);else fs.writeFileSync(p,old);console.log('restored '+path.relative(process.cwd(),p))})}
async function main(){const a=process.argv.slice(2);if(a[0]=='-v'||a[0]=='--version')return console.log(VERSION);if(a[0]=='-h'||a[0]=='--help')return help();
 if(a[0]=='buddy')return buddy(a.slice(1).join(' '));if(a.length&&a[0]!='copilot')return ask(a.join(' '));
 console.log('\n  ◯◁  Bubbles Code '+VERSION+'  '+pick(FACES)+'\n  '+pick(PUNS)+'\n  type /help\n');
 const rl=readline.createInterface({input:process.stdin,output:process.stdout,prompt:'bubbles > '});const q=(s,cb)=>rl.question(s,cb);const bang=bangLib.make({history,ask,copilot,COPILOT,getModel:()=>MODEL,setModel:m=>{MODEL=m},undo});
 if(a[0]=='copilot'&&a[1]){await copilot(a.slice(1).join(' '),q)}rl.prompt();
 rl.on('line',async l=>{l=l.trim();if(!l)return rl.prompt();if(l=='/exit')return rl.close();if(l.startsWith('!')){await bang(l.slice(1),q);return rl.prompt()}if(l=='/help'){help();return rl.prompt()}if(l=='/clear'){history.length=0;return rl.prompt()}
  if(l=='/pun'){console.log(pick(PUNS));return rl.prompt()}
  if(l=='/buddy'||l.startsWith('/buddy ')){await buddy(l.slice(7));return rl.prompt()}
  if(l.startsWith('/copilot ')){await copilot(l.slice(9),q);return rl.prompt()}
  if(l=='/files'){console.log(fs.readdirSync('.').join('  '));return rl.prompt()}if(l=='/write')return writeFiles((s,cb)=>q(s,x=>{cb(x);rl.prompt()}));
  if(l.startsWith('/add ')){const f=l.slice(5).trim();try{history.push({role:'user',content:'File '+f+':\n'+fs.readFileSync(f,'utf8')},{role:'assistant',content:'Got it.'});console.log('shared '+f)}catch(e){console.log('Could not read '+f)}return rl.prompt()}
  if(l.startsWith('/run ')){const c=l.slice(5);return q('Run "'+c+'"? (y/n) ',x=>{if(/^y/i.test(x)){let o;try{o=cp.execSync(c,{encoding:'utf8'})}catch(e){o=(e.stdout||'')+(e.stderr||'')}console.log(o);history.push({role:'user',content:'Output of '+c+':\n'+o.slice(0,8000)},{role:'assistant',content:'Noted.'})}rl.prompt()})}
  rl.pause();await ask(l);rl.resume();rl.prompt()});rl.on('close',()=>{console.log('Bye! Sea you soon c:');process.exit(0)})}
main();
