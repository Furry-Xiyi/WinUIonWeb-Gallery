[CmdletBinding()]
param([string]$ReferenceZip, [switch]$CheckParity)

if ($CheckParity -and !$ReferenceZip) { throw "-CheckParity requires the official Gallery source ZIP." }

$ErrorActionPreference = 'Stop'
$sampleRoot = (Resolve-Path (Join-Path $PSScriptRoot '../src/gallery/samples')).Path

function Get-XamlFragment([string]$text, [string]$fileName) {
    if ($fileName.EndsWith('.xaml')) { return $text.Trim() }
    $section = [regex]::Match($text, '(?sm)^--- xaml\s*\r?\n(?<xaml>.*?)(?=^--- +\w|\z)')
    if ($section.Success) { return $section.Groups['xaml'].Value.Trim() }
    if ($fileName.EndsWith('_xaml.txt')) { return $text.Trim() }
    return ''
}

function Expand-TestSubstitutions([string]$fragment) {
    # Gallery's $(...) holes can be element names, attributes, attribute
    # values, or markup. Replace according to position solely for XML syntax
    # inspection; the Gallery renders the real value in its Source tab.
    $fragment = [regex]::Replace($fragment, '(</?(?:\w+:)?)\$\((\w+)\)', '$1Audit$2')
    $inTag = $false
    $quote = [char]0
    $placeholders = [regex]::Matches($fragment, '\$\((?<name>\w+)\)')
    $out = [Text.StringBuilder]::new()
    $start = 0
    foreach ($token in $placeholders) {
        for ($i = $start; $i -lt $token.Index; $i++) {
            $c = $fragment[$i]
            if ($quote -ne [char]0) { if ($c -eq $quote) { $quote = [char]0 }; continue }
            if ($c -eq '<') { $inTag = $true }
            elseif ($c -eq '>') { $inTag = $false }
            elseif ($inTag -and ($c -eq '"' -or $c -eq "'")) { $quote = $c }
        }
        [void]$out.Append($fragment, $start, $token.Index - $start)
        if ($quote -ne [char]0) { [void]$out.Append('AuditValue') }
        elseif ($inTag) { [void]$out.Append((' AuditPlaceholder{0}="" ' -f $token.Groups['name'].Value)) }
        $start = $token.Index + $token.Length
    }
    [void]$out.Append($fragment, $start, $fragment.Length - $start)
    return $out.ToString()
}

function Test-XamlXml([string]$markup, [bool]$isDocument) {
    if (!$isDocument) {
        $markup = Expand-TestSubstitutions $markup
        $namespaces = [regex]::Matches($markup, '(?:</?|\s)(?<prefix>[A-Za-z_]\w*):[A-Za-z_]\w*') |
            ForEach-Object { $_.Groups['prefix'].Value } | Sort-Object -Unique |
            Where-Object { $_ -ne 'xmlns' -and $_ -ne 'xml' } |
            ForEach-Object { 'xmlns:{0}="urn:gallery-audit:{0}"' -f $_ }
        $markup = '<GalleryFragment {0}>{1}</GalleryFragment>' -f ($namespaces -join ' '), $markup
    }
    $settings = [Xml.XmlReaderSettings]::new()
    $settings.DtdProcessing = [Xml.DtdProcessing]::Prohibit
    $inputReader = [IO.StringReader]::new($markup)
    $reader = [Xml.XmlReader]::Create($inputReader, $settings)
    try { while ($reader.Read()) {} }
    finally { $reader.Dispose(); $inputReader.Dispose() }
}

$archive = if ($ReferenceZip) { [IO.Compression.ZipFile]::OpenRead((Resolve-Path $ReferenceZip).Path) } else { $null }
$reference = @{}
if ($archive) {
    foreach ($entry in $archive.Entries) {
        if ($entry.FullName -match '/WinUIGallery/Samples/(?<path>.+)$') {
            $reference[$Matches['path']] = $entry
        }
    }
}

