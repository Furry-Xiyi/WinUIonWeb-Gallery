<template>
  <Grid class="multiple-windows-sample-window">
    <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="*" /></Grid.RowDefinitions>
    <GallerySampleTitleBar Grid.Row="0" :title="Labels.title" />
    <Page Grid.Row="1" RequestedTheme="{x:Bind WindowTheme, Mode=OneWay}">
      <TextBlock HorizontalAlignment="Center" VerticalAlignment="Center" Text="{x:Bind Labels.childContent, Mode=OneWay}" />
    </Page>
  </Grid>
</template>

<script setup lang="ts">
import GallerySampleTitleBar from '../../components/GallerySampleTitleBar.vue'
import { computed, onBeforeUnmount, onMounted, provide, shallowReactive, shallowRef } from 'vue'
import { Page } from 'winuionweb'
import { Grid } from 'winuionweb'
import { RowDefinition } from 'winuionweb'
import { TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import { type SystemBackdropWindowHandle } from 'winuionweb/runtime'
import { xamlNameScopeKey, xamlScopeKey } from 'winuionweb/runtime'

const props = defineProps<{ handle: SystemBackdropWindowHandle }>()
const { t } = useI18n()
const state = shallowRef(props.handle.State)
const unsubscribe = props.handle.Subscribe(value => { state.value = value })
const WindowTheme = computed(() => state.value.Theme)
const Labels = computed(() => ({ title: t('sample.multiplewindows.child-window-title'), childContent: t('sample.multiplewindows.child-content') }))
onMounted(() => { document.title = t('sample.multiplewindows.child-window-title') })
onBeforeUnmount(unsubscribe)
provide(xamlNameScopeKey, shallowReactive({}))
provide(xamlScopeKey, { Labels, WindowTheme })
</script>

<style>
.multiple-windows-sample-window { display: grid; width: 100%; height: 100%; min-width: 0; min-height: 0; overflow: hidden; color: var(--text-primary); }
</style>
