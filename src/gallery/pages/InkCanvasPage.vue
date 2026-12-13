<script setup lang="ts">
import { computed, ref } from 'vue';
import { ComboBoxItem, useI18n } from 'winuionweb/runtime';
import { Border, Button, CheckBox, ComboBox, InkCanvas, InkToolbar, InkToolbarBallpointPenButton, InkToolbarPencilButton, InkToolbarHighlighterButton, InkToolbarEraserButton, ScrollViewer, Slider, StackPanel, TextBlock, ToggleSwitch } from 'winuionweb';
import type { InkToolbarTool } from 'winuionweb';
import ControlExample from '../../components/ControlExample.vue';
import { createPageState } from '../../utils/pageState';
import drawingSample from '../samples/InkCanvas/InkCanvasDrawing.txt?raw';
import toolbarSample from '../samples/InkCanvas/InkCanvasToolbar.txt?raw';
import strokesSample from '../samples/InkCanvas/InkCanvasStrokes.txt?raw';

function parseSample(source: string) {
  const blocks = new Map<string,string>();
  for (const [,id,body] of source.matchAll(/^---\s+([^\r\n]+)\r?\n([\s\S]*?)(?=^---\s+|(?![\s\S]))/gm)) {
    if (id && body) blocks.set(id.trim().toLowerCase(), body.trim());
  }
  return { Xaml: blocks.get('xaml') ?? '', CSharp: blocks.get('c#') ?? '' };
}
const officialSnippets = [drawingSample,toolbarSample,strokesSample].map(parseSample);

