<template>
  <div class="sample-titlebar-search-lane">
    <AutoSuggestBox Width="100%" MaxWidth="580" MinWidth="0" HorizontalAlignment="Stretch"
      VerticalAlignment="Center" :PlaceholderText="PlaceholderText" QueryIcon="Find" />
  </div>
</template>

<script setup lang="ts">
import { AutoSuggestBox } from 'winuionweb'
defineProps<{ PlaceholderText: string }>()
</script>

<style scoped>
/* Match WinUI Stretch + MaxWidth: the search fills the star column, and
   centers within that same column only when the 580-DIP cap is reached. */
.sample-titlebar-search-lane {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
/* Retain the normal search minimum for the expanded fit test, but let the
   compact mode reduce it before overlapping the Auto column's buttons. */
.win-titlebar:not(.is-compact) .sample-titlebar-search-lane,
.win-titlebar[data-titlebar-measure-expanded] .sample-titlebar-search-lane { min-width: 64px; }
.sample-titlebar-search-lane :deep(.win-auto-suggest-box) {
  box-sizing: border-box;
  flex: 0 1 auto;
  max-width: 580px;
  min-width: 0;
}
</style>

