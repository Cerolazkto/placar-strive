// Dados do placar no Supabase. Qualquer pessoa lê placar_docs; para gravar, a senha do
// organizador vai junto e é conferida no banco (placar.sql).
export const COLECOES=['matches','camp','entry','players','art'];
const erro=(message,code)=>Object.assign(Error(message),{code});

export function criarQuadro(client,{guardar=globalThis.localStorage,visivel=()=>!globalThis.document?.hidden,rapido=5000,lento=20000}={}){
  const ouvintes={},docs=Object.fromEntries(COLECOES.map(c=>[c,{}]));
  let senha='',pronto=false,versao=0,vivo=false,avisar=()=>{},ultima=0,timer=null;
  try{senha=guardar?.getItem('placar-senha')||'';}catch{}
  const emitir=c=>ouvintes[c]?.next({docs:Object.entries(docs[c]).map(([id,v])=>({id,exists:true,data:()=>v})),metadata:{fromCache:false}});
  async function ler(){
    const v=versao;ultima=Date.now();
    const {data,error}=await client.from('placar_docs').select('col,id,data');
    if(error){if(['PGRST205','42P01'].includes(error.code))for(const c in ouvintes)ouvintes[c].falha?.(error);return;}
    if(v!==versao)return ler();// alguém gravou por aqui enquanto a leitura vinha
    for(const c of COLECOES)docs[c]={};
    for(const r of data??[])if(docs[r.col])docs[r.col][r.id]=r.data;
    pronto=true;COLECOES.forEach(emitir);
  }
  const logo=()=>{clearTimeout(timer);timer=setTimeout(()=>ler().catch(()=>{}),120);};
  async function gravar(c,id,valor){
    versao++;
    const {error}=await client.rpc('placar_salvar',{senha,colecao:c,doc:id,valor});
    versao++;
    if(error){
      if(error.code==='28P01'){sair();throw erro('senha incorreta','invalid_argument');}
      throw erro(error.message,'unavailable');
    }
    if(valor)docs[c][id]=valor;else delete docs[c][id];
    emitir(c);
  }
  async function entrar(s){
    const {data,error}=await client.rpc('placar_conferir',{senha:s});
    if(error)throw erro(error.message,'unavailable');
    if(!data)return false;
    senha=s;try{guardar?.setItem('placar-senha',s);}catch{}
    avisar(true);return true;
  }
  // Inscrição do participante: a chave fica só neste aparelho; o código público sai dela.
  function minhaChave(){
    let k='';try{k=guardar?.getItem('placar-chave')||'';}catch{}
    if(!k){k=crypto.randomUUID()+crypto.randomUUID();try{guardar?.setItem('placar-chave',k);}catch{}}
    return k;
  }
  async function meuCodigo(){
    const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(minhaChave())));
    return 'p'+Array.from(h,b=>b.toString(16).padStart(2,'0')).join('').slice(0,24);
  }
  async function participante(nome,args){
    versao++;
    const {error}=await client.rpc(nome,{chave:minhaChave(),...args});
    versao++;
    if(error)throw erro(error.code==='P0001'?error.message:error.code==='PGRST202'?'As inscrições pelo site ainda não foram ligadas. Avise o organizador.':'Não deu para enviar agora. Tente de novo.',error.code);
    await ler();
  }
  const inscrever=(nome,bonecos)=>participante('placar_inscrever',{nome,bonecos});
  const desistir=()=>participante('placar_desistir',{});
  function sair(){senha='';try{guardar?.removeItem('placar-senha');}catch{}avisar(false);}
  const db={
    doc:p=>{const [c,id]=p.split('/');return{set:v=>gravar(c,id,v),delete:()=>gravar(c,id,null),get:async()=>{await ler();return{exists:id in docs[c],data:()=>docs[c][id]};}};},
    collection:c=>({onSnapshot:(next,falha)=>{ouvintes[c]={next,falha};if(pronto)emitir(c);}})
  };
  let relogio=null;
  function iniciar(){
    logo();
    client.channel?.('placar').on('postgres_changes',{event:'*',schema:'public',table:'placar_docs'},logo)
      .subscribe(s=>{vivo=s==='SUBSCRIBED';if(vivo)logo();});
    // Reserva: se o tempo real cair, continua conferindo de tempos em tempos.
    relogio=setInterval(()=>{if(visivel()&&Date.now()-ultima>=(vivo?lento:rapido))logo();},1000);
  }
  return {db,ler,meuCodigo,inscrever,desistir,entrar,sair,iniciar,parar:()=>{clearInterval(relogio);clearTimeout(timer);},organizador:()=>!!senha,aoMudarAcesso:f=>{avisar=f;}};
}
