import {describe,it,expect} from 'vitest'
import {parseYouTube,parseDuration,parseClock,chapters,splitVideo,parseGitHub,repoCurriculum,manualPlaylist,linkedYouTubeLessons} from '../src/importers'
describe('video imports',()=>{
 it('parses videos, playlists and validates domain',()=>{expect(parseYouTube('https://youtu.be/dQw4w9WgXcQ').videoId).toBe('dQw4w9WgXcQ');expect(parseYouTube('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123').playlistId).toBe('PL123');expect(()=>parseYouTube('https://evil.example/watch?v=dQw4w9WgXcQ')).toThrow()})
 it('parses ISO and clock durations',()=>{expect(parseDuration('PT6H1M2S')).toBe(21662);expect(parseClock('6:00:00')).toBe(21600);expect(()=>parseClock('2:99')).toThrow()})
 it('creates exactly twelve 30 minute segments',()=>{const ls=splitVideo('dQw4w9WgXcQ',21600,30);expect(ls).toHaveLength(12);expect(ls[11].start).toBe(19800);expect(ls[11].end).toBe(21600)})
 it('handles a short final segment and no invented titles',()=>{const ls=splitVideo('dQw4w9WgXcQ',1850,15);expect(ls.map(x=>x.duration)).toEqual([900,900,50]);expect(ls[2].title).toBe('Part 3')})
 it('splits using chapters and preserves titles',()=>{const ls=splitVideo('dQw4w9WgXcQ',200,30,chapters('0:00 Intro\n1:00 Arrays\n2:30 Practice',200));expect(ls.map(x=>x.title)).toEqual(['Intro','Arrays','Practice']);expect(ls.map(x=>x.duration)).toEqual([60,90,50])})
 it('rejects invalid boundaries and accepts manual playlist',()=>{expect(()=>splitVideo('dQw4w9WgXcQ',100,30,[{title:'Bad',start:120}])).toThrow();expect(manualPlaylist('https://youtu.be/dQw4w9WgXcQ | Example | 0:04:30')[0].lessons[0].duration).toBe(270)})
})
describe('GitHub learning curriculum',()=>{
 it('extracts distinct public video links from README',()=>{expect(linkedYouTubeLessons('[Intro](https://youtu.be/dQw4w9WgXcQ) [Again](https://www.youtube.com/watch?v=dQw4w9WgXcQ) [Website](https://example.com)').map(l=>l.title)).toEqual(['Intro'])})
 it('parses repo and file URL',()=>{expect(parseGitHub('https://github.com/my-org/course/blob/main/01/lesson.ipynb')).toEqual({owner:'my-org',repo:'course',ref:'main',path:'01/lesson.ipynb',single:true})})
 it('preserves syllabus link order and filters artifacts',()=>{const tree=['README.md','02/model.ipynb','01/intro.md','package-lock.json','node_modules/foo.js','build/r.js','03/extra.py'].map(path=>({path,type:'blob'}));const modules=repoCurriculum({owner:'me',repo:'course',ref:'main',path:'',single:false},tree,'[Model](02/model.ipynb)\n[Intro](01/intro.md)');expect(modules.map(m=>m.title)).toEqual(['Overview','02','01','03']);expect(modules[1].lessons[0].type).toBe('notebook');expect(modules.flatMap(m=>m.lessons)).toHaveLength(4)})
})
