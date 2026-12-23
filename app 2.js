const L=[
["Se apresentar","Hello, my name is Ana.|Olá, meu nome é Ana.","I am from Brazil.|Eu sou do Brasil.","Nice to meet you.|Prazer em conhecer você.","I am learning English.|Estou aprendendo inglês.","How are you?|Como você está?"],
["Rotina","I wake up early.|Eu acordo cedo.","I work every day.|Eu trabalho todo dia.","I am hungry.|Estou com fome.","I watch a series at night.|Vejo uma série à noite.","What time is it?|Que horas são?"],
["No aeroporto","Where is the gate?|Onde fica o portão?","Here is my passport.|Aqui está meu passaporte.","I have one suitcase.|Tenho uma mala.","The flight is late.|O voo está atrasado.","I am here to study.|Estou aqui para estudar."],
["Na rua","Where is the bus stop?|Onde fica o ponto de ônibus?","How much is it?|Quanto custa?","Can you help me?|Você pode me ajudar?","Turn left, please.|Vire à esquerda, por favor.","I am lost.|Estou perdido."],
["Na cafeteria","I would like a coffee.|Eu gostaria de um café.","Can I pay by card?|Posso pagar com cartão?","The bill, please.|A conta, por favor.","Water, please.|Água, por favor.","It is delicious.|Está delicioso."],
["Na casa de família","Can I use the kitchen?|Posso usar a cozinha?","What time is dinner?|A que horas é o jantar?","I am tired.|Estou cansado.","Thank you for everything.|Obrigado por tudo.","Could you repeat that?|Pode repetir?"],
["No trabalho","I am looking for a job.|Estou procurando emprego.","I can start tomorrow.|Posso começar amanhã.","I work part time.|Trabalho meio período.","I learn fast.|Eu aprendo rápido.","When do I get paid?|Quando eu recebo?"]
];
const app=document.getElementById('app'),nav=document.querySelector('nav');
let S={dias:[],feitas:[],rev:{}};
try{S=Object.assign(S,JSON.parse(localStorage.getItem('ingles')||'{}'))}catch(e){}
const salvar=()=>{try{localStorage.setItem('ingles',JSON.stringify(S))}catch(e){}};
const dia=(d=new Date())=>d.toLocaleDateString('sv');
function seq(){let d=new Date(),n=0;if(!S.dias.includes(dia(d)))d.setDate(d.getDate()-1);while(S.dias.includes(dia(d))){n++;d.setDate(d.getDate()-1)}return n}
function el(tag,txt='',cls='',pai=app){const e=document.createElement(tag);e.textContent=txt;if(cls)e.className=cls;pai.append(e);return e}
const botao=(t,fn,cls,pai)=>{const b=el('button',t,cls,pai);b.onclick=fn;return b};
const en_=(t,pai)=>{const e=el('p',t,'en',pai);e.lang='en';return e};
let voz,fala;
const vozes=()=>{if(window.speechSynthesis){const v=speechSynthesis.getVoices();voz=v.find(x=>x.name==='Samantha')||v.find(x=>x.lang==='en-US')||v.find(x=>x.lang.startsWith('en'))}};
vozes();if(window.speechSynthesis)speechSynthesis.onvoiceschanged=vozes;
function falar(t,r=.9){
 if(!window.speechSynthesis){el('p','Este navegador não tem áudio. Abra no Safari.','card');return}
 const s=speechSynthesis;if(s.speaking||s.pending)s.cancel();if(!voz)vozes();
 fala=new SpeechSynthesisUtterance(t);fala.lang='en-US';if(voz)fala.voice=voz;fala.rate=r;s.speak(fala);s.resume();
}
function tela(titulo,sub,aba){
 app.textContent='';scrollTo(0,0);
 if(aba!=='Início')botao('‹ Início',inicio,'voltar');
 el('h1',titulo);if(sub)el('p',sub,'soft');
 [...nav.children].forEach(b=>b.toggleAttribute('aria-current',b.textContent===aba));
}
const frases=i=>L[i].slice(1).map(x=>x.split('|'));
const pendentes=()=>L.flatMap((l,i)=>frases(i)).filter(([e])=>S.rev[e]&&S.rev[e].d!==dia());
function errou(e){S.rev[e]={n:0,d:''};salvar()}
const marcar=()=>{if(!S.dias.includes(dia()))S.dias.push(dia());salvar()};
function inicio(){
 tela('Inglês todo dia','15 minutos por dia: ouvir, repetir, testar e escrever.','Início');
 const g=el('div','','stats');
 [[seq(),'dias seguidos'],[S.feitas.length+'/'+L.length,'lições'],[pendentes().length,'para revisar']].forEach(([n,t])=>{const c=el('div','','card',g);el('strong',n,'',c);el('span',t,'soft',c)});
 let p=L.findIndex((l,i)=>!S.feitas.includes(i));if(p<0)p=0;
 const c=el('div','','card destaque');el('p','Próxima lição','soft',c);el('h2',L[p][0],'',c);botao('Começar',()=>estudar(p),'',c);
 botao('Testar o som',()=>falar('Hello! Your audio is working.'),'alt');
 el('p','Sem som? Desligue o modo silencioso do iPhone e aumente o volume.','soft');
}
function licoes(){tela('Lições','Siga a ordem ou escolha um tema.','Lições');L.forEach((l,i)=>botao(`${i+1}. ${l[0]}${S.feitas.includes(i)?' ✓':''}`,()=>estudar(i),'alt'))}
function estudar(i){
 tela(L[i][0],'Passo 1 de 3: ouça e repita cada frase 3 vezes.','Lições');
 frases(i).forEach(([e,pt])=>{const c=el('div','','card');en_(e,c);el('p',pt,'soft',c);const r=el('div','','par',c);botao('▶ Ouvir',()=>falar(e),'',r);botao('Devagar',()=>falar(e,.6),'alt',r)});
 botao('Ir para o quiz',()=>quiz(i,0,0));
}
const mistura=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function quiz(i,n,p){
 const f=frases(i);if(n>=f.length)return escrever(f.slice(0,3),0,p,i);
 const [e,pt]=f[n];tela('Quiz',`Passo 2 de 3: pergunta ${n+1} de ${f.length}`,'Lições');en_(e);let ok=false;
 mistura([pt,...mistura(f.filter(x=>x[1]!==pt)).slice(0,2).map(x=>x[1])]).forEach(op=>{const b=botao(op,()=>{if(ok)return;ok=true;const certo=op===pt;b.className=certo?'ok':'no';if(!certo){errou(e);el('p','Resposta certa: '+pt,'card')}botao('Continuar',()=>quiz(i,n+1,p+certo))},'alt')});
}
const limpa=t=>t.toLowerCase().replace(/[’‘´`]/g,"'").replace(/\bi'?m\b/g,'i am').replace(/\bi'd\b/g,'i would').replace(/\b(it|what|where|here)'?s\b/g,'$1 is').replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();
function escrever(f,n,p,i){
 const rev=i===undefined;
 if(n>=f.length){if(!rev&&!S.feitas.includes(i))S.feitas.push(i);marcar();tela(rev?'Revisão concluída':'Lição concluída',rev?'Cada frase sai da lista com 2 acertos em dias diferentes.':`Você acertou ${p} de 8. Agora grave um áudio de 1 minuto com essas frases.`,rev?'Revisar':'Lições');botao('Voltar ao início',inicio);return}
 const [e,pt]=f[n];tela(rev?'Revisar':'Escreva em inglês',(rev?'':'Passo 3 de 3: ')+`frase ${n+1} de ${f.length}`,rev?'Revisar':'Lições');
 el('p',pt,'en');const inp=el('input');inp.setAttribute('aria-label','Resposta em inglês');inp.autocomplete='off';
 const b=botao('Conferir',()=>{const certo=limpa(inp.value)===limpa(e);b.remove();inp.readOnly=true;
  if(!certo)errou(e);else if(rev){const r=S.rev[e];r.n++;r.d=dia();if(r.n>=2)delete S.rev[e];salvar()}
  el('p',certo?'Certo!':'Compare: '+e,'card');botao('▶ Ouvir',()=>falar(e),'alt');botao('Continuar',()=>escrever(f,n+1,p+certo,i))});
}
function revisar(){const f=pendentes();if(f.length)return escrever(f,0,0);tela('Revisar','Nada para revisar agora. As frases que você errar aparecem aqui.','Revisar')}
const G=[
["Verbo to be (ser/estar)","I am, you are, he/she/it is, we are, they are.","She is tired."],
["Presente simples","Para rotina. Com he, she e it, o verbo ganha s.","He works every day."],
["Perguntas com to be","O verbo vem antes da pessoa.","Are you lost?"],
["Perguntas com do e does","Use do ou does para os outros verbos.","Do you study English?"],
["Negativas","Use not depois de am, is, are; ou don't e doesn't.","I don't understand."],
["Pedidos educados","Can you…? e Could you…? pedem ajuda. I would like é “eu gostaria”.","Could you help me?"]
];
function guia(){tela('Guia','O essencial de gramática para entender as frases.','Guia');G.forEach(([t,x,e])=>{const d=el('details','','card');el('summary',t,'',d);el('p',x,'',d);en_(e,d);botao('▶ Ouvir',()=>falar(e),'alt',d)})}
[['Início',inicio],['Lições',licoes],['Revisar',revisar],['Guia',guia]].forEach(([t,f])=>botao(t,f,'',nav));
inicio();
