const $=s=>document.querySelector(s);
const g=(a,b)=>`linear-gradient(160deg,${a},${b})`;
let movies=[
 {id:"tt0145487",t:"Homem-Aranha",y:2002,m:121,n:7.4,c:g("#c0392b","#1b2a6b"),d:"Sam Raimi",e:"Tobey Maguire, Kirsten Dunst, Willem Dafoe",s:"Um estudante tímido é picado por uma aranha geneticamente modificada e passa a ter poderes extraordinários.",v:0},
 {id:"tt10872600",t:"Homem-Aranha: Sem Volta Para Casa",y:2021,m:148,n:8.2,c:g("#e67e22","#2c1a5a"),d:"Jon Watts",e:"Tom Holland, Zendaya, Benedict Cumberbatch",s:"Peter Parker pede ajuda ao Doutor Estranho e abre o multiverso.",v:1},
 {id:"tt5433140",t:"Velozes e Furiosos 10",y:2023,m:141,n:5.8,c:g("#555","#111"),d:"Louis Leterrier",e:"Vin Diesel, Jason Momoa, Michelle Rodriguez",s:"Dom Toretto enfrenta um inimigo que quer vingança contra toda a sua família.",v:0},
 {id:"tt6263850",t:"Deadpool & Wolverine",y:2024,m:128,n:7.6,c:g("#d62828","#f4c430"),d:"Shawn Levy",e:"Ryan Reynolds, Hugh Jackman",s:"Wade Wilson é recrutado pela AVT e forma uma dupla improvável com Wolverine.",v:0},
 {id:"tt6857112",t:"Nós",y:2019,m:116,n:6.8,c:g("#7a0f1a","#050505"),d:"Jordan Peele",e:"Lupita Nyong’o, Winston Duke",s:"Uma família é atacada por sombras sinistras que são cópias deles mesmos.",v:1},
 {id:"tt6208148",t:"Branca de Neve",y:2025,m:109,n:1.6,c:g("#2e7d32","#f9a825"),d:"Marc Webb",e:"Rachel Zegler, Gal Gadot",s:"Uma jovem princesa foge da rainha má e encontra abrigo com sete anões.",v:0},
 {id:"tt22022452",t:"Flow",y:2024,m:84,n:7.9,c:g("#0b1d3a","#2d6cdf"),d:"Gints Zilbalodis",e:"Animação sem diálogos",s:"Um gato precisa sobreviver a uma enchente em um barco com outros animais.",v:1},
 {id:"tt0000001",t:"Um Dia…",y:2025,m:110,n:6.5,c:g("#f08a24","#2a6a3a"),d:"A definir",e:"A definir",s:"Substitua pelos dados reais vindos da API.",v:0},
 {id:"tt0000002",t:"Farejando Vingança 2",y:2025,m:118,n:6.1,c:g("#1f6f8b","#e07a2f"),d:"A definir",e:"A definir",s:"Substitua pelos dados reais vindos da API.",v:0},
 {id:"tt11304740",t:"Mufasa: O Rei Leão",y:2024,m:118,n:6.5,c:g("#c9a24a","#3b6ea8"),d:"Barry Jenkins",e:"Aaron Pierre, Kelvin Harrison Jr.",s:"A história de origem de Mufasa, de órfão a rei das Terras do Reino.",v:0}
];
let filter="all",cur=null;
const show=id=>{["login","register","dash"].forEach(k=>$("#"+k).classList.toggle("hide",k!==id))};
window.go=show;
function render(){
  const q=$("#q").value.toLowerCase();
  $("#grid").innerHTML=movies.filter(m=>(filter=="all"||(filter=="seen")==!!m.v)&&m.t.toLowerCase().includes(q)).map(m=>`
  <button class="card ${m.v?"seen":""}" data-id="${m.id}">
    <div class="poster" style="background:${m.c}"><span class="imdb">★ ${m.n}</span><span class="chk" data-chk="${m.id}" role="button" aria-label="Marcar como visto">✓</span><span class="tint"></span><span class="mark">✓</span>${m.t.length>22?"":m.t}</div>
    <div class="t">${m.t}</div></button>`).join("")||'<p style="color:var(--mute)">Nenhum filme aqui ainda. Use “Adicionar” para buscar.</p>';
}
$("#grid").onclick=e=>{
  const c=e.target.closest("[data-chk]");
  if(c){const m=movies.find(x=>x.id==c.dataset.chk);m.v=1;render();return}
  const card=e.target.closest(".card");if(card)openDet(card.dataset.id);
};
document.querySelectorAll(".pill[data-f]").forEach(b=>b.onclick=()=>{filter=b.dataset.f;document.querySelectorAll(".pill").forEach(p=>p.classList.toggle("on",p===b));render()});
$("#q").oninput=render;
function openDet(id){
  cur=movies.find(x=>x.id==id);
  $("#dPic").style.background=cur.c;$("#dPic").textContent=cur.t;
  $("#dT").textContent=cur.t;$("#dS").textContent=cur.y+" • "+cur.m+" min";
  $("#dSyn").textContent=cur.s;$("#dDir").textContent=cur.d;$("#dCast").textContent=cur.e;
  $("#dTog").textContent=cur.v?"Mover para Pendentes":"Marcar como Visto";
  $("#detM").classList.remove("hide");
}
$("#dTog").onclick=()=>{cur.v=cur.v?0:1;$("#detM").classList.add("hide");render()};
$("#dRm").onclick=()=>{movies=movies.filter(m=>m!==cur);$("#detM").classList.add("hide");render()};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest(".ov").classList.add("hide"));
document.querySelectorAll(".ov").forEach(o=>o.onclick=e=>{if(e.target===o)o.classList.add("hide")});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".ov").forEach(o=>o.classList.add("hide"))});
/* busca OMDb (simulada) — trocar por fetch("https://www.omdbapi.com/?apikey=KEY&s="+termo) */
const db=[["tt0468569","Batman: O Cavaleiro das Trevas",2008,"#1c1c2e","#4a4a6a"],["tt1375666","A Origem",2010,"#1d3557","#a8dadc"],["tt0111161","Um Sonho de Liberdade",1994,"#6b4f2a","#d9c9a3"],["tt0816692","Interestelar",2014,"#0b132b","#e07a2f"]];
function results(){
  const q=$("#aq").value.toLowerCase();
  const r=q?db.filter(x=>x[1].toLowerCase().includes(q)):[];
  $("#res").innerHTML=r.map(x=>{const has=movies.some(m=>m.id==x[0]);return `<div class="row"><div class="th" style="background:${g(x[3],x[4])}"></div><div class="i"><div>${x[1]}</div><small>${x[2]}</small></div><button class="plus" data-add="${x[0]}" ${has?"disabled":""} aria-label="Adicionar">${has?"✓":"+"}</button></div>`}).join("")||(q?'<p style="color:var(--mute)">Nenhum resultado para essa busca.</p>':"");
}
$("#aq").oninput=results;
$("#res").onclick=e=>{
  const b=e.target.closest("[data-add]");if(!b)return;
  const x=db.find(d=>d[0]==b.dataset.add);
  /* aqui: fetch POST para o backend Java com { imdbId } */
  movies.push({id:x[0],t:x[1],y:x[2],m:120,n:8.0,c:g(x[3],x[4]),d:"—",e:"—",s:"Sinopse carregada da OMDb.",v:0});
  results();render();
};
$("#openAdd").onclick=()=>{$("#aq").value="";results();$("#addM").classList.remove("hide");$("#aq").focus()};
document.querySelectorAll("[data-eye]").forEach(b=>b.onclick=()=>{const i=$("#"+b.dataset.eye);i.type=i.type=="password"?"text":"password"});
render();