# Keep intentional Web-host additions and fixes for invalid upstream examples explicit.
$parityExceptions = @{
    'CaptureElement/CaptureElementPreviewSample_xaml.txt' = 'Keep the Web camera button and separate opt-in switch example rather than copying the native device selector.'
    'SwipeControl/SwipeControlSwipeLeftInvokeExecute.txt' = 'Upstream references ArchiveIcon but declares DeleteIcon; keep the working Archive resource.'
    'TabView/CompleteTabviewWindowingSample.txt' = 'The local Gallery presents a complete windowing sample, not an excerpt.'
    'TabView/TabviewBoundCollectionMydata.txt' = 'The local sample includes the strongly typed TabItemTemplate so the excerpt is usable.'
    'TitleBar/EndEndTitlebarSample.txt' = 'Keep the Gallery desktop host tall caption integration and pane synchronization.'
    'TitleBar/TitlebarConfiguration.txt' = 'Local developer example also documents the Electron caption bridge properties.'
    'TitleBar/TitlebarDragRegions.txt' = 'The desktop host sets Tall to accommodate the caption and search box.'
    'TreeView/TreeviewItemtemplateselector.txt' = 'Replace the upstream Page ellipsis with real XML namespace declarations.'
}
function Get-XamlTokens([string]$markup) {
    # Ignore formatting outside quoted attribute values; keep literal text and
    # attribute values intact (including spaces inside bindings and strings).
    $parts = [regex]::Matches($markup, '<!--[\s\S]*?-->|"[^"]*"|''[^'']*''|[^\s"''<>/=]+|[<>/=]')
    return ($parts.Value -join [char]31)
}

$matched = 0
$knownDifferences = 0
$withoutReference = 0
$checked = 0
$mapped = 0
$issues = [Collections.Generic.List[string]]::new()
try {
    foreach ($file in (Get-ChildItem -LiteralPath $sampleRoot -Recurse -File -Include '*.txt','*.xaml')) {
        $path = [IO.Path]::GetRelativePath($sampleRoot, $file.FullName).Replace('\', '/')
        $markup = Get-XamlFragment ([IO.File]::ReadAllText($file.FullName)) $file.Name
        if ($markup -notmatch '^<') { continue }
        $checked++
        $entry = $null
        foreach ($candidate in @($path, "SampleCode/$path", "SampleCode/Media/$($file.Name)")) {
            if ($reference.ContainsKey($candidate)) { $entry = $reference[$candidate]; break }
        }
        if ($entry) {
            $mapped++
            if ($CheckParity) {
                $r = [IO.StreamReader]::new($entry.Open())
                try { $upstream = Get-XamlFragment ($r.ReadToEnd()) $file.Name }
                finally { $r.Dispose() }
                if ((Get-XamlTokens $markup) -ceq (Get-XamlTokens $upstream)) { $matched++ }
                elseif ($parityExceptions.ContainsKey($path)) {
                    $knownDifferences++
                    Write-Output ("Intentional: {0}: {1}" -f $path, $parityExceptions[$path])
                } else { $issues.Add("$path : XAML differs from the official source") }
            }
        } elseif ($CheckParity) { $withoutReference++; Write-Output "Local sample (no reference file): $path" }
        try { Test-XamlXml $markup ($file.Extension -eq '.xaml') }
        catch { $issues.Add(('{0}: {1}' -f $path, $_.Exception.InnerException.Message)) }
    }
} finally { if ($archive) { $archive.Dispose() } }

'Checked {0} local XAML documents/fragments; {1} map to supplied Gallery ZIP by sample path.' -f $checked, $mapped
if ($CheckParity) { 'Parity: {0} aligned, {1} intentional differences, {2} local samples.' -f $matched,$knownDifferences,$withoutReference }
if ($issues.Count) {
    $issues | Write-Output
    throw ('{0} XAML audit issue(s)' -f $issues.Count)
}
