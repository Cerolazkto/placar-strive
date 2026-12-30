import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_KEY} from './config.js';
import {criarQuadro} from './quadro.js';
let quadro=null;
if(SUPABASE_URL&&SUPABASE_KEY){
  quadro=criarQuadro(createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:false}}));
  quadro.iniciar();
  addEventListener('visibilitychange',()=>{if(!document.hidden)quadro.ler().catch(()=>{});});
}
window.placarPronto(quadro);
