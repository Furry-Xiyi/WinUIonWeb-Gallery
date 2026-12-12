<template>
  <Page>

    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page">
        <StackPanel class="page-heading">
          <TextBlock class="page-header" Text="{x:Bind Labels.Title, Mode=OneWay}" FontSize="28" FontWeight="SemiBold" />
          <TextBlock class="page-description" Text="{x:Bind Labels.Description, Mode=OneWay}" TextWrapping="WrapWholeWords" />
          <StackPanel class="page-header-actions" Orientation="Horizontal" Spacing="4">
            <Button Click="toggleTheme" ToolTipService.ToolTip="{x:Bind Labels.ToggleTheme, Mode=OneWay}" AutomationProperties.Name="{x:Bind Labels.ToggleTheme, Mode=OneWay}"><FontIcon Glyph="&#xE706;" FontSize="16" /></Button>
            <ToggleButton IsChecked="{x:Bind isFavoriteState, Mode=OneWay}" Click="toggleFavorite" ToolTipService.ToolTip="{x:Bind FavoriteLabel, Mode=OneWay}" AutomationProperties.Name="{x:Bind FavoriteLabel, Mode=OneWay}"><FontIcon Glyph="{x:Bind FavoriteGlyph, Mode=OneWay}" FontSize="16" /></ToggleButton>
          </StackPanel>
        </StackPanel>
        <StackPanel class="gallery-page-content">
        <StackPanel>
          <ControlExample x:Name="Example1" SampleDefinition="TextBox\SimpleTextbox.txt" HeaderText="{x:Bind Labels.Header0, Mode=OneWay}" Theme="{x:Bind pageTheme, Mode=OneWay}" Xaml="{x:Bind Sources[0].Xaml}" CSharp="{x:Bind Sources[0].CSharp}">
            <ControlExample.Example>
              <TextBox AutomationProperties.Name="{x:Bind Labels.Text4, Mode=OneWay}" />
            </ControlExample.Example>
            <ControlExample.Output />
            <ControlExample.Options />

          </ControlExample>
          <ControlExample x:Name="Example2" SampleDefinition="TextBox\TextboxHeaderPlaceholderText.txt" HeaderText="{x:Bind Labels.Header1, Mode=OneWay}" Theme="{x:Bind pageTheme, Mode=OneWay}" Xaml="{x:Bind Sources[1].Xaml}" CSharp="{x:Bind Sources[1].CSharp}">
            <ControlExample.Example>
              <TextBox Header="{x:Bind Labels.Text6, Mode=OneWay}" PlaceholderText="{x:Bind Labels.Text7, Mode=OneWay}" />
            </ControlExample.Example>
            <ControlExample.Output />
            <ControlExample.Options />

          </ControlExample>
          <ControlExample x:Name="Example3" SampleDefinition="TextBox\ReadOnlyTextboxVarious.txt" HeaderText="{x:Bind Labels.Header2, Mode=OneWay}" Theme="{x:Bind pageTheme, Mode=OneWay}" Xaml="{x:Bind Sources[2].Xaml}" CSharp="{x:Bind Sources[2].CSharp}">
            <ControlExample.Example>
              <TextBox AutomationProperties.Name="{x:Bind Labels.Text9, Mode=OneWay}" CharacterSpacing="200" FontFamily="Arial" FontSize="24" FontStyle="Italic" Foreground="#5178BE" IsReadOnly="True" Text="{x:Bind Labels.Text10, Mode=OneWay}" />
            </ControlExample.Example>
            <ControlExample.Output />
            <ControlExample.Options />

          </ControlExample>
          <ControlExample x:Name="Example4" SampleDefinition="TextBox\MultiLineTextboxSpell.txt" HeaderText="{x:Bind Labels.Header3, Mode=OneWay}" Theme="{x:Bind pageTheme, Mode=OneWay}" Xaml="{x:Bind Sources[3].Xaml}" CSharp="{x:Bind Sources[3].CSharp}">
            <ControlExample.Example>
              <TextBox MinWidth="400" AcceptsReturn="True" AutomationProperties.Name="{x:Bind Labels.Text12, Mode=OneWay}" IsSpellCheckEnabled="True" SelectionHighlightColor="Green" TextWrapping="Wrap" />
            </ControlExample.Example>
            <ControlExample.Output />
            <ControlExample.Options />

          </ControlExample>
        </StackPanel>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>

  </Page>
</template>

