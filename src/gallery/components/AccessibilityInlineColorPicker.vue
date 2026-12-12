<script setup lang="ts">
import { ref, watch } from 'vue'
import { ColorPicker, ColumnDefinition, Flyout, Grid, Rectangle, SplitButton, TextBlock, TextBox } from 'winuionweb'
const props = defineProps<{ Header: string; Color: string }>()
const emit = defineEmits<{ 'update:Color': [color: string] }>()
const hex = ref(props.Color)
watch(() => props.Color, next => { if (next.toLowerCase() !== hex.value.toLowerCase()) hex.value = next })
function HexChanged(value: string) {
  hex.value = value
  const digits = value.replace(/^#/, '')
  if (/^[\da-f]{6}$/i.test(digits)) emit('update:Color', '#' + digits.toUpperCase())
}
function PickerChanged(color: string) {
  const normalized = color.length === 9 ? '#' + color.slice(-6) : color
  HexChanged(normalized.toUpperCase())
}
</script>
<template>
  <Grid class="inline-color-picker" RowDefinitions="Auto,Auto" ColumnSpacing="2" Margin="12,12,0,12">
    <Grid.ColumnDefinitions>
      <ColumnDefinition Width="Auto" />
      <ColumnDefinition Width="*" MinWidth="124" />
    </Grid.ColumnDefinitions>
    <TextBlock Grid.ColumnSpan="2" Margin="0,0,0,12" VerticalAlignment="Bottom" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="Header" />
    <SplitButton Grid.Row="1" Padding="0" VerticalAlignment="Stretch" v-bind="{ 'AutomationProperties.Name': Header }">
      <Rectangle :Fill="Color" VerticalAlignment="Stretch" MinHeight="30" Width="40" />
      <SplitButton.Flyout>
        <Flyout>
          <ColorPicker :Color="Color" @update:Color="PickerChanged"
            :IsMoreButtonVisible="false" :IsHexInputVisible="false" :IsColorChannelTextInputVisible="false" />
        </Flyout>
      </SplitButton.Flyout>
    </SplitButton>
    <TextBox Grid.Row="1" Grid.Column="1" MinWidth="120" HorizontalAlignment="Stretch" Margin="4,0,0,0"
      v-bind="{ 'AutomationProperties.Name': Header }" :Text="hex" @update:Text="HexChanged" />
  </Grid>
</template>