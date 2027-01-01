/* ProofRelay — local evidence and handoff validation. */
(function(root,factory){const api=factory();if(typeof module==="object")module.exports=api;else root.ProofRelay=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const TYPES=["supports","contradicts","context"];
const clean=s=>typeof s==="string"?s.trim():"";
function safeUrl(s){try{const u=new URL(s);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u.href:""}catch{return ""}}
function validate(data){
 if(!data||data.schema!==1||!Array.isArray(data.sources)||!Array.isArray(data.claims))throw Error("Expected ProofRelay schema 1.");
 if(data.sources.length>500||data.claims.length>500)throw Error("Maximum 500 sources and claims.");
 const ids=new Set(), cids=new Set();
 const sources=data.sources.map(s=>{
  const id=clean(s.id),title=clean(s.title),excerpt=clean(s.excerpt),url=clean(s.url);
  if(!id||ids.has(id)||!title||!excerpt||excerpt.length>6000||title.length>200||url&&!safeUrl(url))throw Error("Invalid or duplicate source.");
  ids.add(id);return {id,title,excerpt,url:url?safeUrl(url):"",synthetic:s.synthetic===true};
 });
 const claims=data.claims.map(c=>{
  const id=clean(c.id),statement=clean(c.statement),owner=clean(c.owner),next=clean(c.next);
  if(!id||cids.has(id)||!statement||statement.length>1000||owner.length>100||next.length>1000||!Array.isArray(c.links))throw Error("Invalid or duplicate claim.");
  cids.add(id);const seen=new Set();
  const links=c.links.map(l=>{
   if(!ids.has(l.sourceId)||!TYPES.includes(l.relation)||seen.has(l.sourceId))throw Error("Invalid or duplicate evidence relationship.");
   seen.add(l.sourceId);return {sourceId:l.sourceId,relation:l.relation};
  });return {id,statement,owner,next,links};
 });
 return {schema:1,name:clean(data.name).slice(0,200)||"Untitled relay",sources,claims};
}
function status(c,sources){
 const known=new Map(sources.map(s=>[s.id,s]));
 const support=c.links.filter(l=>l.relation==="supports"&&known.has(l.sourceId));
 const opposition=c.links.filter(l=>l.relation==="contradicts"&&known.has(l.sourceId));
 if(opposition.length)return support.length?"contested":"contradicted";
 if(!support.length)return "unsubstantiated";
 if(support.every(l=>known.get(l.sourceId).synthetic))return "synthetic-only";
 if(!support.some(l=>!known.get(l.sourceId).synthetic&&known.get(l.sourceId).url))return "needs-source-link";
 return "evidence-linked";
}
function summarize(data){const d=validate(data),counts={};for(const c of d.claims){const s=status(c,d.sources);counts[s]=(counts[s]||0)+1;}return counts}
function exportMarkdown(data){
 const d=validate(data),map=new Map(d.sources.map(s=>[s.id,s]));
 const lines=["# "+d.name,"","Evidence links are human classifications, not automated truth ratings.",""];
 for(const c of d.claims){
  lines.push("## "+c.statement,"Status: "+status(c,d.sources),"Owner: "+(c.owner||"Unassigned"),"Next action: "+(c.next||"None recorded"));
  for(const l of c.links){const s=map.get(l.sourceId);lines.push("- "+l.relation.toUpperCase()+": "+s.title+(s.url?" ("+s.url+")":"")+(s.synthetic?" [synthetic]":"")+" — "+s.excerpt);}
  lines.push("");
 }return lines.join("\n")
}
function demo(){return {schema:1,name:"Campus room-change pilot (synthetic)",sources:[
 {id:"s1",title:"Example room booking",excerpt:"Room A reserved for lab orientation from 10:00 to 11:00.",url:"",synthetic:true},
 {id:"s2",title:"Example facilities notice",excerpt:"Room A closed for electrical maintenance from 09:30 to 12:00.",url:"",synthetic:true},
 {id:"s3",title:"Example accessibility map",excerpt:"Room B has a step-free entrance and 30 seats.",url:"",synthetic:true}
],claims:[
 {id:"c1",statement:"Room A is available for orientation at 10:00.",owner:"Event coordinator",next:"Ask facilities to resolve contradictory evidence.",links:[{sourceId:"s1",relation:"supports"},{sourceId:"s2",relation:"contradicts"}]},
 {id:"c2",statement:"Room B could be the accessible backup location.",owner:"Facilities volunteer",next:"Check availability and route in person.",links:[{sourceId:"s3",relation:"supports"}]},
 {id:"c3",statement:"All students have been notified of the room change.",owner:"Communications lead",next:"Collect real delivery evidence before claiming success.",links:[]}
]}}
return {validate,status,summarize,exportMarkdown,demo,safeUrl};
});
