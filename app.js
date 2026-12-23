
const L=[
["Se apresentar","Hello, my name is Ana.|Olá, meu nome é Ana.","I am from Brazil.|Eu sou do Brasil.","Nice to meet you.|Prazer em conhecer você.","I am learning English.|Estou aprendendo inglês.","How are you?|Como você está?"],
["Rotina","I wake up early.|Eu acordo cedo.","I work every day.|Eu trabalho todo dia.","I am hungry.|Estou com fome.","I watch a series at night.|Vejo uma série à noite.","What time is it?|Que horas são?"],
["No aeroporto","Where is the gate?|Onde fica o portão?","Here is my passport.|Aqui está meu passaporte.","I have one suitcase.|Tenho uma mala.","The flight is late.|O voo está atrasado.","I am here to study.|Estou aqui para estudar."],
["Na rua","Where is the bus stop?|Onde fica o ponto de ônibus?","How much is it?|Quanto custa?","Can you help me?|Você pode me ajudar?","Turn left, please.|Vire à esquerda, por favor.","I am lost.|Estou perdido."],
["Na cafeteria","I would like a coffee.|Eu gostaria de um café.","Can I pay by card?|Posso pagar com cartão?","The bill, please.|A conta, por favor.","Water, please.|Água, por favor.","It is delicious.|Está delicioso."],
["Na casa de família","Can I use the kitchen?|Posso usar a cozinha?","What time is dinner?|A que horas é o jantar?","I am tired.|Estou cansado.","Thank you for everything.|Obrigado por tudo.","Could you repeat that?|Pode repetir?"],
["No trabalho","I am looking for a job.|Estou procurando emprego.","I can start tomorrow.|Posso começar amanhã.","I work part time.|Trabalho meio período.","I learn fast.|Eu aprendo rápido.","When do I get paid?|Quando eu recebo?"]
];
const app=document.getElementById('app');
let S={dias:[],feitas:[],rev:{}};
try{S=Object.assign(S,JSON.parse(localStorage.getItem('ingles')||'{}'))}catch(e){}
const salvar=()=>{try{localStorage.setItem('ingles',JSON.stringify(S))}catch(e){}};
const dia=d=>d.toLocaleDateString('sv');
function seq(){let d=new Date(),n=0;if(!S.dias.includes(dia(d)))d.setDate(d.getDate()-1);while(S.dias.includes(dia(d))){n++;d.setDate(d.getDate()-1)}return n}
function el(tag,txt,cls,pai=app){const e=document.createElement(tag);e.textContent=txt;if(cls)e.className=cls;if(cls==='en')e.lang='en';if(cls==='card')e.setAttribute('aria-live','polite');pai.append(e);return e}
function botao(txt,fn,cls,pai){const b=el('button',txt,cls,pai);b.onclick=fn;return b}
function falar(t,v){if(!window.speechSynthesis){el('p','Áudio indisponível aqui. Abra no Chrome ou Safari.').setAttribute('role','alert');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=v;speechSynthesis.speak(u)}
function tela(t,s){app.textContent='';scrollTo(0,0);el('h1',t);el('p',s,'soft')}
function errou(en){S.rev[en]={n:0,d:''};salvar()}
const pendentes=()=>L.flatMap((l,i)=>frases(i)).filter(([en])=>S.rev[en]&&S.rev[en].d!==dia(new Date()));
function revisar(f,n){
 if(n>=f.length){tela('Revisão concluída','Cada frase sai da lista depois de 2 acertos em dias diferentes.');botao('Voltar ao início',inicio);return}
 const [en,pt]=f[n];tela('Revisar erros',`Frase ${n+1} de ${f.length}. Escreva em inglês.`);
 el('p',pt,'en');const inp=el('input','');inp.setAttribute('aria-label','Sua resposta em inglês');inp.autocomplete='off';
 const b=botao('Conferir',()=>{const certo=limpa(inp.value)===limpa(en);b.remove();inp.readOnly=true;
  if(certo){const r=S.rev[en];r.n++;r.d=dia(new Date());if(r.n>=2)delete S.rev[en];const h=dia(new Date());if(!S.dias.includes(h))S.dias.push(h);salvar()}else errou(en);
  el('p',certo?'Certo!':'Compare: '+en,'card');falar(en,.8);botao('Continuar',()=>revisar(f,n+1))});
 botao('Voltar ao início',inicio,'alt');
}
function inicio(){
 tela('Inglês todo dia',`Sequência: ${seq()} dia(s). Lições feitas: ${S.feitas.length} de ${L.length}.`);
 const c=el('div','','card pass');
 el('p','Uma lição por dia, uns 15 minutos: ouça, repita em voz alta, faça o quiz e escreva.','',c);
 const r=pendentes();if(r.length)botao(`Revisar erros (${r.length})`,()=>revisar(r,0));
 L.forEach((l,i)=>botao(`${i+1}. ${l[0]}${S.feitas.includes(i)?' ✓':''}`,()=>estudar(i),'alt'));
}
const frases=i=>L[i].slice(1).map(x=>x.split('|'));
function estudar(i){
 tela(L[i][0],'Ouça cada frase e repita em voz alta 3 vezes.');
 frases(i).forEach(([en,pt])=>{const c=el('div','','card');el('p',en,'en',c);el('p',pt,'soft',c);botao('Ouvir',()=>falar(en,.95),'',c);botao('Ouvir devagar',()=>falar(en,.6),'alt',c)});
 botao('Fazer o quiz',()=>quiz(i,0,0));
 botao('Voltar ao início',inicio,'alt');
}
const mistura=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function quiz(i,n,p){
 const f=frases(i);if(n>=f.length)return escrever(i,0,p);
 const [en,pt]=f[n];tela('Quiz',`Pergunta ${n+1} de ${f.length}. O que significa?`);
 el('p',en,'en');let respondeu=false;
 mistura([pt,...mistura(f.filter(x=>x[1]!==pt)).slice(0,2).map(x=>x[1])]).forEach(op=>{const b=botao(op,()=>{if(respondeu)return;respondeu=true;const certo=op===pt;b.className=certo?'ok':'no';if(!certo){errou(en);el('p','Resposta certa: '+pt)}botao('Continuar',()=>quiz(i,n+1,p+certo))},'alt')});
}
const limpa=t=>t.toLowerCase().replace(/[’‘´`]/g,"'").replace(/\bi'?m\b/g,'i am').replace(/\bi'd\b/g,'i would').replace(/\b(it|what|where|here)'?s\b/g,'$1 is').replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();
function escrever(i,n,p){
 const f=frases(i);if(n>=3)return fim(i,p);
 const [en,pt]=f[n];tela('Escreva em inglês',`Frase ${n+1} de 3`);
 el('p',pt,'en');const inp=el('input','');inp.setAttribute('aria-label','Sua resposta em inglês');inp.autocomplete='off';
 const b=botao('Conferir',()=>{const certo=limpa(inp.value)===limpa(en);b.remove();inp.readOnly=true;if(!certo)errou(en);el('p',certo?'Certo!':'Compare: '+en,'card');falar(en,.8);botao('Continuar',()=>escrever(i,n+1,p+certo))});
}
function fim(i,p){
 if(!S.feitas.includes(i))S.feitas.push(i);
 const h=dia(new Date());if(!S.dias.includes(h))S.dias.push(h);salvar();
 tela('Lição concluída',`Você acertou ${p} de 8. Sequência: ${seq()} dia(s).`);
 el('p','Para fixar, grave um áudio de 1 minuto usando as frases de hoje.','card pass');
 botao('Refazer lição',()=>estudar(i),'alt');botao('Voltar ao início',inicio);
}
inicio();
