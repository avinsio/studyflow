import {useEffect,useRef,useState} from 'react'
import {ExternalLink} from 'lucide-react'
import {mergeRanges,type Range,type StudyRecord,watchedSeconds,clock} from '../model'
import {playbackCredit,type PlaybackSample} from '../videoTracking'
let ytPromise:Promise<any>|null=null
function getYT():Promise<any>{const win=window as any;if(win.YT?.Player)return Promise.resolve(win.YT);if(!ytPromise)ytPromise=new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{ytPromise=null;reject(new Error('YouTube player unavailable.'))},15000);const callback=win.onYouTubeIframeAPIReady;win.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);callback?.();resolve(win.YT)};if(!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')){const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{clearTimeout(timeout);script.remove();ytPromise=null;reject(new Error('Could not load YouTube player.'))};document.head.appendChild(script)}});return ytPromise}

export function Video({lesson,progress,onProgress,onTime,onActivity,onEnd,seekRequest}:{lesson:StudyRecord;progress?:Record<string,any>;onProgress:(data:Record<string,any>)=>void;onTime:(time:number)=>void;onActivity:(seconds:number)=>void;onEnd:()=>void;seekRequest?:{time:number,key:number}}){
 const holder=useRef<HTMLDivElement>(null),player=useRef<any>(null),callbacks=useRef({onProgress,onTime,onActivity,onEnd}),[error,setError]=useState(''),[current,setCurrent]=useState(lesson.data.start||0),[isPlaying,setIsPlaying]=useState(false),[sessionSeconds,setSessionSeconds]=useState(0)
 callbacks.current={onProgress,onTime,onActivity,onEnd}
 const data=lesson.data;const start=Number(data.start||0),end=Number(data.end||0),rangeRef=useRef<Range[]>(progress?.ranges||[]),last=useRef<PlaybackSample|null>(null),playing=useRef(false),activeSeconds=useRef(0),trackedSeconds=useRef(0),lastSave=useRef(0),ended=useRef(false)
 const stopAt=end>start?end:Infinity

 useEffect(()=>{
  let disposed=false
  let timer:number|undefined
  rangeRef.current=progress?.ranges||[];last.current=null;playing.current=false;activeSeconds.current=0;trackedSeconds.current=0;ended.current=false;setError('');setSessionSeconds(0);setIsPlaying(false)

  const capture=(t:number)=>{
   const p=player.current
   if(!p||!Number.isFinite(t))return
   if(!playing.current){last.current=null;return}
   const rate=p.getPlaybackRate?.()||1
   const sample={mediaTime:t,observedAt:performance.now(),rate}
   if(last.current){
    const credit=playbackCredit(last.current,sample,start,stopAt)
    if(credit){
     rangeRef.current=mergeRanges([...rangeRef.current,credit.range],start,stopAt)
     activeSeconds.current+=credit.seconds
     trackedSeconds.current+=credit.seconds
     if(!disposed)setSessionSeconds(Math.floor(trackedSeconds.current))
    }
   }
   // Update the baseline even after rejected (seek) samples.
   last.current=sample
  }
  const persist=()=>{
   const p=player.current;if(!p)return
   try{
    const time=p.getCurrentTime()
    if(!Number.isFinite(time))return
    const duration=end>start?end-start:Math.max(0,(p.getDuration?.()||0)-start)
    const ranges=mergeRanges(rangeRef.current,start,stopAt)
    callbacks.current.onProgress({position:time,ranges,duration,...(duration>0&&watchedSeconds(ranges)>=duration*.98?{completed:true}:{}),lastAccessed:new Date().toISOString()})
    // The activity store discards sub-half-second sessions; retain them
    // until there is enough time to save.
    if(activeSeconds.current>=.5){
     callbacks.current.onActivity(activeSeconds.current)
     activeSeconds.current=0
    }
   }catch{/* player not ready */}
  }
  const flush=()=>{
   try{capture(player.current?.getCurrentTime())}catch{/* player not ready */}
   persist()
  }

  getYT().then(YT=>{
   if(disposed||!holder.current)return
   holder.current.innerHTML=''
   const target=document.createElement('div')
   holder.current.appendChild(target)
   player.current=new YT.Player(target,{
    videoId:data.videoId,width:'100%',height:'100%',
    playerVars:{start:Math.floor(Math.max(start,Math.min(progress?.position??start,end>start?end-1:Infinity))),...(end>start?{end:Math.ceil(end)}:{}),rel:0,playsinline:1,origin:location.origin},
    events:{
     onReady:()=>{
      lastSave.current=Date.now()
      timer=window.setInterval(()=>{
       const p=player.current;if(!p)return
       const t=p.getCurrentTime();if(!Number.isFinite(t))return
       setCurrent(t);callbacks.current.onTime(t)
       if(t<start-.5){p.seekTo(start,true);last.current=null;return}
       // Player state and media-time advance are authoritative, even in PiP
       // or a background tab. Polling frequency is not guaranteed by Chrome.
       capture(t)
       if(end>start&&t>=end-.1&&!ended.current){
        ended.current=true;p.pauseVideo();persist();callbacks.current.onEnd()
       }
       if(Date.now()-lastSave.current>5000){lastSave.current=Date.now();persist()}
      },500)
     },
     onStateChange:(e:any)=>{
      const p=player.current
      const isPlaying=e.data===1
      if(playing.current!==isPlaying){
       // Capture the final portion up to a pause/buffer/end before resetting.
       if(playing.current)capture(p.getCurrentTime())
       playing.current=isPlaying
       if(!disposed)setIsPlaying(isPlaying)
       last.current=null
       if(isPlaying)capture(p.getCurrentTime())
      }
      if(e.data===0&&!ended.current){ended.current=true;persist();callbacks.current.onEnd()}
      if(e.data===2)persist()
      if(isPlaying)ended.current=false
     },
     onPlaybackRateChange:()=>{if(playing.current)capture(player.current.getCurrentTime())},
     onError:()=>{playing.current=false;last.current=null;setIsPlaying(false);setError('This video cannot be embedded. Open it on YouTube.')}
    }
   })
  }).catch(e=>{if(!disposed)setError(e.message)})

  // Save promptly on tab changes without treating a hidden tab as a pause.
  document.addEventListener('visibilitychange',flush)
  window.addEventListener('pagehide',flush)
  return()=>{
   disposed=true;if(timer)clearInterval(timer)
   document.removeEventListener('visibilitychange',flush)
   window.removeEventListener('pagehide',flush)
   flush();playing.current=false;last.current=null
   try{player.current?.destroy()}catch{/* already destroyed */}player.current=null
  }
 },[lesson.id])
 useEffect(()=>{if(seekRequest&&player.current?.seekTo){const t=Math.max(start,Math.min(seekRequest.time,end>start?end:Infinity));player.current.seekTo(t,true);last.current=null}},[seekRequest])
 return <div><div className="video-frame"><div ref={holder} className="youtube-player"/>{(error||data.unavailable)&&<div className="video-error"><h3>Video unavailable in player</h3><p>{error||'The source is unavailable or cannot be embedded.'}</p><a href={data.url} rel="noreferrer" target="_blank" className="btn secondary">Open YouTube <ExternalLink size={16}/></a></div>}</div><div className="segment-strip"><span>Position {clock(current)} {end>start?'· Segment '+clock(start)+' – '+clock(end):''}</span><div className="playback-session"><span role="status" className={isPlaying?'tracking-status active':'tracking-status'}><i aria-hidden="true"/>{isPlaying?'Tracking':'Paused'}</span><span className="session-clock">This session <strong>{clock(sessionSeconds)}</strong></span></div></div></div>
}
