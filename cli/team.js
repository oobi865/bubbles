// Bubbles agent teams, skills and routines.
const fs=require('fs'),path=require('path'),os=require('os');
const SK=path.join(os.homedir(),'.bubbles','skills.json');
const readSkills=()=>{try{return JSON.parse(fs.readFileSync(SK,'utf8'))}catch(e){return {}}};
const writeSkills=s=>fs.writeFileSync(SK,JSON.stringify(s,null,1));
const routines={};
const TEAM=['coder','tester','fixer'];

async function runTeam(job,q,ctx,AGENTS,memText){
  let notes='';
  for(const name of TEAM){
    console.log('\n🐟 Handing off to the '+name+' agent.');
    const res=await ctx.copilot(job+(notes?'\nNotes from the team so far:\n'+notes:''),q,ctx.COPILOT+' '+AGENTS[name]+memText());
    if(!res){console.log('The team stopped at the '+name+' agent.');return}
    notes+='- '+name+': '+res+'\n';
  }
  console.log('\n✅ Team done. Please review the changes before you keep them:\n'+notes);
}

async function runSkill(name,q,ctx,AGENTS,memText){
  const s=readSkills()[name];if(!s)return console.log('No skill called '+name+'. Try !skills');
  if(s.agent=='team')return runTeam(s.job,q,ctx,AGENTS,memText);
  return ctx.copilot(s.job,q,ctx.COPILOT+' '+AGENTS[s.agent]+memText());
}

// Returns true if it handled the command.
async function handle(cmd,rest,q,ctx,AGENTS,memText){
  const arg=rest.join(' ');
  if(cmd=='team'){if(!arg)console.log('Use: !team <job>  (coder, then tester, then fixer)');else await runTeam(arg,q,ctx,AGENTS,memText);return true}
  if(cmd=='skills'){const s=readSkills(),k=Object.keys(s);console.log(k.length?k.map(n=>'  '+n.padEnd(14)+s[n].agent+': '+s[n].job).join('\n'):'No skills yet. Try !skill save <name> <agent|team> <job>');return true}
  if(cmd=='skill'){
    const [sub,name,agent,...job]=rest,s=readSkills();
    if(sub=='save'){
      if(!name||!(agent=='team'||AGENTS[agent])||!job.length){console.log('Use: !skill save <name> <'+Object.keys(AGENTS).join('|')+'|team> <job>');return true}
      s[name]={agent,job:job.join(' ')};writeSkills(s);console.log('📚 Saved skill '+name+'. Run it with !skill run '+name);return true}
    if(sub=='run'){await runSkill(name,q,ctx,AGENTS,memText);return true}
    if(sub=='delete'){delete s[name];writeSkills(s);console.log('Deleted '+name);return true}
    console.log('Use: !skill save | run | delete <name>');return true
  }
  if(cmd=='routine'){
    const [sub,name,mins]=rest;
    if(sub=='start'&&readSkills()[name]&&+mins>0){
      clearInterval(routines[name]);let busy=false;
      routines[name]=setInterval(async()=>{if(busy)return;busy=true;console.log('\n⏰ Routine '+name+' is starting.');await runSkill(name,q,ctx,AGENTS,memText);busy=false},mins*60000);
      console.log('⏰ '+name+' will run every '+mins+' min while Bubbles Code is open. It still asks before each step.');return true}
    if(sub=='stop'){clearInterval(routines[name]);delete routines[name];console.log('Stopped '+name);return true}
    if(sub=='list'){const k=Object.keys(routines);console.log(k.length?k.join('\n'):'No routines running.');return true}
    console.log('Use: !routine start <skill> <minutes> | stop <skill> | list');return true
  }
  return false;
}
module.exports={handle};