const { locale }=useI18n();
const tr=(en:string,zh:string)=>locale==='zh-CN'?zh:en;
const { pageTheme }=createPageState('inkcanvas');
const drawing=ref<InstanceType<typeof InkCanvas>>();
const toolbar=ref<InstanceType<typeof InkCanvas>>();
const strokes=ref<InstanceType<typeof InkCanvas>>();
const input=ref({Pen:true, Mouse:true, Touch:true});
const inputTypes=computed(()=>Object.entries(input.value).filter(([,allowed])=>allowed).map(([name])=>name).join('|'));
const inkColor=ref(0), strokeWidth=ref(4), enabled=ref(true);
const tools=['BallpointPen','Pencil','Highlighter','Eraser'] as const;
const tool=ref<InkToolbarTool>('BallpointPen'), placement=ref(0);
const visible=ref({BallpointPen:true,Pencil:true,Highlighter:true,Eraser:true});
const placements=['Auto','Top','Bottom','Left','Right'];
const labels=computed(()=>({
  BallpointPen:tr('Ballpoint pen','圆珠笔'), Pencil:tr('Pencil','铅笔'), Highlighter:tr('Highlighter','荧光笔'), Eraser:tr('Eraser','橡皮擦'),
  InkColor:tr('Ink color','墨迹颜色'), StrokeWidth:tr('Stroke width','笔划宽度'), Colors:tr('Colors','颜色'), Size:tr('Size','大小'), EraseAll:tr('Erase all ink','清除全部墨迹')
}));
const available=computed(()=>tools.filter(k=>visible.value[k]));
function setVisibility(k:(typeof tools)[number],value:boolean) {
  visible.value[k]=value;
  if (!value && tool.value===k) tool.value='BallpointPen';
}
const colors=computed(()=>[tr('Black','黑色'),tr('Red','红色'),tr('Blue','蓝色')]);
const deviceLabels=computed(()=>({Pen:tr('Pen','触控笔'),Mouse:tr('Mouse','鼠标'),Touch:tr('Touch','触摸')}));
const placementLabels=computed(()=>[tr('Auto','自动'),tr('Top','顶部'),tr('Bottom','底部'),tr('Left','左侧'),tr('Right','右侧')]);
const count=ref(0), savedCount=ref(0), saved=ref<string>();
const status=ref<'initial'|'nothing'|'saved'|'clear'|'restore'>('initial');
const statusText=computed(()=>{
  switch(status.value){
    case 'nothing': return tr('Draw something before saving.','请先绘制一些内容再保存。');
    case 'saved': return tr(`Saved ${savedCount.value} stroke(s). Clear the canvas to restore them.`,`已保存 ${savedCount.value} 条笔划。清空画布后即可恢复。`);
    case 'clear': return saved.value ? tr(`Canvas cleared. ${savedCount.value} saved stroke(s) are ready to restore.`,`已清空画布，可以恢复 ${savedCount.value} 条已保存的笔划。`) : tr('Canvas cleared. Draw and save something to restore it.','已清空画布。绘制并保存后即可恢复。');
    case 'restore': return tr(`Restored ${savedCount.value} stroke(s).`,`已恢复 ${savedCount.value} 条笔划。`);
    default: return tr('Draw something, then save it.','绘制内容后即可保存。');
  }
});
async function save() {
  if (!count.value) { status.value='nothing'; return; }
  const current=strokes.value; if(!current) return;
  const savedAt=count.value;
  const data=await current.InkPresenter.StrokeContainer.SaveAsync();
  if(typeof data==='string') { saved.value=data; savedCount.value=savedAt; status.value='saved'; }
}
function clear() { strokes.value?.InkPresenter.StrokeContainer.Clear(); status.value='clear'; }
async function restore() {
  if (!saved.value || count.value) return;
  await strokes.value?.InkPresenter.StrokeContainer.LoadAsync(saved.value);
  status.value='restore';
}
const sampleSources=computed(()=>[
  {PenDevice:input.value.Pen?' | CoreInputDeviceTypes.Pen':'', MouseDevice:input.value.Mouse?' | CoreInputDeviceTypes.Mouse':'', TouchDevice:input.value.Touch?' | CoreInputDeviceTypes.Touch':'', InkColor:['Black','Red','Blue'][inkColor.value] ?? 'Black', StrokeWidth:strokeWidth.value},
  {PencilButton:visible.value.Pencil?'<InkToolbarPencilButton />':'', HighlighterButton:visible.value.Highlighter?'<InkToolbarHighlighterButton />':'', EraserButton:visible.value.Eraser?'<InkToolbarEraserButton />':'', ActiveTool:tool.value, FlyoutPlacement:placements[placement.value]}
].map(values => Object.entries(values).map(([Key,Value]) => ({Key,Value,IsEnabled:true}))));
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page">
      <StackPanel class="gallery-page-content">
        <StackPanel Spacing="16">
          <ControlExample class="ink-example" :Theme="pageTheme" :HeaderText="tr('Draw with an InkCanvas','使用墨迹画布绘图')" HorizontalContentAlignment="Stretch" :Xaml="officialSnippets[0]?.Xaml" :CSharp="officialSnippets[0]?.CSharp" :Substitutions="sampleSources[0]">
            <ControlExample.Example>
              <Border Height="280" Width="600" MaxWidth="100%" HorizontalAlignment="Center" VerticalAlignment="Center" Background="White" BorderBrush="{ThemeResource SystemControlForegroundChromeHighBrush}" BorderThickness="1">
                <InkCanvas ref="drawing" :aria-label="tr('Drawing canvas','绘图画布')" :InputDeviceTypes="inputTypes" :IsInputEnabled="enabled" :InkColor="['#000000','#e81123','#0078d4'][inkColor]" :StrokeWidth="strokeWidth" />
              </Border>
            </ControlExample.Example>
            <ControlExample.Options>
              <StackPanel Width="240" Spacing="8">
                <TextBlock FontWeight="SemiBold" :Text="tr('Input devices','输入设备')" />
                <StackPanel Spacing="4">
                  <CheckBox v-for="k in (['Pen','Mouse','Touch'] as const)" :key="k" :Content="deviceLabels[k]" v-model:IsChecked="input[k]" />
                </StackPanel>
                <ComboBox :Header="labels.InkColor" HorizontalAlignment="Stretch" :SelectedIndex="inkColor" @SelectionChanged="(sender:any)=>inkColor=sender.SelectedIndex">
                  <ComboBoxItem v-for="(name,i) in colors" :key="i" :Content="name" />
                </ComboBox>
                <Slider :Header="labels.StrokeWidth" :Maximum="12" :Minimum="1" :StepFrequency="1" v-model:Value="strokeWidth" />
                <ToggleSwitch :Header="tr('Inking enabled','启用墨迹输入')" v-model:IsOn="enabled" />
                <Button :Content="tr('Clear drawing','清除绘图')" @Click="drawing?.InkPresenter.StrokeContainer.Clear()" />
              </StackPanel>
            </ControlExample.Options>
          </ControlExample>
          <ControlExample class="ink-example" :Theme="pageTheme" :HeaderText="tr('Choose which tools appear in an InkToolbar and select the active tool.','选择墨迹工具栏中显示的工具，并指定当前工具。')" HorizontalContentAlignment="Stretch" :Xaml="officialSnippets[1]?.Xaml" :CSharp="officialSnippets[1]?.CSharp" :Substitutions="sampleSources[1]">
            <ControlExample.Example>
              <StackPanel Width="600" MaxWidth="100%" HorizontalAlignment="Center" VerticalAlignment="Center" Spacing="8">
                <InkToolbar :aria-label="tr('Drawing tools','绘图工具')" :Labels="labels" InitialControls="None" :ButtonFlyoutPlacement="placements[placement]" :TargetInkCanvas="toolbar" v-model:ActiveTool="tool">
                  <InkToolbarBallpointPenButton />
                  <InkToolbarPencilButton v-if="visible.Pencil" />
                  <InkToolbarHighlighterButton v-if="visible.Highlighter" />
                  <InkToolbarEraserButton v-if="visible.Eraser" />
                </InkToolbar>
                <Border Height="280" Width="600" MaxWidth="100%" HorizontalAlignment="Center" VerticalAlignment="Center" Background="White" BorderBrush="{ThemeResource SystemControlForegroundChromeHighBrush}" BorderThickness="1">
                  <InkCanvas ref="toolbar" :aria-label="tr('Toolbar drawing canvas','带工具栏的绘图画布')" InputDeviceTypes="Pen|Mouse|Touch" />
                </Border>
              </StackPanel>
            </ControlExample.Example>
            <ControlExample.Options>
              <StackPanel Width="240" Spacing="8">
                <TextBlock FontWeight="SemiBold" :Text="tr('Available tools','可用工具')" />
                <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" :Text="tr('Ballpoint pen is always available.','圆珠笔始终可用。')" TextWrapping="Wrap" />
                <CheckBox v-for="k in (['Pencil','Highlighter','Eraser'] as const)" :key="k" :Content="labels[k]" :IsChecked="visible[k]" @update:IsChecked="(value:boolean)=>setVisibility(k,value)" />
                <ComboBox :Header="tr('Active tool','当前工具')" HorizontalAlignment="Stretch" :SelectedIndex="available.findIndex(candidate => candidate === tool)" @SelectionChanged="(sender:any)=>tool=available[sender.SelectedIndex] ?? 'BallpointPen'">
                  <ComboBoxItem v-for="k in available" :key="k" :Content="labels[k]" />
                </ComboBox>
                <ComboBox :Header="tr('Button flyout placement','工具浮出控件位置')" HorizontalAlignment="Stretch" :SelectedIndex="placement" @SelectionChanged="(sender:any)=>placement=sender.SelectedIndex">
                  <ComboBoxItem v-for="(name,i) in placementLabels" :key="i" :Content="name" />
                </ComboBox>
                <Button :Content="tr('Clear drawing','清除绘图')" @Click="toolbar?.InkPresenter.StrokeContainer.Clear()" />
              </StackPanel>
            </ControlExample.Options>
          </ControlExample>
          <ControlExample class="ink-example" :Theme="pageTheme" :HeaderText="tr('Save and restore ink strokes','保存和恢复墨迹笔划')" HorizontalContentAlignment="Stretch" :Xaml="officialSnippets[2]?.Xaml" :CSharp="officialSnippets[2]?.CSharp">
            <ControlExample.Example>
              <Border Height="280" Width="600" MaxWidth="100%" HorizontalAlignment="Center" VerticalAlignment="Center" Background="White" BorderBrush="{ThemeResource SystemControlForegroundChromeHighBrush}" BorderThickness="1">
                <InkCanvas ref="strokes" :aria-label="tr('Strokes drawing canvas','笔划绘图画布')" InputDeviceTypes="Pen|Mouse|Touch" @StrokesChanged="count=$event" />
              </Border>
            </ControlExample.Example>
            <ControlExample.Options>
              <StackPanel Width="240" Spacing="8">
                <TextBlock :Text="tr(`${count} stroke(s) on canvas`,`画布上有 ${count} 条笔划`)" />
                <Button :Content="tr('Save drawing','保存绘图')" @Click="save" />
                <Button :Content="tr('Clear canvas','清空画布')" @Click="clear" />
                <Button :Content="tr('Restore saved drawing','恢复已保存的绘图')" :IsEnabled="!!saved && count===0" @Click="restore" />
                <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" :Text="statusText" TextWrapping="Wrap" />
              </StackPanel>
            </ControlExample.Options>
          </ControlExample>
        </StackPanel>
      </StackPanel>
    </StackPanel>
  </ScrollViewer>
</template>

<style scoped>
/* Native Gallery keeps 240 DIP of options plus its 16 DIP side paddings
   alongside the canvas at the window width used by the reference. */
@container control-example (min-width: 520px) and (max-width: 739px) {
  :global(.gallery-item-page .ink-example .example-container) { grid-template-columns: minmax(0, 1fr) 273px; grid-template-rows: auto; }
  :global(.gallery-item-page .ink-example .example-options) {
    grid-column: 2; grid-row: 1; margin: 0;
    border-top: 0; border-left: 1px solid var(--DividerStrokeColorDefaultBrush);
    border-radius: 0 8px 0 0;
  }
}
</style>