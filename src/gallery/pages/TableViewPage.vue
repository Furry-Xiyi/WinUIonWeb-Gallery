<script setup lang="ts">
// Sample order and sizing: microsoft/WinUI-Gallery@07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery/Samples/TableView/TableViewPage.xaml
import { computed, h, ref, onMounted, watch, onUnmounted } from 'vue'
import SampleCodePresenter from '../../components/SampleCodePresenter.vue'
import CopyButton from '../components/CopyButton.vue'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import { Grid, Border, PathIcon, InfoBar, PersonPicture, Rating as RatingControl, StackPanel, TextBlock, TextBox, ToggleButton, Button, FontIcon, MenuFlyout, ComboBox, ToggleSwitch, Page, ScrollViewer, TableViewSource, TableView, ProgressBar, type TableColumn, type TableItem } from 'winuionweb'
import { contextRequestPoint, useI18n, MenuFlyoutItem, MenuFlyoutSeparator } from 'winuionweb/runtime'

import BasicTable from '../samples/TableView/BasicTable.txt?raw'
import FilteringGroupingTable from '../samples/TableView/FilteringGroupingTable.txt?raw'
import HierarchyTable from '../samples/TableView/HierarchyTable.txt?raw'
import CustomColumnsTable from '../samples/TableView/CustomColumnsTable.txt?raw'
import EditingCellsTable from '../samples/TableView/EditingCellsTable.txt?raw'
import ContextMenuTable from '../samples/TableView/ContextMenuTable.txt?raw'
import LiveDataTable from '../samples/TableView/LiveDataTable.txt?raw'
import PresentationTable from '../samples/TableView/PresentationTable.txt?raw'

