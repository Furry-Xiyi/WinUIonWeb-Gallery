export default function storagePickersStrings(chinese: boolean) {
  const labels = chinese ? {
    notice1: '选取器会重新打开', noticeBold: '上次选定的位置和视图', notice2: '。',
    and: ' 和 ', notice3: ' 仅在', first: '首次打开', notice4: '选取器时生效（例如刚安装应用或没有上一次选择时）。',
    browserNotice: '网页由浏览器控制对话框。确认按钮文字、视图模式和部分起始位置仅用于演示 WinUI；网页只能显示文件或文件夹名称。缩略图仅支持浏览器可解码的图片。',
    single: '选取单个文件', multiple: '选取多个文件', save: '保存文件', folder: '选取文件夹', thumbnail: '选取文件并显示其缩略图',
    pickSingle: '选取单个文件', pickMultiple: '选取多个文件', saveFile: '保存文件', pickFolder: '选取文件夹', pickThumbnail: '选取文件',
    noFile: '尚未选取文件', noFiles: '尚未选取文件', noSaved: '尚未保存文件', noFolder: '尚未选取文件夹',
    fileType: '文件类型', fileTypes: '文件类型：', commit: '确认按钮文字', open: '打开', location: '建议的起始位置', view: '视图模式',
    all: '所有文件 (*)', txt: '文本文件 (*.txt)', images: '图片 (*.jpg, *.png)', json: 'JSON 文件 (*.json)', xml: 'XML 文件 (*.xml)',
    content: '文件内容', extension: '默认扩展名', fileName: '建议的文件名', suggestedFolder: '建议的文件夹', optional: '可选',
    savePlaceholder: '保存', selectFolder: '选择文件夹', thumbnailImage: '文件缩略图', thumbnailMode: '缩略图模式', thumbnailSize: '请求的大小（像素）',
    pickFileCommit: '选取文件', pickFilesCommit: '选取多个文件', saveFileCommit: '保存文件', pickFolderCommit: '选取文件夹',
    newDocument: '新建文档', hello: '你好，WinUI！',
    noFileSelected: '未选择文件。', noFilesSelected: '未选择文件。', noFolderSelected: '未选择文件夹。',
    failed: '选取器操作失败。请重试，或检查浏览器是否支持此操作。', canceled: '已取消保存文件。', download: '已请求下载：',
    picked: '已选取：', saved: '文件已保存：', folderSelected: '已选择文件夹：', noThumbnail: '所选文件没有可用的浏览器缩略图。',
    file: '文件：', mode: '模式：', requested: '请求的大小：', returned: '返回的大小：',
  } : {
    notice1: 'The picker reopens in the ', noticeBold: 'last selected location and view', notice2: '. The ',
    and: ' and ', notice3: ' are only applied the ', first: 'first time', notice4: ' the picker is opened (for example, right after app installation or when no previous selection exists).',
    browserNotice: 'The browser controls web dialogs. Custom commit labels, view modes, and some start locations are WinUI demonstrations only; web apps can only display file and folder names. Thumbnails are limited to images the browser can decode.',
    single: 'Pick single file', multiple: 'Pick multiple files', save: 'Save file', folder: 'Pick folder', thumbnail: 'Pick a file and display its thumbnail',
    pickSingle: 'Pick a single file', pickMultiple: 'Pick multiple files', saveFile: 'Save a file', pickFolder: 'Pick a folder', pickThumbnail: 'Pick a file',
    noFile: 'No file picked', noFiles: 'No files picked', noSaved: 'No file saved', noFolder: 'No folder picked',
    fileType: 'File type', fileTypes: 'File types:', commit: 'Commit button text', open: 'Open', location: 'Suggested start location', view: 'View mode',
    all: 'All Files (*)', txt: 'Text Files (*.txt)', images: 'Images (*.jpg, *.png)', json: 'JSON Files (*.json)', xml: 'XML Files (*.xml)',
    content: 'File content', extension: 'Default extension', fileName: 'Suggested file name', suggestedFolder: 'Suggested folder', optional: 'Optional',
    savePlaceholder: 'Save', selectFolder: 'Select folder', thumbnailImage: 'File thumbnail', thumbnailMode: 'Thumbnail mode', thumbnailSize: 'Requested size (px)',
    pickFileCommit: 'Pick File', pickFilesCommit: 'Pick Files', saveFileCommit: 'Save File', pickFolderCommit: 'Pick Folder',
    newDocument: 'NewDocument', hello: 'Hello, WinUI!',
    noFileSelected: 'No file selected.', noFilesSelected: 'No files selected.', noFolderSelected: 'No folder selected.',
    failed: 'The picker operation failed. Try again or check whether your browser supports it.', canceled: 'File save canceled.', download: 'Download requested: ',
    picked: 'Picked: ', saved: 'File saved: ', folderSelected: 'Folder selected: ', noThumbnail: 'No browser thumbnail is available for the selected file.',
    file: 'File: ', mode: 'Mode: ', requested: 'Requested size: ', returned: 'Returned size: ',
  }
  const locations = chinese
    ? ['文档库', '此电脑', '桌面', '下载', '音乐库', '图片库', '视频库', '3D 对象', '未指定']
    : ['DocumentsLibrary', 'ComputerFolder', 'Desktop', 'Downloads', 'MusicLibrary', 'PicturesLibrary', 'VideosLibrary', 'Objects3D', 'Unspecified']
  const views = chinese ? ['列表', '缩略图'] : ['List', 'Thumbnail']
  const thumbnailModes = chinese
    ? ['图片视图', '视频视图', '音乐视图', '文档视图', '列表视图', '单个项目']
    : ['PicturesView', 'VideosView', 'MusicView', 'DocumentsView', 'ListView', 'SingleItem']
  return { labels, locations, views, thumbnailModes }
}

