#!/usr/bin/env node
// Bubbles Code: an AI coding helper in your terminal. Needs Node 18+ and ANTHROPIC_API_KEY.
const fs=require('fs'),path=require('path'),readline=require('readline');
const VERSION='1.3.0',MODEL=process.env.BUBBLES_MODEL||'claude-sonnet-5-5',KEY=process.env.ANTHROPIC_API_KEY;
const FACES=['c:','c;','c8','c=','C:','o:'],face=()=>FACES[Math.floor(Math.random()*FACES.length)];
const SYSTEM='You are Bubbles Code, a friendly AI coding helper in the terminal. Folder: '+process.cwd()+'. Be concise. Put each file in a fenced code block whose first line is a comment like // path: src/app.js';
const history=[];let last='';
function help(){console.log('\nBubbles Code '+VERSION+'\n  bubbles-code            start a chat\n  bubbles-code "question" ask once\n  /add <file>  share a file\n  /files       list files\n  /write       save code from the last answer\n  /run <cmd>   run a command and share output\n  /clear  /help  /exit\n')}
async function ask(t){if(!KEY){console.log('\nNo API key. Run: export ANTHROPIC_API_KEY="your-key"  (Windows: setx ANTHROPIC_API_KEY "your-key")\nGet one at https://console.anthropic.com\n');return}
 history.push({role:'user',content:t});
 try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:MODEL,max_tokens:4096,system:SYSTEM,messages:history})});
 const j=await r.json();if(j.error){history.pop();console.log('Error: '+j.error.message);return}
 last=j.content.map(b=>b.text||'').join('');history.push({role:'assistant',content:last});console.log('\n'+face()+' '+last+'\n')}catch(e){history.pop();console.log('Could not reach the AI: '+e.message)}}
function writeFiles(q){const files=[...last.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map(m=>m[1]).map(b=>{const m=b.match(/^\s*(?:\/\/|#|<!--)\s*path:\s*(\S+)/);return m?{file:m[1].replace(/-->$/,''),body:b.split('\n').slice(1).join('\n')}:null}).filter(Boolean);
 if(!files.length)return console.log('No files in the last answer.');files.forEach(f=>console.log('  - '+f.file));
 q('Write these files? (y/n) ',a=>{if(!/^y/i.test(a))return;files.forEach(f=>{const p=path.resolve(f.file);if(!p.startsWith(process.cwd()))return;fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,f.body);console.log('saved '+f.file)})})}
async function main(){const a=process.argv.slice(2);if(a[0]=='-v'||a[0]=='--version')return console.log(VERSION);if(a[0]=='-h'||a[0]=='--help')return help();if(a.length)return ask(a.join(' '));
 console.log('\n  Bubbles Code '+VERSION+'  c:   type /help\n');const rl=readline.createInterface({input:process.stdin,output:process.stdout,prompt:'bubbles > '});const q=(s,cb)=>rl.question(s,x=>{cb(x);rl.prompt()});rl.prompt();
 rl.on('line',async l=>{l=l.trim();if(!l)return rl.prompt();if(l=='/exit')return rl.close();if(l=='/help'){help();return rl.prompt()}if(l=='/clear'){history.length=0;return rl.prompt()}
  if(l=='/files'){console.log(fs.readdirSync('.').join('  '));return rl.prompt()}if(l=='/write')return writeFiles(q);
  if(l.startsWith('/add ')){const f=l.slice(5).trim();try{history.push({role:'user',content:'File '+f+':\n'+fs.readFileSync(f,'utf8')},{role:'assistant',content:'Got it.'});console.log('shared '+f)}catch(e){console.log('Could not read '+f)}return rl.prompt()}
  if(l.startsWith('/run ')){const c=l.slice(5);return q('Run "'+c+'"? (y/n) ',x=>{if(!/^y/i.test(x))return;let o;try{o=require('child_process').execSync(c,{encoding:'utf8'})}catch(e){o=(e.stdout||'')+(e.stderr||'')}console.log(o);history.push({role:'user',content:'Output of '+c+':\n'+o.slice(0,8000)},{role:'assistant',content:'Noted.'})})}
  rl.pause();await ask(l);rl.resume();rl.prompt()});rl.on('close',()=>{console.log('Bye! c:');process.exit(0)})}
main();
