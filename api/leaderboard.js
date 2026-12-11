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
    const legacy = r.revision === undefined;
    const total = legacy ? 40 : 80;
    const finishPattern = legacy
      ? /^(Perfect|Sideways|Missed|L[1-5] · (Out of hearts!|Target missed!|Missed the curtain call!))$/
      : /^(Perfect|Sideways|Missed|L(?:[1-9]|10) · (Cleared|Out of hearts!|Target missed!|Missed the curtain call!))$/;
    if ((!legacy && (r.total !== total || !Number.isInteger(r.revision) || r.revision < 1 || r.revision > 11)) ||
        typeof r.player !== 'string' || !r.player.trim() || r.player.length > 18 ||
        !Number.isInteger(r.score) || r.score < 0 || r.score > 100000 ||
        !Number.isInteger(r.cannons) || r.cannons < 0 || r.cannons > total ||
        !finishPattern.test(r.finish) ||
        typeof r.id !== 'string' || !/^[a-f0-9-]{36}$/.test(r.id)) return res.status(400).json({error:'Invalid run'});
    const member = JSON.stringify({time:Date.now(),id:r.id,player:r.player.trim(),score:r.score,cannons:r.cannons,total,finish:r.finish,revision:r.revision});
    // Compare revisions and replace the previous checkpoint in one Redis operation.
    const update = `
      local prior = tonumber(redis.call('GET', KEYS[2]) or '0')
      local rev = tonumber(ARGV[3])
      if prior >= rev then return 0 end
      for _, member in ipairs(redis.call('ZRANGE', KEYS[1], 0, 19)) do
        local row = cjson.decode(member)
        if row.id == ARGV[4] then
          if (row.revision or 1) >= rev then return 0 end
          redis.call('ZREM', KEYS[1], member)
          break
        end
      end
      redis.call('SET', KEYS[2], rev, 'EX', 86400)
      redis.call('ZADD', KEYS[1], ARGV[1], ARGV[2])
      redis.call('ZREMRANGEBYRANK', KEYS[1], 20, -1)
      return 1`;
    commands.push(['EVAL',update,2,key,key+':seen:'+r.id,-r.score,member,r.revision || 1,r.id]);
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
