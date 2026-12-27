const el = id => document.getElementById(id);
let data = [], revision = 0;
function draw() {
  const chart = el("chart"), metric = el("metric").value;
  chart.replaceChildren();
  el("legend").textContent = el("status").textContent = "";
  try {
    if (!data.length) throw Error("Choose a current CSV or try the sample.");
    if (!el("cut").checkValidity()) throw Error("Choose a pass mark from 0 to 100.");
    const sets = data.map(csv => analyze(csv,+el("cut").value));
    const names = [...sets[0].stats.keys()];
    if (sets.some(s=>s.stats.size!==names.length || names.some(n=>!s.stats.has(n))))
      throw Error("Subject names differ. Match the columns before comparing.");
    const value = (s,n) => s.stats.get(n)[metric];
    names.sort((a,b)=>value(sets[0],b)-value(sets[0],a));
    const max = metric==="sum" ? Math.max(1,...sets.flatMap(s=>names.map(n=>value(s,n)))) : 100;
    el("legend").textContent = sets.map((s,i)=>
      (i?"B · Previous":"A · Current")+" ("+s.n+" students) — "+s.all.toFixed(1)+"% passed every subject").join("   |   ");
    if (metric==="sum" && sets.length===2 && sets[0].n!==sets[1].n)
      el("status").textContent="Batch sizes differ. Compare averages for marks per student.";
    for (const name of names) {
      const title=document.createElement("h3");
      title.textContent=name;
      chart.append(title);
      sets.forEach((s,i)=>{
        const row=document.createElement("div"), v=value(s,name);
        row.className="row";
        row.innerHTML='<b></b><div class="track"><div class="fill"></div></div><span></span>';
        row.firstChild.textContent=i?"B":"A";
        const bar=row.querySelector(".fill");
        if(i) bar.classList.add("other");
        bar.style.width=100*v/max+"%";
        row.lastChild.textContent=Number(v.toFixed(2))+(metric==="pass"?"%":"");
        chart.append(row);
      });
    }
  } catch(e) { el("status").textContent=e.message; }
}
async function load(sample) {
  const seq=++revision;
  data=[];
  try {
    const files=["current","previous"].map(id=>el(id).files[0]);
    if(sample) for(const id of ["current","previous"]) el(id).value="";
    else if(!files[0]) return draw();
    const next=await Promise.all(sample ? ["current","previous"].map(async id=>{
      const res=await fetch("/samples/"+id+".csv");
      if(!res.ok) throw Error("Sample unavailable.");
      return res.text();
    }) : files.filter(Boolean).map(f=>f.text()));
    if(seq===revision){data=next;draw();}
  } catch(e){if(seq===revision){draw();el("status").textContent=e.message;}}
}
el("demo").onclick=()=>load(true);
for(const id of ["current","previous"]) el(id).onchange=()=>load(false);
el("metric").onchange=el("cut").oninput=draw;
document.querySelector("form").onsubmit=async e=>{
  e.preventDefault();
  if(!data.length) return draw();
  const seq=revision, button=e.target.querySelector("button");
  button.disabled=true;
  el("status").textContent="Reading your question…";
  try {
    const r=await fetch("/api/intent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:el("question").value})});
    const result=await r.json();
    if(seq!==revision)return;
    if(!r.ok)throw Error(result.detail);
    if(result.metric==="clarify")throw Error("Choose totals, averages or pass rates for all subjects.");
    el("metric").value=result.metric;
    draw();
  }catch(err){if(seq===revision)el("status").textContent=err.message;}
  finally{button.disabled=false;}
};
