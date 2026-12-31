{
/* Analytics: GoatCounter. Put your site code here (the part before .goatcounter.com).
   Nothing loads until this is changed. Free text people type is never sent.
   goatcounter.js is GoatCounter's count.v4.js (ISC licence), served from this site so no
   third-party script runs; the Content Security Policy in index.html already allows its beacon. */
const GC_CODE='YOURCODE';
if(GC_CODE!=='YOURCODE'&&/^[a-z0-9-]+$/.test(GC_CODE)){window.goatcounter={endpoint:`https://${GC_CODE}.goatcounter.com/count`};const g=document.createElement('script');g.async=true;g.src='goatcounter.js';g.dataset.goatcounter=window.goatcounter.endpoint;document.head.appendChild(g)}
const track=(path,title)=>{try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path,title,event:true})}catch(e){}};
const seen=new Set(),trackLevel=t=>{if(seen.has(t))return;seen.add(t);track('level-view-'+t,'Viewed level '+t)};
const LAY=['Your code','Language runtime','Process','File system','Network stack','OS kernel','Hypervisor','Hardware','Facility and network'];
const T=[
{n:'Language runtime',s:'Runtime',t:'Untrusted code runs inside a memory-safe runtime, in your process.',ex:'WebAssembly (Wasmtime, Wasmer), V8 isolates, Deno permissions, Starlark and Lua sandboxes',esc:'A bug in the runtime or its JIT',up:'Under 5 ms',cost:'Lowest',fit:'Plugins, user formulas, edge functions, millions of short calls',warn:'One runtime bug exposes the whole host process; Spectre-class side channels need extra care',L:'spxxxxxxx'},
{n:'Browser and app sandbox',s:'Browser',t:'A low-privilege process that reaches files and network only through a broker.',ex:'Chromium renderer sandbox and site isolation, sandboxed iframes with CSP, macOS App Sandbox, Windows AppContainer',esc:'A renderer exploit chained with a sandbox or kernel escape',up:'About 10 ms',cost:'Low',fit:'Rendering untrusted web content, document viewers, desktop apps',warn:'Shares the user’s kernel and session; full browser exploit chains are traded',L:'sssppxxxx'},
{n:'OS process jail',s:'Process',t:'A normal process boxed in by syscall filters, its own mount view and mandatory access control.',ex:'seccomp-bpf, Landlock, AppArmor and SELinux, nsjail, bubblewrap, Minijail',esc:'A kernel exploit through an allowed syscall',up:'About 10 ms',cost:'Low',fit:'Compilers, converters and CLI tools run on untrusted input',warn:'Policies are easy to get subtly wrong; every allowed syscall is kernel attack surface',L:'sssspxxxx'},
{n:'Container',s:'Container',t:'Namespaces and cgroups give the workload its own view of processes, files and network.',ex:'containerd and Docker, rootless Podman, Kubernetes pods with seccomp and dropped capabilities',esc:'Any host-kernel exploit, or a misconfiguration such as a privileged pod or a mounted docker.sock',up:'0.1 to 1 s',cost:'Low',fit:'Packaging your own services, CI for reviewed code, dependency isolation',warn:'On its own, not a boundary for hostile code: the kernel is shared',L:'sssssxxxx'},
{n:'User-space kernel',s:'gVisor',t:'A container whose syscalls are answered by a kernel written in user space, not the host’s.',ex:'gVisor (runsc), as used by GKE Sandbox and Cloud Run',esc:'A bug in the user-space kernel plus a host escape through its narrow syscall set',up:'0.1 to 1 s',cost:'Moderate: syscall- and I/O-heavy work slows',fit:'Multi-tenant containers, untrusted builds, code interpreters at scale',warn:'Gaps for some syscalls, GPUs and file-system-heavy workloads',L:'ssssspxxx'},
{n:'MicroVM',s:'MicroVM',t:'A minimal virtual machine with its own guest kernel, booted per task or session.',ex:'Firecracker, Cloud Hypervisor, Kata Containers, and managed sandboxes built on them',esc:'A hypervisor or VMM escape: rare and high-value',up:'About 125 ms to 1 s',cost:'Moderate',fit:'LLM-generated or customer-submitted code, AI agents with shells, serverless multi-tenancy',warn:'Shared hardware leaves CPU side channels; network egress still needs its own policy',L:'ssssssxxx'},
{n:'Dedicated confidential VM',s:'Confidential',t:'A VM on hardware no one else uses, with memory encrypted even from the hypervisor.',ex:'Dedicated hosts, AMD SEV-SNP, Intel TDX, AWS Nitro Enclaves, HSM-backed keys',esc:'A hardware or firmware attack, or an attestation bypass',up:'Seconds to minutes',cost:'High',fit:'Signing keys, sensitive model weights, regulated data with operator exclusion',warn:'Attestation must be verified, not assumed; still shares the facility and network fabric',L:'sssssspsx'},
{n:'Physical air gap',s:'Air gap',t:'Separate hardware, network, power and identity, with controlled one-way transfer.',ex:'Isolated enclaves, data diodes, offline root CAs, scanned removable media',esc:'An insider, the supply chain or the transfer media',up:'Days',cost:'Highest',fit:'Classified work, OT and safety systems, offline root CAs, high-risk malware labs',warn:'Transfers in and out become the attack path; slowest to patch and change',L:'sssssssss'}];
const EX=['Run LLM-generated Python for customers in our SaaS analytics product','AI coding agent with shell and internet access in CI','Let users write formulas and plugins that run on every request','Open email attachments from unknown senders','Parse PHI claims files with a third-party library','Detonate ransomware samples for analysis','Package our own internal microservices','Sign firmware with our root private key'];
const R=[
{k:['malware','detonat','ransomware','exploit','forensic','suspicious binar'],l:6,m:5,f:'Known-hostile code',c:['No route to any production network','Snapshot and destroy after every run']},
{k:['classified','air gap','air-gap','scada','=ics','=ot','nuclear','root ca','offline ca','safety system'],l:7,m:6,f:'Catastrophic-impact environment',c:['One-way transfer with media scanning','Separate identity provider']},
{k:['signing key','private key','=hsm','key material','model weights','firmware sign'],l:6,m:5,f:'High-value secrets inside the workload',c:['Release keys only after remote attestation','Keys never leave the enclave']},
{k:['llm-generated','llm generated','ai-generated','generated code','generated python','code interpreter','execute code','run code','arbitrary code','user-submitted','user submitted','untrusted code','customer code','student code','submission'],l:5,m:4,f:'Runs code nobody reviewed',c:['Default-deny egress with an allow-list','Fresh sandbox per session','CPU, memory and time quotas']},
{k:['agent','shell','terminal','computer use','browser automation','tool use','=mcp'],l:5,m:4,f:'Autonomous agent with tools',c:['Scoped, short-lived credentials','Human approval for irreversible actions','Log every command']},
{k:['attachment','email','pdf','office file','upload'],l:5,m:2,f:'Parses untrusted files',c:['Disarm and rebuild files where possible','No network from the parser']},
{k:['browse','browsing','website','web page','link'],l:1,m:1,f:'Untrusted web content',c:['Patch browsers within days','Remote browser isolation for high-risk users']},
{k:['plugin','extension','user script','formula','=udf','macro','edge function'],l:0,m:0,f:'Small, frequent untrusted snippets',c:['Expose only named host functions','Fuel or time limit per call']},
{k:['=ci','build','pipeline','pull request','fork'],l:4,m:3,f:'Builds contributor code',c:['No deploy credentials in PR builds','Fresh runner per job']},
{k:['third-party','third party','vendor','open source','library','dependenc'],l:3,m:2,f:'Third-party code you didn’t write',c:['Pin and scan dependencies','Read-only root file system']},
{k:['microservice','internal service','our own','trusted','dev environment','packag'],l:3,m:2,f:'Reviewed, first-party code',c:['Run as non-root, drop capabilities','Read-only root file system']}];
const M=[
{k:['multi-tenant','multitenant','tenant','customer','shared cluster','saas'],d:1,f:'Many tenants share infrastructure',c:'Never reuse a sandbox across tenants'},
{k:['=phi','hipaa','=pii','=pci','patient','health','financial','gdpr','hitrust','claims'],d:1,f:'Regulated data in scope',c:'Keep regulated data out of logs and audit every access'},
{k:['internet','external api','download','pip install','npm'],d:0,f:'Needs outbound network',c:'Send egress through a filtering proxy'},
{k:['millisecond','low latency','=edge','millions','every request','per request','high volume'],d:-1,f:'Latency or volume pressure',c:'Keep a warm pool; never reuse across tenants'},
{k:['=gpu','cuda','training'],d:0,f:'Needs GPU access',c:'GPU support in gVisor and microVMs is limited; plan dedicated GPU VMs'}];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const hit=(txt,ks)=>ks.some(k=>k[0]==='='?new RegExp('\\b'+esc(k.slice(1))+'\\b').test(txt):new RegExp('\\b'+esc(k)).test(txt));
const $=id=>document.getElementById(id);
const rng=$('rng');let cur=-1,anim=0;
const pos=t=>`calc(${t/7} * (100% - 28px) + 14px)`;
$('ticks').innerHTML=T.map((d,i)=>`<button class="tk" data-t="${i}"><b>${i}</b><span>${d.s}</span></button>`).join('');
document.querySelectorAll('.tk').forEach(b=>{b.style.left=pos(+b.dataset.t)});
$('stk').innerHTML=LAY.map((l,i)=>`<div class="row"><span class="ln">${l}</span><span class="c a" id="a${i}"></span><span class="c b" id="b${i}"></span></div>`).join('')+'<i id="bound"></i>';
$('chips').innerHTML=EX.map(e=>`<button type="button" class="chip">${e}</button>`).join('');
function setTier(t){if(t===cur)return;cur=t;const d=T[t];
 LAY.forEach((_,i)=>{const s=d.L[i],a=$('a'+i),b=$('b'+i);a.className='c a '+s;b.className='c b '+s;a.textContent=s==='s'?'isolated':s==='p'?'mediated':'shared';b.textContent=s==='x'?'':a.textContent});
 let dp=0;while(dp<9&&d.L[dp]!=='x')dp++;
 $('bound').style.height=`calc(${dp} * (var(--rh) + 6px) + 4px)`;
 $('tnum').textContent=t;$('tn').textContent=d.n;$('tt').textContent=d.t;
 $('dl').innerHTML=[['Examples',d.ex],['An escape needs',d.esc],['Start-up',d.up],['Overhead',d.cost],['Best for',d.fit],['Watch out',d.warn]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
 document.querySelectorAll('.tk').forEach(b=>b.setAttribute('aria-current',+b.dataset.t===t));
 rng.setAttribute('aria-valuetext',`Level ${t}: ${d.n}`)}
function animateTo(t){cancelAnimationFrame(anim);const from=+rng.value,st=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?1:650;
 const step=n=>{const p=Math.min(1,(n-st)/dur),e=1-(1-p)**3;rng.value=from+(t-from)*e;setTier(Math.round(+rng.value));if(p<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
rng.addEventListener('input',()=>{cancelAnimationFrame(anim);setTier(Math.round(+rng.value))});
rng.addEventListener('change',()=>{const t=Math.round(+rng.value);animateTo(t);trackLevel(t)});
$('ticks').addEventListener('click',e=>{const b=e.target.closest('.tk');if(b){animateTo(+b.dataset.t);trackLevel(+b.dataset.t)}});
$('chips').addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c)return;$('q').value=c.textContent;run()});
function analyze(raw){const txt=raw.toLowerCase();let lv=-1,mn=0;const f=[],c=[];
 R.forEach(r=>{if(hit(txt,r.k)){f.push(r.f);c.push(...r.c);if(r.l>lv)lv=r.l;mn=Math.max(mn,r.m)}});
 if(lv<0){lv=3;mn=3;f.push('Not much signal: defaulting to a container baseline')}
 M.forEach(m=>{if(!hit(txt,m.k))return;f.push(m.f);c.push(m.c);if(m.d>0&&lv<5)lv=Math.min(5,lv+1);if(m.d>0)mn=Math.min(lv,mn+1);if(m.d<0)lv=Math.max(mn,lv-1)});
 mn=Math.min(mn,lv);const d=T[lv];
 return{tier:lv,min:mn,src:'Rule-based estimate',why:`Strongest signal: ${f[0].toLowerCase()}. At this level an escape needs ${d.esc.charAt(0).toLowerCase()+d.esc.slice(1)}. Typical fits: ${d.fit}.`,factors:f.slice(0,5),controls:[...new Set(c)].slice(0,5)}}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function show(r){const o=$('out');o.textContent='';const d=T[r.tier];
 o.append(el('p','src',r.src));const h=el('p','big');const em=el('em',null,'Level '+r.tier);h.append(em,document.createTextNode(' · '+d.n));o.append(h,el('p',null,r.why));
 const cols=el('div','cols');[['What drove it',r.factors],['Controls to add',r.controls]].forEach(([t,a])=>{const w=el('div');w.append(el('h3',null,t));const u=el('ul');a.forEach(x=>u.append(el('li',null,x)));w.append(u);cols.append(w)});o.append(cols);
 o.append(el('p','minl',r.min<r.tier?`Lowest acceptable: level ${r.min} (${T[r.min].n}), with every control above in place.`:'No lower level is acceptable for this workload.'));
 const pr=$('pr'),pm=$('pm');pr.hidden=false;pr.style.left=pos(r.tier);pr.textContent='Recommended';
 pm.hidden=r.min===r.tier;pm.style.left=pos(r.min);animateTo(r.tier)}
async function run(){const q=$('q').value.trim();if(!q){$('st').textContent='Describe a workload first.';return}
 try{sessionStorage.setItem('iso-q',q)}catch(e){}
 const r0=analyze(q);show(r0);$('st').textContent='';
 const ex=EX.indexOf(q);track(ex>=0?'example-'+(ex+1):'custom-use-case',ex>=0?'Example: '+EX[ex]:'Custom use case submitted');track('recommend-level-'+r0.tier,`Recommended level ${r0.tier}: ${T[r0.tier].n}`);
}
$('f').addEventListener('submit',e=>{e.preventDefault();run()});
try{localStorage.removeItem('iso-q');const s=sessionStorage.getItem('iso-q');if(s)$('q').value=s}catch(e){}
setTier(5);
}
