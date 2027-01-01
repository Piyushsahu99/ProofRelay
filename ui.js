"use strict";
const P=window.ProofRelay,$=id=>document.getElementById(id),key="proofrelay-v1";
let state={schema:1,name:"New research workspace",sources:[],claims:[]};
try{const raw=localStorage.getItem(key);if(raw)state=P.validate(JSON.parse(raw));}catch{}
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
function message(s){$("notice").textContent=s}
function persist(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
function update(msg){state=P.validate(state);const saved=persist();render();message(msg+(saved?"":" (Browser storage unavailable; export to save.)"))}
const id=prefix=>prefix+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2));
function fillSelect(n,items,label,placeholder){const old=n.value;n.replaceChildren(new Option(placeholder,""));for(const i of items)n.add(new Option(label(i),i.id));if(items.some(i=>i.id===old))n.value=old}
function render(){
 $("workname").value=state.name;
 const counts=P.summarize(state);$("stats").replaceChildren();
 for(const [label,count] of [["Claims",state.claims.length],["Evidence",state.sources.length],["Review / missing",state.claims.length-(counts["evidence-linked"]||0)],["Evidence-linked",counts["evidence-linked"]||0]]){const n=el("div","","stat");n.append(el("b",String(count)),el("span",label));$("stats").append(n)}
 $("sources").replaceChildren();for(const s of state.sources){const n=el("article","","source");n.append(el("h3",s.title),el("p",s.excerpt),el("span",s.synthetic?"Synthetic example":"User-entered observation","badge"));if(s.url){const a=el("a","Open source");a.href=s.url;a.target="_blank";a.rel="noopener noreferrer";n.append(el("p"),a)}$("sources").append(n)}
 fillSelect($("claimSelect"),state.claims,c=>c.statement,"Select claim");fillSelect($("sourceSelect"),state.sources,s=>s.title,"Select source");
 $("claims").replaceChildren();const filter=$("filter").value;
 for(const c of state.claims){const status=P.status(c,state.sources);if(filter!=="all"&&status!==filter)continue;const n=el("article","","claim");n.append(el("span",status,"badge "+status),el("h3",c.statement),el("p","Owner: "+(c.owner||"Unassigned")+" · Next: "+(c.next||"None recorded"),"meta"));const list=el("ul","","links");for(const link of c.links){const s=state.sources.find(x=>x.id===link.sourceId);list.append(el("li",link.relation.toUpperCase()+" — "+s.title+(s.synthetic?" [synthetic]":"")))}n.append(list);
 const edit=el("button","Update owner / next","secondary");edit.type="button";edit.addEventListener("click",()=>{let v=prompt("Owner",c.owner);if(v===null)return;let next=prompt("Next action",c.next);if(next===null)return;c.owner=v.slice(0,100);c.next=next.slice(0,1000);update("Handoff updated.")});n.append(edit);$("claims").append(n)}
 if(!$("claims").children.length)$("claims").append(el("p","No claims in this view."));
}
function download(name,content,mime){const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=el("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("workname").addEventListener("change",()=>{state.name=$("workname").value.slice(0,200)||"Untitled relay";update("Workspace renamed.")});
$("demo").onclick=()=>{if(state.claims.length&&!confirm("Replace current workspace? Export first if needed."))return;state=P.demo();update("Loaded fictional example.")};
$("new").onclick=()=>{if(!confirm("Start a new empty workspace? Export current work first."))return;state={schema:1,name:"New research workspace",sources:[],claims:[]};update("New workspace.")};
$("sourceForm").onsubmit=e=>{e.preventDefault();const url=$("url").value.trim();if(url&&!P.safeUrl(url)){message("Use a valid HTTP or HTTPS source link.");return}try{const s={id:id("s"),title:$("title").value,excerpt:$("excerpt").value,url,synthetic:$("synthetic").checked};state=P.validate({...state,sources:[...state.sources,s]});e.target.reset();update("Evidence recorded.")}catch(err){message(err.message)}};
$("claimForm").onsubmit=e=>{e.preventDefault();try{const c={id:id("c"),statement:$("statement").value,owner:$("owner").value,next:$("next").value,links:[]};state=P.validate({...state,claims:[...state.claims,c]});e.target.reset();update("Claim recorded; link evidence next.")}catch(err){message(err.message)}};
$("linkForm").onsubmit=e=>{e.preventDefault();const c=state.claims.find(x=>x.id===$("claimSelect").value),sourceId=$("sourceSelect").value;if(!c||!state.sources.some(s=>s.id===sourceId)){message("Choose a claim and source.");return}c.links=c.links.filter(l=>l.sourceId!==sourceId);c.links.push({sourceId,relation:$("relation").value});update("Relationship saved.")};
$("filter").onchange=render;
$("save").onclick=()=>download("proofrelay-workspace.json",JSON.stringify(state,null,2),"application/json");
$("md").onclick=()=>download("proofrelay-handoff.md",P.exportMarkdown(state),"text/markdown");
$("import").onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>5e6){message("File exceeds 5 MB.");return}try{const d=P.validate(JSON.parse(await f.text()));if(state.claims.length&&!confirm("Replace current workspace with imported file?"))return;state=d;update("Imported workspace.")}catch(err){message("Import rejected: "+err.message)}finally{e.target.value=""}};
render();
