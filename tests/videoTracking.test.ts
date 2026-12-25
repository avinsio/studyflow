import {describe,it,expect} from 'vitest'
import {playbackCredit,type PlaybackSample} from '../src/videoTracking'
const sample=(mediaTime:number,observedAt:number,rate=1):PlaybackSample=>({mediaTime,observedAt,rate})
describe('video playback tracking',()=>{
 it('credits normal foreground playback',()=>{
  expect(playbackCredit(sample(10,1000),sample(10.5,1500))).toEqual({range:[10,10.5],seconds:.5})
 })
 it('credits long background/PiP polling gaps',()=>{
  expect(playbackCredit(sample(10,1000),sample(70,61000))).toEqual({range:[10,70],seconds:60})
 })
 it('counts actual wall time at faster playback speeds',()=>{
  expect(playbackCredit(sample(10,1000,2),sample(30,11000,2))).toEqual({range:[10,30],seconds:10})
 })
 it('does not credit stalled or backward playback',()=>{
  expect(playbackCredit(sample(10,1000),sample(10,61000))).toBeNull()
  expect(playbackCredit(sample(10,1000),sample(5,2000))).toBeNull()
 })
 it('rejects forward seek jumps',()=>{
  expect(playbackCredit(sample(10,1000),sample(40,1500))).toBeNull()
 })
 it('limits jitter to real elapsed time and clips to segment boundaries',()=>{
  expect(playbackCredit(sample(10,1000),sample(10.6,1500))?.seconds).toBe(.5)
  expect(playbackCredit(sample(9,1000),sample(13,5000),10,12)).toEqual({range:[10,12],seconds:2})
 })
 it('credits only observed media advancement after buffering',()=>{
  expect(playbackCredit(sample(10,1000),sample(15,61000))).toEqual({range:[10,15],seconds:5})
 })
})
