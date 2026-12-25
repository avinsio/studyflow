/** A sample of actual player media time and monotonic elapsed time. */
export type PlaybackSample = {mediaTime:number; observedAt:number; rate:number}

/**
 * Credit observed playback, not timer ticks. Hidden tabs can have very long
 * gaps between ticks. A media-time jump larger than the time that could
 * reasonably have played is probably a seek; do not count it.
 */
export function playbackCredit(previous:PlaybackSample,current:PlaybackSample,start=0,end=Infinity){
 const elapsed=(current.observedAt-previous.observedAt)/1000
 const rate=previous.rate
 const delta=current.mediaTime-previous.mediaTime
 if(!Number.isFinite(elapsed)||!Number.isFinite(rate)||!Number.isFinite(delta)||elapsed<=0||rate<=0||delta<=0)return null
 // Allow slight timing jitter without crediting more wall time than elapsed.
 if(delta/rate>elapsed+.35)return null
 const from=Math.max(start,previous.mediaTime),to=Math.min(end,current.mediaTime)
 if(to<=from)return null
 return {range:[from,to] as [number,number],seconds:Math.min(elapsed,(to-from)/rate)}
}