<script setup>
import { computed, inject, onMounted, provide, ref, shallowReactive } from 'vue';
import { Button } from 'winuionweb';
import { ToggleButton } from 'winuionweb';
import { FontIcon } from 'winuionweb';
import ControlExample from '../../components/ControlExample.vue';
import { Page } from 'winuionweb';
import { ScrollViewer } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { Grid } from 'winuionweb';
import { RowDefinition } from 'winuionweb';
import { ColumnDefinition } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { TextBox } from 'winuionweb';
import { AutoSuggestBox } from 'winuionweb';
import { NumberBox } from 'winuionweb';
import { PasswordBox } from 'winuionweb';
import { RichEditBox } from 'winuionweb';
import { RichTextBlock } from 'winuionweb';
import { RelativePanel } from 'winuionweb';
import { Image } from 'winuionweb';
import { RadioButtons } from 'winuionweb';
import { RadioButton } from 'winuionweb';
import { ToggleSwitch } from 'winuionweb';
import { CheckBox } from 'winuionweb';
import { ComboBox } from 'winuionweb';
import { DropDownButton } from 'winuionweb';
import { Flyout } from 'winuionweb';
import { VariableSizedWrapGrid } from 'winuionweb';
import { Rectangle } from 'winuionweb';
import { SymbolIcon } from 'winuionweb';
import { RichTextBlockOverflow } from 'winuionweb';
import SampleCodePresenter from '../../components/SampleCodePresenter.vue';
import { Run, Span, Bold, Italic, Underline, LineBreak, Hyperlink, Paragraph } from 'winuionweb/runtime';
import { ComboBoxItem, XamlString } from 'winuionweb/runtime';
import { ControlExampleSubstitution } from '../../components/ControlExampleProperties';
import { XamlStyle as Style, XamlSetter as Setter } from 'winuionweb/runtime';
import { ResourceDictionary } from 'winuionweb/runtime';
import { xamlNameScopeKey, xamlScopeKey } from 'winuionweb/runtime';
import { useI18n } from 'winuionweb/runtime';
import { createPageState } from '../../utils/pageState';

import Sample0 from '../samples/TextBox/SimpleTextbox.txt?raw';
import Sample1 from '../samples/TextBox/TextboxHeaderPlaceholderText.txt?raw';
import Sample2 from '../samples/TextBox/ReadOnlyTextboxVarious.txt?raw';
import Sample3 from '../samples/TextBox/MultiLineTextboxSpell.txt?raw';
const { t } = useI18n();
const currentPage = inject('currentPage');
const { isFavoriteState, pageTheme, toggleTheme, toggleFavorite } = createPageState(currentPage?.value || 'textbox');
const controls = shallowReactive({});
provide(xamlNameScopeKey, controls);
const Labels = computed(() => ({ Title: t('text.textbox'), Description: t('text.use-a-textbox-to-let-a-user-enter-simple-text-in'), ToggleTheme: t('gallery.page-header.toggle-theme'), Header0: t('text.a-simple-textbox'), Text4: t('TextControls.TextBox.Label1'), Header1: t('sample.textbox.header-placeholder'), Text6: t('sample.textbox.enter-your-name'), Text7: t('sample.textbox.name-placeholder'), Header2: t('sample.textbox.readonly-properties'), Text9: t('TextControls.TextBox.Label2'), Text10: t('sample.common.excited-text'), Header3: t('sample.textbox.multiline-spellcheck-selection'), Text12: t('TextControls.TextBox.Label3') }));
const FavoriteLabel = computed(() => t(isFavoriteState.value ? 'gallery.remove-favorite' : 'gallery.add-favorite'));
const FavoriteGlyph = computed(() => isFavoriteState.value ? '\uE735' : '\uE734');
const Sources = [Sample0,Sample1,Sample2,Sample3].map(sample => ({ Xaml: sample.split(/^--- xaml\r?\n/m)[1]?.split(/^--- c#/m)[0]?.trim() ?? '', CSharp: sample.split(/^--- c#\r?\n/m)[1]?.trim() ?? '' }));


provide(xamlScopeKey, { Labels, FavoriteLabel, FavoriteGlyph, isFavoriteState, pageTheme, Sources, toggleTheme, toggleFavorite });
</script>

<style scoped>
.page-heading { position: relative; }
.page-header { margin: 0 80px 8px 0; }
.page-description { margin: 0 0 16px; color: var(--text-secondary); }
.page-header-actions { position: absolute; top: 0; right: 0; }
.gallery-page-content { min-width: 0; }
</style>
