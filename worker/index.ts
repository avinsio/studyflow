interface Env {SUPABASE_URL:string; SUPABASE_ANON_KEY:string; YOUTUBE_API_KEY?:string; GITHUB_TOKEN?:string; API_LIMITER?:{limit:(args:{key:string})=>Promise<{success:boolean}>}; ALLOWED_EMAILS?:string; SUPABASE_SERVICE_ROLE_KEY?:string}
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
const counters=new Map<string,{start:number;count:number}>()
const allowedGitRoute=(route:string)=>/^repos\/[\w.-]+\/[\w.-]+(?:\/(?:readme|git\/trees\/[\w.%+-]+|contents(?:\/[\w.%+@() -]+)*))?(?:\?(?:recursive=1|ref=[\w.%+-]+))?$/.test(route)&&!route.split(/[/?]/).some(p=>['.','..'].includes(decodeURIComponent(p)))
async function getJSON(url:string,headers:Record<string,string>={}){const r=await fetch(url,{headers,signal:AbortSignal.timeout(15000)});if(!r.ok){const data:any=await r.json().catch(()=>({}));throw new Error(r.status===403||r.status===429?'Provider quota or access limit reached. Try later or import manually.':data?.error?.message||data?.message||'Provider error '+r.status)}return r.json() as Promise<any>}
export default{async fetch(req:Request,env:Env):Promise<Response>{try{
 const url=new URL(req.url);if(!url.pathname.startsWith('/api/'))return json({error:'Not found'},404)
 if(!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY)return json({error:'Cloud authentication is not configured.'},503)
 const token=req.headers.get('Authorization');if(!token?.startsWith('Bearer '))return json({error:'Sign in first.'},401)
 const auth=await fetch(env.SUPABASE_URL.replace(/\/$/,'')+'/auth/v1/user',{headers:{apikey:env.SUPABASE_ANON_KEY,Authorization:token}});if(!auth.ok)return json({error:'Invalid session.'},401)
 const user:any=await auth.json();if(!user.id)return json({error:'Invalid account.'},401)
 if(env.ALLOWED_EMAILS&&(!user.email_confirmed_at||!env.ALLOWED_EMAILS.split(',').map(x=>x.trim().toLowerCase()).includes(user.email?.toLowerCase())))return json({error:'This account is not approved.'},403)
 if(env.API_LIMITER&&!(await env.API_LIMITER.limit({key:user.id})).success)return json({error:'Too many requests. Try again in a minute.'},429)
 const now=Date.now();if(counters.size>10000)for(const [id,entry] of counters)if(now-entry.start>60000)counters.delete(id)
 const limit=counters.get(user.id);if(!limit||now-limit.start>60000)counters.set(user.id,{start:now,count:1});else if(++limit.count>90)return json({error:'Too many requests. Try again in a minute.'},429)
 if(url.pathname==='/api/account'&&req.method==='DELETE'){if(!env.SUPABASE_SERVICE_ROLE_KEY)return json({error:'Account deletion is not configured. Contact your project administrator.'},503);const result=await fetch(env.SUPABASE_URL+'/auth/v1/admin/users/'+encodeURIComponent(user.id),{method:'DELETE',headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY}});return result.ok?json({deleted:true}):json({error:'Deletion failed.'},502)}
 if(req.method!=='GET')return json({error:'Method not allowed'},405)
 if(url.pathname==='/api/github'){const route=url.searchParams.get('route')??'';if(route.length>3000||!allowedGitRoute(route))return json({error:'Invalid GitHub API route.'},400);const headers={'Accept':'application/vnd.github+json','User-Agent':'StudyFlow',...(env.GITHUB_TOKEN?{Authorization:'Bearer '+env.GITHUB_TOKEN}:{})};const base=route.split('/').slice(0,3).join('/');if(env.GITHUB_TOKEN){const metadata=await getJSON('https://api.github.com/'+base,headers);if(metadata.private!==false)return json({error:'Only public repositories are supported.'},403);if(route===base)return json(metadata)}return json(await getJSON('https://api.github.com/'+route,headers))}
 if(url.pathname.startsWith('/api/youtube/')){if(!env.YOUTUBE_API_KEY)return json({error:'Set the YouTube API key in Worker secrets, or use manual import.'},503);const endpoint=url.pathname.split('/').pop();const id=url.searchParams.get('id')??'';if(!/^[\w,-]{2,650}$/.test(id))return json({error:'Invalid ID.'},400)
 const params=new URLSearchParams({key:env.YOUTUBE_API_KEY})
 if(endpoint==='video'){params.set('part','snippet,contentDetails,status');params.set('id',id);return json(await getJSON('https://www.googleapis.com/youtube/v3/videos?'+params))}
 if(endpoint==='playlist'){params.set('part','snippet,contentDetails');params.set('id',id);return json(await getJSON('https://www.googleapis.com/youtube/v3/playlists?'+params))}
 if(endpoint==='items'){params.set('part','snippet,contentDetails');params.set('playlistId',id);params.set('maxResults','50');const page=url.searchParams.get('page');if(page&&page.length<600)params.set('pageToken',page);return json(await getJSON('https://www.googleapis.com/youtube/v3/playlistItems?'+params))}
 }
 return json({error:'Not found'},404)
 }catch(e){return json({error:e instanceof Error?e.message:'Request failed'},502)}}}
