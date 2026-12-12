<script setup lang="ts">
import { computed, h, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { Button, Grid, HyperlinkButton, ListView, MenuBar, MenuBarItem, Page, Rectangle, RichTextBlock, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { Hyperlink, KeyboardAccelerator, LineBreak, MenuFlyoutItem, Paragraph, Run, useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
const { locale }=useI18n()
const l=(en:string,zh:string)=>locale==='zh-CN'?zh:en
const { pageTheme }=createPageState('accessibilitykeyboard',{inheritTheme:true})
const source=import.meta.glob<string>('../samples/AccessibilityKeyboard/*.txt',{query:'?raw',import:'default',eager:true})
function sample(name:string) {
  const text=source['../samples/AccessibilityKeyboard/AccessibilityKeyboard'+name+'.txt']??''
  const xaml=text.split(/^--- xaml\r?\n/m)[1]?.split(/^--- /m)[0]?.trim()??''
  const cs=text.split(/^--- c#\r?\n/m)[1]?.split(/^--- /m)[0]?.trim()??''
  return {Xaml:xaml,CSharp:cs}
}
const colors=[['Red','红色','R'],['Blue','蓝色','B'],['Chartreuse','黄绿色','G']] as const
const fill=ref<string>('Red')
const keyboardDocs='https://learn.microsoft.com/windows/apps/design/input/keyboard-interactions'
const references=[
  ['navigation','Navigation','导航'],['home-and-end-keys','Home and End keys','Home 和 End 键'],
  ['page-up-and-page-down-keys','Page up and Page down keys','Page Up 和 Page Down 键'],['control-group','Control group','控件组'],
] as const
const menuGroups = [
  ['F','File','文件',[['N','New','新建'],['O','Open...','打开…'],['S','Save','保存'],['E','Exit','退出']]],
  ['E','Edit','编辑',[['U','Undo','撤销'],['X','Cut','剪切'],['C','Copy','复制'],['V','Paste','粘贴']]],
  ['H','Help','帮助',[['A','About','关于']]]
] as const
const menuDemo=ref<InstanceType<typeof Grid>>()
const action=ref('')
const menuItems = computed(() => menuGroups.map(([key, en, zh, entries]) => h(MenuBarItem, {
  key, Title: l(en,zh),
  Items: entries.map(([itemKey, ien, izh]) => h(MenuFlyoutItem, {
    key:itemKey, Text:l(ien,izh), 'AutomationProperties.Name':l(ien,izh), onClick:() => { action.value=l(ien,izh) },
  })),
})))
let tips=false
let altOnly=false
let observer: MutationObserver | undefined
function ArrowNavigation(e:KeyboardEvent) {
  const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
  if(!dir || !(e.target instanceof HTMLElement) || !(e.currentTarget instanceof HTMLElement)) return
  const buttons=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
  const target=buttons[buttons.indexOf(e.target as HTMLButtonElement)+dir]
  if(target){e.preventDefault();target.focus()}
}
function menuButtons() {
  return Array.from(menuDemo.value?.Element?.querySelectorAll<HTMLElement>('.win-menu-bar-button')??[])
}
function openGroup() { return menuButtons().findIndex(button=>button.getAttribute('aria-expanded')==='true') }
function flyoutItems() {
  const open=Array.from(document.querySelectorAll<HTMLElement>('.win-menu-flyout-presenter [role="menuitem"]'))
  return open.filter(e=>e.getBoundingClientRect().width>0)
}
function syncTips() {
  const group=openGroup()
  const top=menuButtons()
  top.forEach((el,i)=>{
    const item=menuGroups[i]
    if(!item)return
    el.setAttribute('aria-keyshortcuts','Alt+'+item[0])
    if (tips && group===-1) el.dataset.galleryKeyboardTip=item[0]
    else delete el.dataset.galleryKeyboardTip
  })
  const active=menuGroups[group]
  if (active) {
    for (const el of flyoutItems()) {
      const current=active[3].find(x=>el.textContent?.trim()===l(x[1],x[2]))
      if (current) {
        el.setAttribute('aria-keyshortcuts',current[0])
        if(tips) el.dataset.galleryKeyboardTip=current[0]
        else delete el.dataset.galleryKeyboardTip
      }
    }
  } else document.querySelectorAll('.win-menu-flyout-presenter [data-gallery-keyboard-tip]').forEach(el=>el.removeAttribute('data-gallery-keyboard-tip'))
}
function onKeydown(event:KeyboardEvent) {
  if (event.key==='Alt') { if(!event.repeat)altOnly=true; return }
  if (event.key==='Escape') { tips=false;syncTips();return }
  if (event.altKey) altOnly=false
  if (event.ctrlKey || event.metaKey || !(tips || event.altKey) || event.key.length!==1) return
  const key=event.key.toUpperCase()
  const current=menuGroups[openGroup()]
  if (current && tips && !event.altKey) {
    const item=current[3].find(x=>x[0]===key)
    const row=item && flyoutItems().find(el=>el.textContent?.trim()===l(item[1],item[2]))
    if(row){event.preventDefault();event.stopImmediatePropagation();row.click();tips=false;syncTips();return}
  }
  const group=menuGroups.findIndex(x=>x[0]===key)
  const menu=menuButtons()[group]
  if(menu){event.preventDefault();event.stopImmediatePropagation();tips=true;menu.focus({preventScroll:true});menu.click();void nextTick(syncTips)}
}
function onKeyup(event:KeyboardEvent) {
  if(event.key==='Alt' && altOnly){event.preventDefault();tips=!tips;syncTips();altOnly=false}
}
onMounted(()=>{
  document.addEventListener('keydown',onKeydown,true)
  document.addEventListener('keyup',onKeyup,true)
  observer=new MutationObserver(syncTips)
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-expanded']})
  syncTips()
})
onUnmounted(()=>{
  document.removeEventListener('keydown',onKeydown,true)
  document.removeEventListener('keyup',onKeyup,true)
  observer?.disconnect()
})
</script>

<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page"><StackPanel class="gallery-page-content" Spacing="12">
        <RichTextBlock><Paragraph>
          <Run :Text="l('Accessibility is about building experiences that make your Windows application usable by people of all abilities. For more information about designing accessible apps: ','辅助功能旨在让不同能力的人都能使用你的 Windows 应用。有关无障碍应用设计的详细信息，请参阅：')" />
          <Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/design/accessibility/accessibility-overview"><Run :Text="l('Accessibility overview','辅助功能概述')" /></Hyperlink><Run Text="." /><LineBreak /><LineBreak />
          <Run :Text="l('If your app does not provide good keyboard access, users who are blind or have mobility issues can have difficulty using your app or may not be able to use it at all.','如果应用不能通过键盘操作，盲人或行动不便的用户可能很难使用，甚至无法使用。')" /><LineBreak />
        </Paragraph></RichTextBlock>
        <TextBlock AutomationProperties.HeadingLevel="Level2" Style="{ThemeResource SubtitleTextBlockStyle}" :Text="l('Tab order','Tab 顺序')" />
        <RichTextBlock>
          <Paragraph><Run :Text="l('To operate a control with the keyboard, it must have focus. Tab navigation cycles through controls that are tab stops, in their tab order.','若要用键盘操作控件，控件必须拥有焦点。按 Tab 键可按 Tab 顺序依次聚焦设为 Tab 停靠点的控件。')" /><LineBreak /></Paragraph>
          <Paragraph><Run :Text="l('Interactive controls should usually be tab stops; labels should not. Start focus on the most useful element.','交互控件通常应是 Tab 停靠点，标签则不应加入。初始焦点应放在最有用的元素上。')" /><LineBreak /></Paragraph>
          <Paragraph><Run :Text="l('See ','参阅 ')" /><Hyperlink :NavigateUri="keyboardDocs"><Run :Text="l('Keyboard interactions','键盘交互')" /></Hyperlink><Run :Text="l(' and ',' 与 ')" /><Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/design/accessibility/keyboard-accessibility"><Run :Text="l('Keyboard accessibility','键盘辅助功能')" /></Hyperlink><Run Text="." /></Paragraph>
        </RichTextBlock>
        <TextBlock AutomationProperties.HeadingLevel="Level3" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Automatic tab order','自动 Tab 顺序')" />
        <TextBlock :Text="l('By default, tab order matches the order elements are defined in XAML. This is usually the best order:','默认情况下，Tab 顺序与 XAML 定义元素的顺序一致。这通常是最佳顺序：')" TextWrapping="WrapWholeWords" />
        <ControlExample :Theme="pageTheme" v-bind="sample('AutomaticTabOrder')"><ControlExample.Example>
          <StackPanel Spacing="4" class="keyboard-auto-tab">
            <Button :Content="l('First','第一个')" /><TextBlock :Text="l('(not present)','（不参与）')" />
            <Button :Content="l('Second','第二个')" /><Button :Content="l('(not present)','（不参与）')" :IsEnabled="false" /><Button :Content="l('Third','第三个')" />
          </StackPanel>
        </ControlExample.Example></ControlExample>
        <TextBlock AutomationProperties.HeadingLevel="Level3" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Manual tab order','手动 Tab 顺序')" />
        <TextBlock :Text="l('When the XAML order does not match the logical tab order, you can specify tab order manually:','当 XAML 顺序与逻辑 Tab 顺序不一致时，可以手动指定：')" TextWrapping="WrapWholeWords" />
        <ControlExample :Theme="pageTheme" v-bind="sample('ManualTabOrder')"><ControlExample.Example>
          <Grid ColumnSpacing="8" RowSpacing="8" ColumnDefinitions="Auto,Auto,Auto" RowDefinitions="Auto,Auto,Auto" class="keyboard-manual-tab">
            <TextBlock Grid.Column="1" HorizontalAlignment="Center" :Text="l('Column 1','第 1 列')" />
            <TextBlock Grid.Column="2" HorizontalAlignment="Center" :Text="l('Column 2','第 2 列')" />
            <TextBlock Grid.Row="1" VerticalAlignment="Center" :Text="l('Row 1','第 1 行')" />
            <Button Grid.Row="1" Grid.Column="1" HorizontalAlignment="Stretch" :Content="l('First stop','第一停靠点')" />
            <TextBlock Grid.Row="2" VerticalAlignment="Center" :Text="l('Row 2','第 2 行')" />
            <Button Grid.Row="2" Grid.Column="1" HorizontalAlignment="Stretch" :Content="l('Second stop','第二停靠点')" />
            <Button Grid.Row="1" Grid.Column="2" :Content="l('Third stop','第三停靠点')" />
            <Button Grid.Row="2" Grid.Column="2" HorizontalAlignment="Stretch" :IsTabStop="false" :Content="l('Not a stop','不是停靠点')" />
          </Grid>
        </ControlExample.Example></ControlExample>
        <TextBlock Margin="0,20,0,0" AutomationProperties.HeadingLevel="Level2" Style="{ThemeResource SubtitleTextBlockStyle}" :Text="l('Arrow keys','方向键')" />
        <RichTextBlock>
          <Paragraph><Run :Text="l('Users expect groups of similar controls to support arrow keys, either instead of or in addition to tab navigation.','用户通常希望能用方向键在同类控件之间导航。方向键可以代替 Tab，也可以补充 Tab 导航。')" /><LineBreak /></Paragraph>
          <Paragraph><Run :Text="l('Groups that support arrow keys typically support Home/End and Page Up/Page Down too.','支持方向键的控件组通常也支持 Home、End、Page Up 和 Page Down。')" /></Paragraph>
        </RichTextBlock>
        <TextBlock Margin="0,8,0,0" :Text="l('See also:','另请参阅：')" />
        <StackPanel :aria-label="l('Arrow key references','方向键参考资料')">
          <HyperlinkButton v-for="[url,en,zh] in references" :key="url" :NavigateUri="keyboardDocs+'#'+url" :Content="l('Keyboard interactions: '+en,'键盘交互：'+zh)" />
        </StackPanel>
        <TextBlock Margin="0,20,0,0" AutomationProperties.HeadingLevel="Level3" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Automatically supporting arrow keys','自动支持方向键')" />
        <TextBlock :Text="l('Most controls that group elements support arrow keys (and Home/End and PgUp/PgDn) by default:','大多数用于分组的控件默认支持方向键，也支持 Home、End、Page Up 和 Page Down：')" TextWrapping="WrapWholeWords" />
        <ControlExample :Theme="pageTheme" v-bind="sample('AutomaticArrowKeys')"><ControlExample.Example>
          <StackPanel><ListView Width="300" MaxWidth="300" :aria-label="l('Colors','颜色')" :ItemsSource="[l('Red','红色'),l('Blue','蓝色'),l('Green','绿色'),l('Yellow','黄色')]" />
            <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" :Text="l('Tab navigates to the control, arrow keys navigate within the control','Tab 将焦点移到控件，方向键在控件内导航')" TextWrapping="WrapWholeWords" />
          </StackPanel>
        </ControlExample.Example></ControlExample>
        <TextBlock Margin="0,20,0,0" AutomationProperties.HeadingLevel="Level3" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Manually supporting arrow keys with XYFocusKeyboardNavigation','使用 XYFocusKeyboardNavigation 手动支持方向键')" TextWrapping="WrapWholeWords" />
        <RichTextBlock>
          <Paragraph><Run :Text="l('You can enable arrow key navigation between items manually, too.','也可以手动启用项目之间的方向键导航。')" /><LineBreak /></Paragraph>
          <Paragraph><Run :Text="l('For lists, users may also expect Home/End, PgUp/PgDn and accessibility properties such as PositionInSet and SizeOfSet.','对于列表，用户还可能期望 Home、End、Page Up、Page Down，以及 PositionInSet 和 SizeOfSet 等辅助功能属性。')" /><LineBreak /></Paragraph>
          <Paragraph><Run :Text="l('See ','参阅 ')" /><Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/design/input/focus-navigation"><Run :Text="l('Focus navigation for keyboard, gamepad, remote control, and accessibility tools','键盘、手柄、遥控器和辅助工具的焦点导航')" /></Hyperlink><Run :Text="l(' and ',' 与 ')" /><Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/design/accessibility/keyboard-accessibility"><Run :Text="l('Keyboard accessibility','键盘辅助功能')" /></Hyperlink><Run Text="." /></Paragraph>
        </RichTextBlock>
        <ControlExample :Theme="pageTheme" v-bind="sample('ManualArrowKeys')"><ControlExample.Example>
          <StackPanel Spacing="4">
            <StackPanel Padding="8" :aria-label="l('Potatoes?','土豆？')" Background="{ThemeResource CardBackgroundFillColorSecondaryBrush}" BorderBrush="{ThemeResource SurfaceStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="4" Spacing="8">
              <TextBlock Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Potatoes?','土豆？')" />
              <StackPanel Orientation="Horizontal" Spacing="4" class="keyboard-manual-arrow" @keydown="ArrowNavigation">
                <Button :Content="l('Boil \'em','煮土豆')" /><Button :Content="l('Mash \'em','压成泥')" /><Button :Content="l('Stick \'em in a stew','放进炖菜')" />
              </StackPanel>
            </StackPanel>
            <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" :Text="l('Arrow keys navigate between each button, but tab still navigates between each button, and other buttons like Home/End do not work','方向键和 Tab 都可在按钮之间导航，Home 和 End 等按键不起作用')" TextWrapping="WrapWholeWords" />
          </StackPanel>
        </ControlExample.Example></ControlExample>
        <TextBlock Margin="0,20,0,0" AutomationProperties.HeadingLevel="Level2" Style="{ThemeResource SubtitleTextBlockStyle}" :Text="l('Keyboard shortcuts','键盘快捷键')" />
        <RichTextBlock><Paragraph><Run :Text="l('Keyboard shortcuts help screen reader users, keyboard users, and power users. WinUI offers accelerators to invoke commands and access keys to move focus.','键盘快捷键有助于屏幕阅读器用户、键盘用户和高级用户。WinUI 提供用于执行命令的加速键，以及移动焦点的访问键。')" /></Paragraph></RichTextBlock>
        <TextBlock Margin="0,20,0,0" AutomationProperties.HeadingLevel="Level3" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Accelerators','加速键')" />
        <RichTextBlock><Paragraph><Run :Text="l('Accelerators typically start with Ctrl. Make them discoverable in tooltips, labels, and accessible descriptions. See ','加速键通常以 Ctrl 开头。请通过工具提示、可见标签或辅助功能描述公开这些快捷键。参阅 ')" /><Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/design/input/keyboard-accelerators"><Run :Text="l('Keyboard accelerators','键盘加速键')" /></Hyperlink><Run Text="." /></Paragraph></RichTextBlock>
        <ControlExample :Theme="pageTheme" v-bind="sample('Accelerators')"><ControlExample.Example>
          <Grid ColumnSpacing="8" RowSpacing="8" ColumnDefinitions="Auto,Auto,Auto,*" RowDefinitions="Auto,Auto,Auto">
            <Rectangle Grid.ColumnSpan="3" Height="30" :Fill="fill" RadiusX="4" RadiusY="4" data-keyboard-color />
            <Button v-for="([en,zh,key],i) in colors" :key="key" Grid.Row="1" :Content="l(en,zh)"
              :aria-keyshortcuts="'Control+'+key" v-bind="{'Grid.Column':i,'ToolTipService.ToolTip':key==='G' ? l('A greenish-yellow (Ctrl+G)','一种偏黄的绿色（Ctrl+G）') : 'Ctrl+'+key}" @Click="fill=en">
              <Button.KeyboardAccelerators><KeyboardAccelerator :Key="key" Modifiers="Control" /></Button.KeyboardAccelerators>
            </Button>
            <TextBlock Grid.Row="2" Grid.ColumnSpan="4" Style="{StaticResource CaptionTextBlockStyle}" :Text="l('Ctrl+R, Ctrl+B, and Ctrl+G trigger Red, Blue, and Chartreuse respectively','Ctrl+R、Ctrl+B 和 Ctrl+G 分别选择红色、蓝色和黄绿色')" TextWrapping="WrapWholeWords" />
          </Grid>
        </ControlExample.Example></ControlExample>
        <TextBlock Margin="0,20,0,0" AutomationProperties.HeadingLevel="Level3" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Access keys','访问键')" />
        <RichTextBlock><Paragraph><Run :Text="l('Access keys start with Alt and move focus. Key Tips appear beside controls and make available access keys discoverable. See ','访问键以 Alt 开头，用来移动焦点。按键提示出现在控件旁，便于发现可用的访问键。参阅 ')" /><Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/design/input/access-keys"><Run :Text="l('Access keys','访问键')" /></Hyperlink><Run Text="." /></Paragraph></RichTextBlock>
        <ControlExample :Theme="pageTheme" v-bind="sample('AccessKeys')"><ControlExample.Example>
          <StackPanel>
            <Grid ref="menuDemo">
              <MenuBar :Items="menuItems" />
            </Grid>
            <TextBlock Style="{StaticResource CaptionTextBlockStyle}" :Text="l('Press and release Alt to display Key Tips; use Alt+letter to move focus to items','按下并松开 Alt 显示按键提示；用 Alt+字母将焦点移到对应项目。')" TextWrapping="WrapWholeWords" />
            <TextBlock role="status" aria-live="polite" class="keyboard-access-announcement" :Text="action" />
          </StackPanel>
        </ControlExample.Example></ControlExample>
      </StackPanel></StackPanel>
    </ScrollViewer>
  </Page>
</template>
<style scoped>
.keyboard-access-announcement { width:1px; height:1px; overflow:hidden; position:absolute; clip-path:inset(50%); }
@media (max-width:500px) { .keyboard-manual-arrow { flex-wrap:wrap; } }
</style>
<style>
[data-gallery-keyboard-tip] { position:relative; }
[data-gallery-keyboard-tip]::after { content:attr(data-gallery-keyboard-tip); pointer-events:none; position:absolute; z-index:2; right:0; bottom:-1px; min-width:14px; padding:0 3px;
  font: 11px/16px var(--ContentControlThemeFontFamily, sans-serif); text-align:center; border-radius:3px; color:var(--TextFillColorPrimaryBrush);
  background:var(--SolidBackgroundFillColorBaseBrush); border:1px solid var(--ControlStrokeColorDefaultBrush); }
</style>
