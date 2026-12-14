<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <div class="gallery-item-page">
      <div class="page-heading">
        <TextBlock class="page-header" Text="{x:Bind $t('text.expander'), Mode=OneWay}" />
        <TextBlock
          class="page-description"
          Text="{x:Bind $t('text.the-expander-control-lets-you-show-or-hide-less'), Mode=OneWay}"
          TextWrapping="WrapWholeWords" />
        <div class="page-header-actions">
          <Button class="header-action" Click="toggleTheme"><FontIcon class="icon" Glyph="&#xE706;" /></Button>
          <ToggleButton
            IsChecked="{x:Bind isFavoriteState, Mode=OneWay}"
            class="header-action"
            Click="toggleFavorite">
            <FontIcon class="icon" Glyph="{x:Bind ButtonContent1, Mode=OneWay}" />
          </ToggleButton>
        </div>
      </div>

      <div class="gallery-page-content">
        <ControlExample
          class="basic-input-example-theme"
          SampleDefinition="Expander\ExpanderTextHeaderContent.txt"
          ExampleHeight="160"
          HeaderText="{x:Bind $t('sample.expander.text-header-content'), Mode=OneWay}"
          Theme="{x:Bind pageTheme, Mode=OneWay}"
          Xaml="{x:Bind example1Code, Mode=OneWay}">
          <ControlExample.Example>
            <Expander
              IsExpanded="{x:Bind expander1Expanded, Mode=TwoWay}"
              ExpandDirection="{x:Bind expandDirection, Mode=OneWay}"
              Header="{x:Bind $t('sample.expander.header-text'), Mode=OneWay}"
              Content="{x:Bind $t('sample.expander.content-text'), Mode=OneWay}"
              VerticalAlignment="{x:Bind verticalAlignment, Mode=OneWay}">
            </Expander>
          </ControlExample.Example>
          <ControlExample.Options>
            <StackPanel>
              <ComboBox
                SelectedIndex="{x:Bind expandDirectionIndex, Mode=TwoWay}"
                Header="{x:Bind expandDirectionLabel, Mode=OneWay}"
                ItemsSource="{x:Bind expandDirectionItems, Mode=OneWay}"
                DisplayMemberPath="Text" />
            </StackPanel>
          </ControlExample.Options>
        </ControlExample>

        <ControlExample
          class="basic-input-example-theme"
          SampleDefinition="Expander\ModifyingExpandersContentAlignment.txt"
          HeaderText="{x:Bind $t('sample.expander.content-alignment'), Mode=OneWay}"
          Theme="{x:Bind pageTheme, Mode=OneWay}"
          Xaml="{x:Bind example2Code, Mode=OneWay}">
          <ControlExample.Example>
            <Expander Width="500" MaxWidth="100%" Padding="0" HorizontalContentAlignment="Left">
              <Expander.Header>
                <TextBlock
                  class="centered-header-text"
                  HorizontalTextAlignment="Center"
                  Text="{x:Bind $t('sample.expander.centered-header'), Mode=OneWay}" />
              </Expander.Header>
              <Expander.Content>
                <TextBlock Margin="4" Text="{x:Bind $t('sample.expander.left-aligned-content'), Mode=OneWay}" />
              </Expander.Content>
            </Expander>
          </ControlExample.Example>
        </ControlExample>
      </div>
    </div>
  </ScrollViewer>
</template>

<script setup>
import { FontIcon } from 'winuionweb';
import { computed as ButtonContentComputed, unref as ButtonContentUnref } from 'vue';
import { computed, inject, ref } from 'vue';
import { Button } from 'winuionweb';
import { ComboBox } from 'winuionweb';
import ControlExample from '../../components/ControlExample.vue';
import { Expander } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { ToggleButton } from 'winuionweb';
import { useI18n } from 'winuionweb/runtime';
import { createPageState } from '../../utils/pageState';

import { ScrollViewer } from 'winuionweb';
const { t } = useI18n();
const currentPage = inject('currentPage');
const pageKey = computed(() => currentPage?.value || 'expander');
const { isFavoriteState, pageTheme, toggleTheme, toggleFavorite } = createPageState(pageKey.value);

const expander1Expanded = ref(false);
const expandDirectionLabel = computed(() => t('sample.expander.expand-direction'));
const expandDirectionIndex = ref(0);
const expandDirectionItems = computed(() => [
  { Text: t('text.down'), Value: 'Down' },
  { Text: t('text.up'), Value: 'Up' }
]);
const expandDirection = computed(() => expandDirectionItems.value[expandDirectionIndex.value]?.Value ?? 'Down');
const verticalAlignment = computed(() => expandDirection.value === 'Up' ? 'Bottom' : 'Top');

const example1Code = computed(() => `<Expander
  IsExpanded="${expander1Expanded.value ? 'True' : 'False'}"
  ExpandDirection="${expandDirection.value}"
  Header="${t('sample.expander.header-text')}"
  Content="${t('sample.expander.content-text')}"
  VerticalAlignment="${verticalAlignment.value}" />`);

const example2Code = computed(() => `<Expander Width="500" Padding="0" HorizontalContentAlignment="Left">
  <Expander.Header>
    <TextBlock HorizontalTextAlignment="Center" Text="${t('sample.expander.centered-header')}" />
  </Expander.Header>
  <Expander.Content>
    <TextBlock Margin="4" Text="${t('sample.expander.left-aligned-content')}" />
  </Expander.Content>
</Expander>`);
const ButtonContent1 = ButtonContentComputed(() => ButtonContentUnref(isFavoriteState) ? '' : '');
</script>

<style scoped>
.page-heading { position: relative; }
.page-header { font-size: 28px; font-weight: 600; margin: 0 0 8px; color: var(--text-primary); }
.page-description { color: var(--text-secondary); margin: 0 72px 16px 0; line-height: 20px; }
.page-header-actions { position: absolute; top: 0; right: 0; display: flex; gap: 4px; }
.icon { font-size: 16px; }
.centered-header-text { width: 100%; }
</style>
