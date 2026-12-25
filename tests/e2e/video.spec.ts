import {test,expect} from '@playwright/test'

test('video-first lesson layout tracks playing video when the tab is hidden',async({page})=>{
 await page.clock.install()
 await page.addInitScript(()=>{
  let hidden=false
  Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden})
  Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>hidden?'hidden':'visible'})
  const win=window as any
  win.__setHidden=(value:boolean)=>{hidden=value;document.dispatchEvent(new Event('visibilitychange'))}
  win.YT={Player:class {
   private state=2
   private position=0
   private started=0
   private events:any
   constructor(element:HTMLElement,options:any){
    this.events=options.events
    this.position=options.playerVars.start||0
    element.textContent='Mock video player'
    win.__video=this
    queueMicrotask(()=>this.events.onReady({target:this}))
   }
   getCurrentTime(){return this.position+(this.state===1?(performance.now()-this.started)/1000:0)}
   getDuration(){return 90}
   getPlaybackRate(){return 1}
   playVideo(){if(this.state===1)return;this.started=performance.now();this.state=1;this.events.onStateChange({data:1,target:this})}
   pauseVideo(){this.position=this.getCurrentTime();this.state=2;this.events.onStateChange({data:2,target:this})}
   seekTo(time:number){this.position=time;this.started=performance.now()}
   destroy(){}
  }}
 })
 await page.goto('/')
 await page.getByRole('button',{name:'Add course',exact:true}).click()
 await page.getByRole('button',{name:'Build manually'}).click()
 await page.getByLabel('Course title (optional)').fill('Video course')
 await page.getByRole('button',{name:'Preview course'}).click()
 await page.getByRole('button',{name:'Save course'}).click()
 await page.getByRole('button',{name:'Add lesson'}).click()
 await page.getByLabel('Title',{exact:true}).fill('Practice lesson')
 await page.getByLabel('Lesson type').selectOption('video')
 await page.getByLabel('Source link').fill('https://youtu.be/bU5J2jXpCJ8')
 await page.getByLabel('End (seconds, 0 for full)').fill('90')
 await page.getByRole('button',{name:'Save lesson'}).click()
 await page.getByRole('link',{name:/Practice lesson/}).click()
 await expect(page.getByText('Mock video player')).toBeVisible()
 await expect(page.getByRole('heading',{name:'Lesson notes'})).toHaveCount(0)
 await page.getByRole('button',{name:'Notes',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Lesson notes'})).toBeVisible()
 await page.getByRole('button',{name:'Focus mode'}).click()
 await expect(page.getByRole('heading',{name:'Course content'})).toHaveCount(0)
 await expect(page.getByRole('heading',{name:'Lesson notes'})).toHaveCount(0)
 await page.getByRole('button',{name:'Exit focus'}).click()
 await expect(page.getByRole('heading',{name:'Lesson notes'})).toBeVisible()
 await page.getByRole('button',{name:'Notes',exact:true}).first().click()

 await page.evaluate(()=>{const win=window as any;win.__video.playVideo();win.__setHidden(true)})
 await expect(page.getByRole('status').filter({hasText:'Tracking'})).toBeVisible()
 await page.clock.runFor(6200)
 await page.evaluate(()=>{(window as any).__video.pauseVideo()})
 await expect(page.getByRole('status').filter({hasText:'Paused'})).toBeVisible()
 const session=page.getByText(/This session/)
 await expect(session).not.toContainText('0:00:00')
 const tracked=await session.innerText()
 await page.clock.runFor(2000)
 await expect(session).toHaveText(tracked)
 await expect(page.getByText(/% lesson progress/)).not.toHaveText('0% lesson progress')
 await page.reload()
 await expect(page.getByText(/% lesson progress/)).not.toHaveText('0% lesson progress')
})
