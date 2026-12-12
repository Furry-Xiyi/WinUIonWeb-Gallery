"""Translate the pinned WinUI Gallery color-section XAML to Vue template syntax."""
from pathlib import Path
from html import escape
from json import dumps
from xml.etree import ElementTree as ET

root = Path(__file__).resolve().parents[1]
src = root / 'docs/reference/WinUI-Gallery/Color'
out = root / 'src/gallery/components/ColorSections'
out.mkdir(parents=True, exist_ok=True)
backdrops = {'MicaBackdrop', 'DesktopAcrylicBackdrop'}
display_attributes = {'Title', 'Description', 'ColorName', 'ColorExplanation', 'Text', 'Content', 'Header', 'Message'}
def phrase(text):
    encoded = dumps(text, ensure_ascii=False)[1:-1].replace('\\"', r'\x22')
    encoded = encoded.replace("'", r'\x27').replace('&', r'\x26').replace('<', r'\x3c').replace('>', r'\x3e')
    return "tr('" + encoded + "')"
def translate_text(text):
    return '{{ ' + phrase(text) + ' }}' if text else ''

def name(value):
    return value.rsplit('}', 1)[-1]

for file in sorted(src.glob('*Section.xaml')):
    imports = set()
    def render(node, indent=2):
        tag = name(node.tag)
        attrs = dict(node.attrib)
        attrs = {name(k): v for k, v in attrs.items() if not k.startswith('{')}
        if tag == 'SampleThemeListener':
            return '\n'.join(render(child, indent) for child in node)
        if tag == 'StackPanel' and attrs.get('Spacing') == '{StaticResource ColorSectionSpacing}':
            attrs['Spacing'] = '4'
        if attrs.get('Style') == '{StaticResource GalleryTileGridStyle}':
            del attrs['Style']
            attrs.update({'class':'gallery-color-cards', 'Background':'{ThemeResource GalleryBackgroundBrush}', 'BorderBrush':'{ThemeResource GalleryBorderBrush}', 'BorderThickness':'1', 'CornerRadius':'{StaticResource OverlayCornerRadius}'})
        if tag == 'Image' and attrs.get('Source', '').startswith('/Assets/'):
            attrs['Source'] = 'https://raw.githubusercontent.com/microsoft/WinUI-Gallery/07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery' + attrs['Source']
        if tag == 'ColorTile.Comment':
            tag = 'template'
            attrs = {'#comment':None}
        elif tag == 'Hyperlink':
            tag = 'a'
            attrs = {'href':'#/systembackdropelement' if 'Element' in attrs.get('Click','') else '#/systembackdrops'}
        else:
            imports.add(tag.split('.')[0])
        fields = ''.join(' '+k if v is None else
            ' :'+k+'="'+phrase(v)+'"' if k in display_attributes and not v.startswith('{') else
            ' '+k+'="'+escape(v,quote=True)+'"' for k,v in attrs.items())
        text = (node.text or '').strip()
        start = ' '*indent + '<'+tag+fields
        if not len(node) and not text:
            return start + ' />'
        if not len(node):
            return start + '>'+escape(text)+'</'+tag+'>'
        if text or any((child.tail or '').strip() for child in node):
            body = translate_text(text)+' '+' '.join(render(child,0)+' '+translate_text(' '.join((child.tail or '').split())) for child in node)
            return start+'>'+body+'</'+tag+'>'
        return start+'>\n'+'\n'.join(render(child, indent+2) for child in node)+'\n'+' '*indent+'</'+tag+'>'
    body = '\n'.join(render(child) for child in ET.parse(file).getroot())
    lines = ['<!-- Generated from Microsoft WinUI Gallery XAML. See docs/reference/WinUI-Gallery/Color/LICENSE. -->','<template>',body,'</template>','', '<script setup lang="ts">']
    lines += [f'import {n} from \'./{n}.vue\';' if n in {'ColorTile','ColorPageExample'} else f'import {n} from \'../../../components/{n}.vue\';' for n in sorted(imports-backdrops)]
    if imports & backdrops:
        lines.append('import { '+', '.join(sorted(imports & backdrops))+' } from \'../../../components/systemBackdropXaml\';')
    lines += ["import { useColorPageText } from './colorPageText';", 'const tr = useColorPageText();', '</script>','']
    (out / file.with_suffix('.vue').name).write_text('\n'.join(lines),encoding='utf-8')
