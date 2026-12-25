// Bubbles Code ! commands: agents, memory, sessions, planning, reviews and more.
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const HOME=path.join(os.homedir(),'.bubbles'),MEM=path.join(HOME,'memory.json'),SES=path.join(HOME,'sessions');
fs.mkdirSync(SES,{recursive:true});
const readJ=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return d}};
const safe=s=>String(s||'').replace(/[^\w-]/g,'');

const AGENTS={
  coder:'You are the Coder agent. Make the requested code changes in this folder using small, safe commands.',
  tester:'You are the Tester agent. Find and run the project tests, then report what failed and why.',
  fixer:'You are the Fixer agent. Reproduce the bug, find the cause, fix it, then run it again to confirm.',
  researcher:'You are the Researcher agent. Answer the question by opening web pages and reading docs, then summarize.',
  tidy:'You are the Tidy agent. Find unused files, lint problems and messy code. Suggest fixes before changing anything.'
};

const memory=()=>readJ(MEM,[]);
const saveMem=m=>fs.writeFileSync(MEM,JSON.stringify(m,null,1));
const memText=()=>{const m=memory();return m.length?'\nThings to remember about the user and project:\n- '+m.join('\n- '):''};

const BANG_HELP=`
  ! commands
  !<command>            run a shell command (asks first), e.g. !ls
  !agent <name> <job>   send an agent to do a job: ${Object.keys(AGENTS).join(', ')}
  !agents               list the agents
  !plan <goal>          get a step-by-step plan before any code
  !review <file>        find bugs and risky code in a file
  !explain <file>       explain a file in plain words
  !commit               write a commit message for staged git changes
  !fetch <url>          read a web page into the chat
  !remember <fact>      save a memory    !memory  list them    !forget <n|all>
  !save <name>          save this chat   !load <name>          !sessions
  !model <id>           switch the AI model
  !undo                 undo the last /write
  !team <job>           coder, tester and fixer agents work on it in turn
  !skill save <name> <agent|team> <job>   save a job    !skill run <name>    !skills
  !routine start <skill> <minutes>   rerun a skill on a timer    !routine stop|list
`;

function make(ctx){ // ctx: {history, ask, copilot, COPILOT, getModel, setModel, undo}
  const confirm=(q,s)=>new Promise(r=>q(s+' (y/n) ',a=>r(/^y/i.test(a))));
  return async function bang(line,q){
    const [cmd,...rest]=line.trim().split(/\s+/),arg=rest.join(' ');
    if(await require('./team').handle(cmd,rest,q,ctx,AGENTS,memText))return;
    switch(cmd){
      case 'help':return console.log(BANG_HELP);
      case 'agents':return Object.entries(AGENTS).forEach(([n,d])=>console.log('  '+n.padEnd(11)+d.replace(/^You are the \w+ agent\. /,'')));
      case 'agent':{
        const [name,...job]=rest;
        if(!AGENTS[name]||!job.length)return console.log('Use: !agent <'+Object.keys(AGENTS).join('|')+'> <job>');
        console.log('🤿 Sending the '+name+' agent.');
        return ctx.copilot(job.join(' '),q,ctx.COPILOT+' '+AGENTS[name]+memText());
      }
      case 'plan':
        if(!arg)return console.log('Use: !plan <goal>');
        return ctx.ask('Make a short numbered plan for this goal. List the files to change and the risks. No code yet. Goal: '+arg);
      case 'review':case 'explain':{
        let body;try{body=fs.readFileSync(arg,'utf8')}catch(e){return console.log('Could not read '+arg)}
        const task=cmd=='review'
          ?'Review this file for bugs, security problems and simpler ways to write it. List the top issues with line numbers.'
          :'Explain what this file does in plain words for a beginner.';
        return ctx.ask(task+'\nFile '+arg+':\n'+body.slice(0,60000));
      }
      case 'commit':{
        let d;try{d=cp.execSync('git diff --staged',{encoding:'utf8',stdio:'pipe'})}catch(e){return console.log('This folder is not a git repo.')}
        if(!d.trim())return console.log('Nothing staged. Run: git add <files>');
        return ctx.ask('Write one short git commit message (a subject line, then optional bullets) for this diff:\n'+d.slice(0,60000));
      }
      case 'fetch':{
        let u;try{u=new URL(arg)}catch(e){}
        if(!u||!/^https?:$/.test(u.protocol))return console.log('Use: !fetch <web address>');
        try{
          const t=(await (await fetch(arg)).text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,20000);
          ctx.history.push({role:'user',content:'Web page '+arg+':\n'+t},{role:'assistant',content:'Read it.'});
          return console.log('📄 Read '+t.length+' characters from '+arg);
        }catch(e){return console.log('Could not fetch: '+e.message)}
      }
      case 'remember':{if(!arg)return console.log('Use: !remember <fact>');const m=memory();m.push(arg);saveMem(m);return console.log("🧠 Got it. I'll remember that.")}
      case 'memory':{const m=memory();return console.log(m.length?m.map((x,i)=>'  '+(i+1)+'. '+x).join('\n'):'No memories yet.')}
      case 'forget':{
        let m=memory();
        if(arg=='all')m=[];else{const i=parseInt(arg,10)-1;if(!(i>=0&&i<m.length))return console.log('Use: !forget <number|all>');m.splice(i,1)}
        saveMem(m);return console.log('Forgotten.');
      }
      case 'save':{const n=safe(arg)||'chat';fs.writeFileSync(path.join(SES,n+'.json'),JSON.stringify(ctx.history));return console.log('💾 Saved as '+n)}
      case 'load':{
        const h=readJ(path.join(SES,safe(arg)+'.json'),null);if(!h)return console.log('No session called '+arg);
        ctx.history.length=0;ctx.history.push(...h);return console.log('Loaded '+arg+' ('+h.length+' messages)');
      }
      case 'sessions':{const s=fs.readdirSync(SES).filter(f=>f.endsWith('.json'));return console.log(s.length?s.map(f=>'  '+f.slice(0,-5)).join('\n'):'No saved sessions.')}
      case 'model':if(arg)ctx.setModel(arg);return console.log('Model: '+ctx.getModel());
      case 'undo':return ctx.undo();
      default:{
        const c=line.trim();if(!c)return console.log(BANG_HELP);
        if(!(await confirm(q,'Run "'+c+'"?')))return;
        let o;try{o=cp.execSync(c,{encoding:'utf8',stdio:'pipe'})}catch(e){o=(e.stdout||'')+(e.stderr||'')}
        console.log(o);ctx.history.push({role:'user',content:'Output of '+c+':\n'+o.slice(0,8000)},{role:'assistant',content:'Noted.'});
      }
    }
  };
}
module.exports={make,memText,BANG_HELP,AGENTS};
