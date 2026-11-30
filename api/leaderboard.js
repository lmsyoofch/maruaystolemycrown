const key = 'maruay:global:20:v1';
module.exports = async function leaderboard(req, res) {
  res.setHeader('Cache-Control','no-store');
  const post = req.method === 'POST';
  if (!post && req.method !== 'GET') return res.status(405).end();
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return res.status(503).json({error:'Leaderboard unavailable'});
  const commands = [];
  if (post) {
    const r = req.body || {};
    if (typeof r.player !== 'string' || !r.player.trim() || r.player.length > 18 ||
        !Number.isInteger(r.score) || r.score < 0 || r.score > 100000 ||
        !Number.isInteger(r.cannons) || r.cannons < 0 || r.cannons > 40 ||
        !/^(Perfect|Sideways|Missed|L[1-5] · (Out of hearts!|Target missed!|Missed the curtain call!))$/.test(r.finish) ||
        typeof r.id !== 'string' || !/^[a-f0-9-]{36}$/.test(r.id)) return res.status(400).json({error:'Invalid run'});
    const member = JSON.stringify({time:Date.now(),id:r.id,player:r.player.trim(),score:r.score,cannons:r.cannons,total:40,finish:r.finish});
    // Atomic insertion and trim. Earlier timestamps sort first for equal scores.
    commands.push(['EVAL',"if redis.call('SET',KEYS[2],'1','NX','EX',86400) then redis.call('ZADD',KEYS[1],ARGV[1],ARGV[2]); redis.call('ZREMRANGEBYRANK',KEYS[1],20,-1) end; return 1",2,key,key+':seen:'+r.id,-r.score,member]);
  }
  commands.push(['ZRANGE',key,0,19]);
  try {
    const response = await fetch(url+'/multi-exec',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(commands)});
    if (!response.ok) throw Error();
    const result=await response.json();
    if (result.some(item=>item.error)) throw Error();
    return res.json({runs:result.at(-1).result.map(item=>JSON.parse(item))});
  } catch {return res.status(503).json({error:'Leaderboard unavailable'});}
};
