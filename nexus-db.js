/* Nexus Arcade — Supabase bağlantısı (tüm oyunlar için ortak). Önce supabase-js yüklenmeli. */
(function(){
  const URL="https://byvocqhvevwmmrlbfwvw.supabase.co";
  const KEY="sb_publishable_KNHhcdr5rhRBUintSowMJA_NxdRUDvU"; // herkese açık anahtar, sayfada olması güvenlidir
  let sb=null,ready=null;
  function init(){
    if(ready)return ready;
    ready=(async()=>{
      if(!window.supabase)return null;
      sb=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true}});
      let{data:{session}}=await sb.auth.getSession();
      if(!session){const r=await sb.auth.signInAnonymously();if(r.error){console.warn("Supabase giriş:",r.error.message);return null}session=r.data.session}
      return session;
    })().catch(e=>{console.warn(e);return null});
    return ready;
  }
  const run=async f=>{const s=await init();return s?f():null};
  window.NexusDB={
    init,
    profile:()=>run(async()=>{const{data}=await sb.from("profiles").select("*").eq("id",(await sb.auth.getUser()).data.user.id).single();return data}),
    setName:n=>run(async()=>{const id=(await sb.auth.getUser()).data.user.id;const{error}=await sb.from("profiles").update({name:n}).eq("id",id);return!error}),
    // maç bitince çağır: game = "satranc-ustasi" gibi, won = true/false, score = puan
    report:(game,won,score,oppElo)=>run(async()=>{const{data,error}=await sb.rpc("report_result",{p_game:game,p_won:!!won,p_score:Math.round(score||0),p_opp_elo:Math.round(oppElo||1200)});if(error){console.warn(error.message);return null}return data}),
    leaderboard:(n=50)=>run(async()=>(await sb.from("profiles").select("name,elo,wins").order("elo",{ascending:false}).limit(n)).data),
    gameBoard:(game,n=50)=>run(async()=>(await sb.from("scores").select("best,profiles(name)").eq("game",game).order("best",{ascending:false}).limit(n)).data),
    tournaments:()=>run(async()=>(await sb.from("tournaments").select("*").gt("ends_at",new Date().toISOString()).order("starts_at")).data),
    joinTournament:id=>run(async()=>!(await sb.rpc("join_tournament",{tid:id})).error),
    tournamentScore:(id,score)=>run(async()=>!(await sb.rpc("tournament_score",{tid:id,p_score:Math.round(score)})).error),
    tournamentBoard:(id,n=50)=>run(async()=>(await sb.from("tournament_entries").select("score,profiles(name)").eq("tournament_id",id).order("score",{ascending:false}).limit(n)).data)
  };
  init();
})();