const resourceCode = `<Application.Resources>
    <ResourceDictionary>
        <ResourceDictionary.MergedDictionaries>
            <XamlControlsResources xmlns="using:Microsoft.UI.Xaml.Controls" />
            <TabularControlsResources xmlns="using:Microsoft.UI.Xaml.Controls.Tabular" />
        </ResourceDictionary.MergedDictionaries>
    </ResourceDictionary>
</Application.Resources>`
const samples = [
  BasicTable,
  FilteringGroupingTable,
  HierarchyTable,
  CustomColumnsTable,
  EditingCellsTable,
  ContextMenuTable,
  LiveDataTable,
  PresentationTable
].map(source => {
  const [header, xaml = '', cSharp = ''] = source.split(/^--- (?:xaml|c#)\s*$/m)
  return { title:header?.replace(/^--- header\s*/, "").trim(), xaml: xaml.trim(), cSharp: cSharp.trim() }
})

const { isFavoriteState, pageTheme, toggleTheme, toggleFavorite } = createPageState('tableview')
const densities = ['Compact','Standard','Comfortable'] as const
const gridLines = ['All','Horizontal','Vertical','None'] as const
const { t, locale } = useI18n()
const label = (english:string, chinese:string) => locale==='zh-CN' ? chinese : english
const names = [
  label('Basic table','基础表格'), label('Filtering and grouping','筛选和分组'),
  label('Hierarchy','层次结构'), label('Custom columns','自定义列'),
  label('Editing cells','编辑单元格'), label('Context menu','上下文菜单'),
  label('Live data','实时数据'), label('Presentation','表格外观')
]
const descriptions = [
  label("Bind a collection to ItemsSource and define its columns. Select a header to sort or a row to select it. Drag a header's edge to resize. Freeze the first column and scroll horizontally to keep ID visible.", '选择行或点击表头排序。拖动表头边缘调整列宽，冻结首列后横向滚动仍可看到 ID。'),
  label("Use one TableViewSource to filter and group the same collection. Filter by name or category, then change the grouping without clearing the filter.", '按名称或类别筛选，再切换分组方式，筛选条件会保留。'),
  label("Show a flat collection as nested rows by telling TableViewSource how each item finds its parent. Expand a row with its chevron or the Right arrow key; Left collapses it, and * expands everything below the focused row.", '通过父项关联展示层次结构。点击箭头或按右方向键展开，左方向键折叠，按 * 展开当前项下的所有层级。'),
  label("Combine a text column with custom cells: an avatar and two lines of text, a status badge, a progress bar, and a read-only rating. SortMemberPath lets template columns sort by their underlying values.", '模板列可显示头像和两行文本、状态徽章、进度条及只读评分。点击表头可按对应的值排序。'),
  label("Double-click a Name or Category cell, or press F2, to edit. Press Enter to save or Esc to cancel. ID is always read-only. Clear a name to try INotifyDataErrorInfo validation, or make the whole table read-only.", '双击名称或类别，或按 F2 编辑。Enter 保存，Esc 取消。ID 始终只读。清空名称可测试验证。'),
  label("Right-click, press Shift+F10, or press the Menu key on a Name cell, any other cell, or a column header. Each opens its own menu; empty space below the rows opens the table's menu.", '右键单击名称、其他单元格、列标题或表格空白处可打开不同菜单，也可以按 Shift+F10 或菜单键。'),
  label("A timer changes a few values every second. With live shaping on, each change re-applies the sort, filter, grouping, and hierarchy: rows move, switch trend groups, and stay under their parent, and the selected row stays selected.", '每秒更新部分数值。启用实时调整后，排序、筛选、趋势分组和层次结构随数值变化。'),
  label("Change density, grid lines, and row banding, or clear the collection to show EmptyTemplate. This table has 1,000 items; only rows near the viewport are realized.", '调整密度、网格线和交替行背景，或清空集合查看空状态。仅渲染 1,000 项中靠近视口的行。')
]
const heights = [280,320,320,340,260,280,360,320]
const maxWidths = [480,480,480,900,undefined,480,480,undefined]
const categories = ['Alpha','Beta','Gamma']
const makeRows = (length=5) => Array.from({length},(_,index)=>({
  Id:index+1, Name:label('Item ','项目 ')+(index+1), Category:categories[index%3]!,
  Value:[25,80,50,100,10][index%5]!, Rating:index%5+1,
  Status:index%2 ? label("Paused","已暂停") : label("Active","活动")
}))
const items = makeRows()
const presentation = makeRows(1000)
const filterItems = makeRows(12)
const readOnly = ref(false)
const validation = ref('')
const editable = ref(makeRows().map(item => ({
  ...item,
  get Name(){ return item.Name },
  set Name(value:string){
    validation.value = value.trim() ? '' : label('Name is required. Enter a name or press Esc to cancel the edit.','名称不能为空。请输入名称或按 Esc 取消编辑。')
    if(value.trim()) item.Name=value
  }
})))
const resizing = ref(true)
const freeze = ref(true)
const single = ref(true)
const filter = ref('')
const grouped = ref(true)

const density = ref<'Compact'|'Standard'|'Comfortable'>('Standard')
const lines = ref<'All'|'Horizontal'|'Vertical'|'None'>('All')
const banding = ref(true)
const substitutions = computed(() => [
  { Key: 'SelectionMode', Value: single.value ? 'Single' : 'None' },
  { Key: 'CanUserResizeColumns', Value: resizing.value },
  { Key: 'FrozenEdge', Value: freeze.value ? 'Leading' : 'None' },
  { Key: 'IsReadOnly', Value: readOnly.value },
  { Key: 'Density', Value: density.value },
  { Key: 'GridLinesVisibility', Value: lines.value },
  { Key: 'AlternatingRowBackground', Value: banding.value ? 'ThemeResource SubtleFillColorSecondaryBrush' : 'x:Null' }
])
const empty = ref(false)
const running = ref(true)
const sortStatus = ref('')
function sorted(index:number,args:{Column:TableColumn,Direction:string}) {
  if (index !== 0) return
  if (args.Direction === 'None') {
    sortStatus.value = ''
    return
  }
  const column = args.Column.Header
  const direction = args.Direction === 'Ascending' ? '升序' : '降序'
  sortStatus.value = label(
    'Sorted by ' + column + ', ' + args.Direction.toLowerCase() + '.',
    '按' + column + direction + '排列。',
  )
}
const selection = ref('')
const filterSource = TableViewSource.From(filterItems)
const fileFilter = ref('')
const files = [
  { Id:1, ParentId:null, Name:'Documents', Kind:label('Folder','文件夹'), Size:'' },
  { Id:2, ParentId:1, Name:'Projects', Kind:label('Folder','文件夹'), Size:'' },
  { Id:3, ParentId:2, Name:'Roadmap.docx', Kind:label('Document','文档'), Size:'24 KB' },
  { Id:4, ParentId:2, Name:'Budget.xlsx', Kind:label('Spreadsheet','电子表格'), Size:'18 KB' },
  { Id:5, ParentId:1, Name:'Notes.txt', Kind:label('Text file','文本文件'), Size:'2 KB' },
  { Id:6, ParentId:null, Name:'Pictures', Kind:label('Folder','文件夹'), Size:'' },
  { Id:7, ParentId:6, Name:'Vacation', Kind:label('Folder','文件夹'), Size:'' },
  { Id:8, ParentId:7, Name:'Beach.jpg', Kind:label('Image','图像'), Size:'2.4 MB' },
  { Id:9, ParentId:7, Name:'Sunset.jpg', Kind:label('Image','图像'), Size:'3.1 MB' },
  { Id:10, ParentId:6, Name:'Profile.png', Kind:label('Image','图像'), Size:'640 KB' },
  { Id:11, ParentId:null, Name:'Music', Kind:label('Folder','文件夹'), Size:'' },
  { Id:12, ParentId:11, Name:'Playlist.m3u', Kind:label('Playlist','播放列表'), Size:'1 KB' },
  { Id:13, ParentId:null, Name:'Readme.md', Kind:label('Markdown file','Markdown 文件'), Size:'4 KB' }
]
const hierarchySource = TableViewSource.From(files)
hierarchySource.ParentBy(item=>item.Id,item=>item.ParentId)
let filterTable: InstanceType<typeof TableView> | null = null
let liveTable: InstanceType<typeof TableView> | null = null
let hierarchyTable: InstanceType<typeof TableView> | null = null
function registerTable(index:number, table:unknown) {
  if (index===1) filterTable=table as InstanceType<typeof TableView> | null
  if (index===6) liveTable=table as InstanceType<typeof TableView> | null
  if (index===2) hierarchyTable=table as InstanceType<typeof TableView> | null
}
watch(fileFilter,value=>{
  const query=value.trim().toLowerCase()
  if(query) hierarchySource.Filter(item=>item.Name.toLowerCase().includes(query))
  else hierarchySource.ClearFilter()
})
watch(filter,value=>{
  const query=value.trim().toLowerCase()
  if(query) filterSource.Filter(item=>[item.Name,item.Category].some(text=>text.toLowerCase().includes(query)))
  else filterSource.ClearFilter()
})
watch(grouped,active=>{
  if(active) filterSource.GroupBy(item=>item.Category)
  else filterSource.ClearGroupBy()
},{immediate:true})

const live = ref([
  { Id:1, ParentId:null, Name:'Alpha', Value:72, Change:0 },
  { Id:2, ParentId:1, Name:'Alpha 1', Value:45, Change:0 },
  { Id:3, ParentId:1, Name:'Alpha 2', Value:88, Change:0 },
  { Id:4, ParentId:null, Name:'Bravo', Value:31, Change:0 },
  { Id:5, ParentId:4, Name:'Bravo 1', Value:60, Change:0 },
  { Id:6, ParentId:4, Name:'Bravo 2', Value:12, Change:0 },
  { Id:7, ParentId:null, Name:'Charlie', Value:54, Change:0 },
  { Id:8, ParentId:7, Name:'Charlie 1', Value:27, Change:0 },
  { Id:9, ParentId:7, Name:'Charlie 2', Value:66, Change:0 }
].map(item=>({
  ...item,
  get ChangeText():string {
    if (!this.Change) return '–'
    const arrow = this.Change > 0 ? '▲ ' : '▼ '
    return arrow + Math.abs(this.Change)
  }
})))
const shaping=ref(true)
const mode=ref(0)
const highOnly=ref(false)
const trends=[label('Falling','下降'),label('Steady','稳定'),label('Rising','上升')]
const liveModes=[label('Flat','平铺'),label('Grouped by trend','按趋势分组'),label('Hierarchy','层次结构'),label('Grouped hierarchy','分组层次结构')]
const liveSource = TableViewSource.From(live.value)
watch(shaping,enabled=>{liveSource.IsLiveShaping=enabled},{immediate:true})
watch(highOnly,enabled=>{
  if(enabled) liveSource.Filter(item=>item.Value>=50)
  else liveSource.ClearFilter()
})
watch(mode,(value,previous)=>{
  if(value>=2 && previous<2) liveSource.ParentBy(item=>item.Id,item=>item.ParentId)
  if(value<2 && previous>=2) liveSource.ClearParentBy()
  if(value%2) liveSource.GroupBy(item=>trends[Math.sign(item.Change)+1])
  else liveSource.ClearGroupBy()
  if(value>=2) liveTable?.ExpandAllRows()
})
// Use the native Diagnostic shape when available; otherwise keep the vector fallback.
const diagnosticIcon = ref(false)
onMounted(()=>{
  document.fonts.load('32px TableViewDiagnostic', '\uE9D9')
    .then(faces=>{diagnosticIcon.value=faces.length>0})
    .catch(()=>{diagnosticIcon.value=false})
  const column=liveTable?.Columns[1]
  if(column) liveTable?.SortByColumn(column,'Descending')
})
const timer=window.setInterval(()=>{
  if(!running.value) return
  for(let i=0;i<3;i++){
    const item=live.value[Math.floor(Math.random()*live.value.length)]!
    const next=Math.max(0,Math.min(100,item.Value+Math.floor(Math.random()*31)-15))
    item.Change=next-item.Value
    item.Value=next
  }
},1000)
onUnmounted(()=>window.clearInterval(timer))
const menuRows=ref(makeRows())
const hidden=ref(new Set<string>())
const sources=computed(()=>[items,filterSource,hierarchySource,items,editable.value,menuRows.value,liveSource,empty.value?[]:presentation])
function selectionModeFor(index: number) {
  if ([1, 3, 7].includes(index)) return 'None'
  if (index === 0 && !single.value) return 'None'
  return 'Single'
}

function gridLinesFor(index: number) {
  if (index === 7) return lines.value
  if (index === 2) return 'Horizontal'
  if (index === 3) return 'None'
  return 'All'
}

const name=label('Name','名称')
const category=label('Category','类别')
const value=label('Value','数值')
function columns(index:number):TableColumn[] {
  const id={Binding:'Id',Header:'ID',Width:80,IsReadOnly:true}
  const title={Binding:'Name',Header:name,Width:180}
  const group={Binding:'Category',Header:category,Width:140}
  const amount={Binding:'Value',Header:value,Width:100}
  switch(index){
    case 0: return [
      {...id,CanSort:false,CanResize:false,FrozenEdge:freeze.value?'Leading':'None'},
      {...title,Width:220,SortCycle:'AscendingDescendingNone'},
      {...group,Width:180,SortCycle:'AscendingDescendingNone'},
      {...amount,Width:140,SortCycle:'DescendingAscendingNone'}
    ]
    case 1: return [{...title,Width:'*'},group,amount]
    case 2: return [{Binding:'Name',Header:name,Width:'*',MinWidth:200},{Binding:'Kind',Header:label('Type','类型'),Width:130},{Binding:'Size',Header:label('Size','大小'),Width:90}]
    case 3: return [
      {...id,Width:64},
      {Header:label('Item','项目'),Width:200,SortMemberPath:'Name',HeaderToolTip:label("The item's name and category",'项目的名称和类别'),CellToolTipBinding:'Name',CellTemplate:row=>
        h(StackPanel,{key:String(row.Id),Padding:'12,6',Orientation:'Horizontal',Spacing:12},()=>[
          h(PersonPicture,{DisplayName:String(row.Name),Width:32,Height:32}),
          h(StackPanel,{VerticalAlignment:'Center'},()=>[h(TextBlock,{Text:String(row.Name),Style:'{ThemeResource BodyStrongTextBlockStyle}',FontWeight:'SemiBold'}),h(TextBlock,{Text:String(row.Category),Style:'{ThemeResource CaptionTextBlockStyle}',FontSize:12,Foreground:'{ThemeResource TextFillColorSecondaryBrush}'})])
        ])},
      {Header:label('Status','状态'),Width:120,SortMemberPath:'Status',CellTemplate:row=>
        h(Border,{key:String(row.Status),HorizontalAlignment:'Left',VerticalAlignment:'Center',Margin:'12,0',Background:'{ThemeResource SubtleFillColorSecondaryBrush}',Padding:'8,4',CornerRadius:4},()=>h(TextBlock,{Text:String(row.Status),Style:'{ThemeResource CaptionTextBlockStyle}',FontSize:12}))},
      {Header:value,Width:220,SortMemberPath:'Value',CellTemplate:row=>
        h(Grid,{Padding:'12,0',ColumnSpacing:12,ColumnDefinitions:'*,32',style:{width:'100%'}},()=>[
          h(ProgressBar,{Value:Number(row.Value),Maximum:100,VerticalAlignment:'Center',IsHitTestVisible:false}),
          h(TextBlock,{'Grid.Column':1,Text:String(row.Value),HorizontalAlignment:'Right',VerticalAlignment:'Center'})
        ])},
      {Header:label('Rating','评分'),Width:180,SortMemberPath:'Rating',CellTemplate:row=>
        h(RatingControl,{style:{marginInline:'12px'},VerticalAlignment:'Center',Value:Number(row.Rating),MaxRating:5,IsReadOnly:true,IsTabStop:false})}
    ]
    case 4: return [id,title,{...group,Width:180}]
    case 5: return [{...title,Width:'*' as const},group,amount].filter(column=>!hidden.value.has(column.Binding))
    case 6: return [{...title,Width:'*',MinWidth:160},amount,{
      Header:label('Change','变化'),Width:110,SortMemberPath:'Change',Binding:'ChangeText'
    }]
    default: return [id,title,group,amount]
  }
}
const tableColumns=computed(()=>names.map((_,index)=>columns(index)))
const nameMenu=ref<InstanceType<typeof MenuFlyout>>()
const rowMenu=ref<InstanceType<typeof MenuFlyout>>()
const headerMenu=ref<InstanceType<typeof MenuFlyout>>()
const tableMenu=ref<InstanceType<typeof MenuFlyout>>()
const context=ref<typeof items[number]>()
const contextColumn=ref('')
const contextHeader=ref('')
const status=ref(label('No menu command chosen.','尚未选择菜单命令。'))
function menu(event:MouseEvent,index:number){
  if(index!==5) return
  event.preventDefault()
  const target=event.target as HTMLElement
  const cell=target.closest<HTMLElement>('[role=gridcell],[role=columnheader]')
  if(!cell) return tableMenu.value?.ShowAt(target, { ContextPoint: contextRequestPoint(event, target) })
  const row=cell.parentElement!
  const column=columns(5)[Array.from(row.children).indexOf(cell)]
  contextHeader.value=column?.Header ?? ''
  contextColumn.value=column && 'Binding' in column ? column.Binding : ''
  if(cell.role==='columnheader') return headerMenu.value?.ShowAt(cell, { ContextPoint: contextRequestPoint(event, cell) })
  context.value=menuRows.value[Number(row.getAttribute('aria-rowindex'))-2]
  return (contextColumn.value==='Name'?nameMenu:rowMenu).value?.ShowAt(cell, { ContextPoint: contextRequestPoint(event, cell) })
}
async function command(action:string){
  const item=context.value
  if(action==='restore') menuRows.value=makeRows()
  else if(action==='show') hidden.value.clear()
  else if(action==='hide' && hidden.value.size<2) hidden.value.add(contextColumn.value)
  else if(item){
    if(action==='remove') menuRows.value=menuRows.value.filter(row=>row!==item)
    if(action==='move') item.Category=categories[(categories.indexOf(item.Category)+1)%3]!
    if(action==='copy' || action==='row'){
      try { await navigator.clipboard.writeText(action==='copy'?item.Name:[item.Id,item.Name,item.Category].join('\t')) }
      catch { status.value=label('Copy failed.','复制失败。'); return }
    }
  }
  switch(action){
    case 'show': status.value=label('Showing all columns.','已显示所有列。'); break
    case 'hide': status.value=label('Hid the '+contextHeader.value+' column.','已隐藏“'+contextHeader.value+'”列。'); break
    case 'move': status.value=label('Moved '+item?.Name+' to '+item?.Category+'.','已将'+item?.Name+'移到 '+item?.Category+'。'); break
    case 'remove': status.value=label('Removed '+item?.Name+'.','已移除'+item?.Name+'。'); break
    case 'restore': status.value=label('Restored all items.','已恢复所有项目。'); break
    default: status.value=label('Copied to clipboard.','已复制到剪贴板。')
  }
}
function changed(index:number,args:{AddedItems:TableItem[]}) {
  if(index!==0) return
  const item=args.AddedItems[0]
  selection.value=item ? label('Selected: '+item.Name+' (ID '+item.Id+').','已选择 '+item.Name+'（ID '+item.Id+'）。') : ''
}
</script>
<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page">
        <StackPanel class="page-heading">
          <TextBlock class="page-header" :Text="t('catalog.item.tableview.title')" />
          <TextBlock class="page-description" :Text="t('catalog.item.tableview.subtitle')" TextWrapping="WrapWholeWords" />
          <StackPanel class="page-header-actions" Orientation="Horizontal">
            <Button class="header-action" :AutomationProperties.Name="label('Toggle theme','切换主题')" @Click="toggleTheme">
              <FontIcon Glyph="&#xE706;" />
            </Button>
            <ToggleButton class="header-action" :IsChecked="isFavoriteState" :AutomationProperties.Name="label('Favorite','收藏')" @Click="toggleFavorite">
              <FontIcon :Glyph="isFavoriteState?'\uE735':'\uE734'" />
            </ToggleButton>
          </StackPanel>
        </StackPanel>
        <StackPanel class="gallery-page-content" Spacing="16">
          <TextBlock TextWrapping="Wrap" :Text="label('In native App.xaml, merge TabularControlsResources after XamlControlsResources.','在原生 App.xaml 中，把 TabularControlsResources 合并到 XamlControlsResources 之后。')" />
          <Grid>
            <ScrollViewer HorizontalScrollMode="Enabled" HorizontalScrollBarVisibility="Auto" VerticalScrollBarVisibility="Disabled">
              <SampleCodePresenter :Code="resourceCode" SampleType="XAML" />
            </ScrollViewer>
            <CopyButton HorizontalAlignment="Right" VerticalAlignment="Top" :text="resourceCode"
              :label="label('Copy code','复制代码')" :copiedMessage="label('Copied','已复制')">
              <FontIcon Glyph="&#xE8C8;" />
            </CopyButton>
          </Grid>
          <ControlExample v-for="(title,i) in names" :key="i" :HeaderText="locale==='zh-CN'?title:samples[i]?.title" :Theme="pageTheme"
            HorizontalContentAlignment="Stretch"
            :Xaml="samples[i]?.xaml" :CSharp="samples[i]?.cSharp" :Substitutions="substitutions">
            <ControlExample.Example>
              <StackPanel Spacing="12">
                <TextBlock TextWrapping="Wrap" :Text="descriptions[i]" />
                <TextBox v-if="i===1" Width="300" HorizontalAlignment="Left" :Header="label('Filter by name or category','按名称或类别筛选')" :PlaceholderText="label('Try Alpha or Item 2','试试 Alpha 或项目 2')" v-model:Text="filter" />
                <InfoBar v-if="i===4" :IsOpen="!!validation" IsClosable="False" Severity="Error" :Title="label('Invalid value','值无效')" :Message="validation" />
                <TableView @contextmenu="menu($event,i)" :ref="(table:unknown)=>registerTable(i,table)"
                  :Height="heights[i]" :MaxWidth="maxWidths[i]"
                  :ItemsSource="sources[i]!" :Columns="tableColumns[i]!" @CellEditEnding="validation=''" @BeginningEdit="validation=''" :IsReadOnly="i!==4 || readOnly"
                  :CanUserResizeColumns="i===0 && resizing" :CanUserSortColumns="i===0 || i===3 || i===6"
                  @Sorted="(_,args)=>sorted(i,args)"
                  :SelectionMode="selectionModeFor(i)" :Density="i===7?density:'Standard'"
                  :GridLinesVisibility="gridLinesFor(i)"
                  :RowBackground="i===7?'var(--CardBackgroundFillColorDefaultBrush)':undefined"
                  :AlternatingRowBackground="i===7 && banding?'var(--SubtleFillColorSecondaryBrush)':undefined"
                  @SelectionChanged="(_,args)=>changed(i,args)">
                  <template #EmptyTemplate>
                    <TextBlock v-if="i===1" Margin="24" :Text="label('No items match the filter.','没有符合条件的项目。')" />
                    <TextBlock v-if="i===2" Margin="24" HorizontalAlignment="Center" VerticalAlignment="Center" :Text="label('No files or folders match the filter.','没有匹配的文件或文件夹。')" />
                    <TextBlock v-if="i===6" Margin="24" :Text="label('No values of 50 or more right now.','当前没有大于或等于 50 的值。')" />
                    <StackPanel v-if="i===7" HorizontalAlignment="Center" VerticalAlignment="Center" Padding="32" Spacing="8">
                      <FontIcon v-if="diagnosticIcon" FontFamily="TableViewDiagnostic" FontSize="32" Glyph="&#xE9D9;" HorizontalAlignment="Center" />
                      <PathIcon v-else Width="32" Height="32" HorizontalAlignment="Center"
                        Data="M0,15 L7,15 L11,3 L17,25 L21,10 L25,15 L32,15 L32,17 L24,17 L22,14 L17,31 L11,10 L8,17 L0,17 Z" />
                      <TextBlock :Text="label('No items','暂无项目')" HorizontalAlignment="Center" Style="{ThemeResource SubtitleTextBlockStyle}" FontSize="20" FontWeight="SemiBold" />
                      <TextBlock MaxWidth="320" HorizontalAlignment="Center" TextAlignment="Center" TextWrapping="Wrap" :Text="label('Turn off the empty-state option to restore 1,000 items.','关闭空状态可恢复 1,000 个项目。')" />
                    </StackPanel>
                  </template>
                </TableView>
                <TextBlock v-if="i===5" :Text="status" />
                <TextBlock v-if="i===0" TextWrapping="Wrap" :Text="label('ID cannot be sorted or resized. Value sorts largest first; the third click restores source order.','ID 列不可排序或调整宽度。数值列先降序排列，第三次点击恢复原始顺序。')" />
                <TextBlock v-if="i===0" :Text="sortStatus || label('Rows are in source order.','按源数据顺序显示。')" />
                <TextBlock v-if="i===0" :Text="selection || label('No row selected.','未选择行。')" />
              </StackPanel>
            </ControlExample.Example>
            <ControlExample.Options v-if="[0,1,2,4,6,7].includes(i)">
              <StackPanel v-if="i===0" Spacing="12">
                <ComboBox :Header="label('Selection mode','选择模式')" :ItemsSource="[label('Single','单选'),label('None','无')]"
                  :SelectedIndex="single?0:1" @SelectionChanged="(sender: { SelectedIndex: number }) => single=sender.SelectedIndex===0" />
                <ToggleSwitch :Header="label('Column resizing','调整列宽')" :OnContent="label('Enabled','启用')" :OffContent="label('Disabled','禁用')" v-model:IsOn="resizing" />
                <ToggleSwitch :Header="label('First column','首列')" v-model:IsOn="freeze"
                  :OnContent="label('Frozen','冻结')" :OffContent="label('Scrollable','可滚动')" />
              </StackPanel>
              <StackPanel v-if="i===1" Spacing="12">
                <ComboBox :Header="label('Group by','分组依据')" :ItemsSource="[label('None','无'),category]" :SelectedIndex="grouped?1:0"
                  @SelectionChanged="(sender:{SelectedIndex:number})=>grouped=sender.SelectedIndex===1" />
                <Button :Content="label('Expand all groups','展开所有组')" @Click="filterTable?.ExpandAllGroups()" />
                <Button :Content="label('Collapse all groups','折叠所有组')" @Click="filterTable?.CollapseAllGroups()" />
              </StackPanel>
              <StackPanel v-if="i===2" Width="240" Spacing="12">
                <TextBox :Header="label('Filter by name','按名称筛选')" :PlaceholderText="label('Try jpg or Notes','试试 jpg 或 Notes')" v-model:Text="fileFilter" />
                <Button :Content="label('Expand all rows','展开所有行')" @Click="hierarchyTable?.ExpandAllRows()" />
                <Button :Content="label('Collapse all rows','折叠所有行')" @Click="hierarchyTable?.CollapseAllRows()" />
              </StackPanel>
              <ToggleSwitch v-if="i===4" :Header="label('Read-only','只读')" :OnContent="label('Read-only','只读')" :OffContent="label('Editable','可编辑')" v-model:IsOn="readOnly" />
              <StackPanel v-if="i===6" Width="240" Spacing="12">
                <ComboBox :Header="label('Shaping','数据组织方式')" :ItemsSource="liveModes" :SelectedIndex="mode"
                  @SelectionChanged="(sender:{SelectedIndex:number})=>mode=sender.SelectedIndex" />
                <ToggleSwitch :Header="label('Updates','更新')" :OnContent="label('Every second','每秒更新')" :OffContent="label('Paused','已暂停')" v-model:IsOn="running" />
                <ToggleSwitch :Header="label('Live shaping','实时调整')" :OnContent="label('Rows move as values change','随数值变化移动行')" :OffContent="label('Rows stay in place','行位置固定')" v-model:IsOn="shaping" />
                <ToggleSwitch :Header="label('Filter','筛选')" :OnContent="label('Values of 50 or more','值至少为 50')" :OffContent="label('All rows','所有行')" v-model:IsOn="highOnly" />
              </StackPanel>
              <StackPanel v-if="i===7" Spacing="12" Width="240">
                <ComboBox :Header="label('Density','密度')" :ItemsSource="locale==='zh-CN'?['紧凑','标准','宽松']:densities"
                  :SelectedIndex="densities.indexOf(density)" @SelectionChanged="(sender: { SelectedIndex: number }) => density=densities[sender.SelectedIndex] ?? 'Standard'" />
                <ComboBox :Header="label('Grid lines','网格线')" :ItemsSource="locale==='zh-CN'?['全部','水平','垂直','无']:gridLines"
                  :SelectedIndex="gridLines.indexOf(lines)" @SelectionChanged="(sender: { SelectedIndex: number }) => lines=gridLines[sender.SelectedIndex] ?? 'All'" />
                <ToggleSwitch :Header="label('Row banding','交替行背景')" :OnContent="label('Alternating rows','交替行')" :OffContent="label('Off','关')" v-model:IsOn="banding" />
                <ToggleSwitch :Header="label('Data','数据')" :OffContent="label('1,000 items','1,000 个项目')" :OnContent="label('Empty state','空状态')" v-model:IsOn="empty" />
              </StackPanel>
            </ControlExample.Options>
          </ControlExample>
          <MenuFlyout ref="nameMenu">
            <MenuFlyoutItem Icon="Copy" :Text="label('Copy name','复制名称')" @Click="command('copy')" />
          </MenuFlyout>
          <MenuFlyout ref="rowMenu">
            <MenuFlyoutItem Icon="Copy" :Text="label('Copy row','复制行')" @Click="command('row')" />
            <MenuFlyoutItem :Text="label('Move to next category','移到下一类别')" @Click="command('move')" />
            <MenuFlyoutSeparator />
            <MenuFlyoutItem Icon="Delete" :Text="label('Remove','移除')" @Click="command('remove')" />
          </MenuFlyout>
          <MenuFlyout ref="headerMenu">
            <MenuFlyoutItem :Text="label('Hide '+contextHeader,'隐藏'+contextHeader+'列')" :IsEnabled="hidden.size<2" @Click="command('hide')" />
            <MenuFlyoutItem :Text="label('Show all columns','显示所有列')" @Click="command('show')" />
          </MenuFlyout>
          <MenuFlyout ref="tableMenu">
            <MenuFlyoutItem :Text="label('Restore all items','恢复所有项目')" @Click="command('restore')" />
          </MenuFlyout>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<style scoped>
@font-face {
  font-family: TableViewDiagnostic;
  src: local("Segoe Fluent Icons"), local("Segoe MDL2 Assets");
  unicode-range: U+E9D9;
}
</style>
