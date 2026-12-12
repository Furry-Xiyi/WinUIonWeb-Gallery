import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright')
const server=process.env.GALLERY_SOUND_TEST_URL?null:await preview({preview:{host:'127.0.0.1',port:0}})
const url=process.env.GALLERY_SOUND_TEST_URL??('http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/')
const browser=await chromium.launch({channel:'msedge'})
try{
  for(const [locale,width] of [['en-US',1440],['zh-CN',740]]){
    const zh=locale==='zh-CN'
    const page=await browser.newPage({locale,viewport:{width,height:900},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      window.__gallerySounds=0
      window.__galleryCueFrames=[]; window.__galleryStarts=[]
      const play=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(...args){
        const result=play.apply(this,args)
        window.__gallerySounds++; window.__galleryStarts.push(this.context.currentTime)
        if(this.buffer) window.__galleryCueFrames.push(Math.round(this.buffer.length*96000/this.buffer.sampleRate))
        return result
      }
    })
    await page.goto(url+'settings',{waitUntil:'domcontentloaded'})
    const intro=page.locator('.content-dialog-close[data-template-part=CloseButton]')
    await intro.click()
    const sound=page.getByRole('switch',{name:zh?'\u58f0\u97f3':'Sound',exact:true})
    await sound.waitFor()
    const content=page.locator('.win-settings-card-content').filter({has:sound})
    assert.equal(await content.count(),1)
    const assertStateLabel=async(control,active,leading,override)=>{
      const label=control.locator('.win-switch-label')
      const track=control.locator('.win-switch .track')
      const expected=override??(zh?(active?'开':'关'):(active?'On':'Off'))
      assert.equal((await label.textContent()).trim(),expected)
      const textBox=await label.boundingBox()
      const trackBox=await track.boundingBox()
      assert.ok(textBox&&trackBox)
      assert.ok(leading?textBox.x+textBox.width<trackBox.x:trackBox.x+trackBox.width<textBox.x,
        leading?'SettingsCard state text must precede the switch track':'Standalone switch must retain the trailing label')
      const controlBox=await control.boundingBox()
      assert.ok(controlBox)
      if(leading){
        const card=await content.locator('xpath=ancestor::*[contains(@class,"win-settings-card")][not(contains(@class,"win-settings-card-surface"))][1]').boundingBox()
        assert.ok(card)
        assert.ok(Math.abs(card.x+card.width-trackBox.x-trackBox.width-17)<1,
          'The switch track must align with the right padding, not leave room for the standalone 154px minimum')
        assert.ok(Math.abs(trackBox.x-(textBox.x+textBox.width)-12)<1, 'Toolkit reserves a 12px label-to-track gap')
        assert.ok(Math.abs(controlBox.height-36)<1,'Toolkit compact switch interaction area is 36px high')
        assert.ok(Math.abs(trackBox.width-40)<1&&Math.abs(trackBox.height-20)<1,'The track remains 40x20')
      }else{
        assert.ok(controlBox.height>=40,'Standalone switch keeps its normal interaction height')
      }
    }
    assert.equal(await sound.getAttribute('aria-checked'),'false')
    await assertStateLabel(sound,false,true)
    await sound.click()
    await page.waitForFunction(()=>localStorage.getItem('winui-ui-sounds')==='true')
    await page.reload({waitUntil:'domcontentloaded'})
    await intro.click()
    await sound.waitFor()
    assert.equal(await sound.getAttribute('aria-checked'),'true')
    await assertStateLabel(sound,true,true)
    const assertOneCue=async(action,expectedFrames)=>{
      const before=await page.evaluate(()=>window.__gallerySounds)
      await action()
      await page.waitForFunction(count=>window.__gallerySounds>count,before)
      await page.waitForTimeout(180)
      assert.equal(await page.evaluate(()=>window.__gallerySounds),before+1)
      if(expectedFrames){
        const actual=await page.evaluate(()=>window.__galleryCueFrames.at(-1))
        const expanded=await page.locator('.gallery-titlebar [data-nav-pane-toggle]').getAttribute('aria-expanded')
        assert.ok(Math.abs(actual-expectedFrames)<8, "Expected "+expectedFrames+" frames, heard "+actual+"; pane open="+expanded)
      }
    }
    const assertHamburgerSequence=async(action, tail)=>{
      const before=await page.evaluate(()=>window.__gallerySounds)
      await action()
      await page.waitForFunction(count=>window.__gallerySounds>=count+2,before)
      await page.waitForTimeout(180)
      const sequence=await page.evaluate(n=>({frames:window.__galleryCueFrames.slice(n),time:window.__galleryStarts.slice(n)}),before)
      assert.equal(sequence.frames.length,2)
      assert.ok(Math.abs(sequence.frames[0]-48978)<8, 'Invoke plays first')
      assert.ok(Math.abs(sequence.frames[1]-tail)<8, 'Show or Hide plays second')
      assert.ok(sequence.time[1]-sequence.time[0]>=0.49, 'Pane cue waits for Invoke to end')
    }
    // The welcome dialog may play its own close cue after reloading.
    await page.waitForTimeout(350)
    if(width>=1000){
      const home=page.locator('.win-nav-item:visible').filter({has:page.locator('.label').getByText('Home',{exact:true})}).first()
      await assertOneCue(()=>home.click())
      const paneToggle=page.locator('.gallery-titlebar [data-nav-pane-toggle]')
      await paneToggle.waitFor()
      const initiallyOpen=(await paneToggle.getAttribute('aria-expanded'))==='true'
      await assertHamburgerSequence(()=>paneToggle.click(),initiallyOpen?61358:79024)
      assert.equal(await paneToggle.getAttribute('aria-expanded'),String(!initiallyOpen))
      await assertHamburgerSequence(()=>paneToggle.press('Space'),initiallyOpen?79024:61358)
      assert.equal(await paneToggle.getAttribute('aria-expanded'),String(initiallyOpen))
    }
    await page.goto(url+'button',{waitUntil:'domcontentloaded'})
    const example=page.locator('.button-example').first()
    const button=example.locator('.example-display').getByRole('button').first()
    await button.waitFor()
    await assertOneCue(()=>button.click())
    await assertOneCue(()=>button.press('Space'))
    await assertOneCue(()=>example.getByRole('checkbox').first().click())
    assert.equal(await button.isEnabled(),false)
    await page.goto(url+'sound',{waitUntil:'domcontentloaded'})
    const demo=page.locator('.sound-page').getByRole('switch')
    await demo.waitFor()
    assert.equal(await demo.getAttribute('aria-checked'),'true')
    await assertStateLabel(demo,true,false,zh?'声音开启':'Sound On')
    await demo.click()
    await page.waitForFunction(()=>localStorage.getItem('winui-ui-sounds')==='false')
    await page.goto(url+'settings',{waitUntil:'domcontentloaded'})
    await sound.waitFor()
    assert.equal(await sound.getAttribute('aria-checked'),'false')
    await assertStateLabel(sound,false,true)
    assert.deepEqual(errors,[])
    await page.close()
    console.log(locale+': bilingual sound settings, single mouse/keyboard cues, and demo sync passed')
  }
}finally{await browser.close(); server?.httpServer.close()}

