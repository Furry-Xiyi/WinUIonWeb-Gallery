<template>
<Page>

    <ScrollViewer>
        <Grid>
            <Grid.Resources>
                <x:Double x:Key="TileHeight">150</x:Double>
            </Grid.Resources>
            <Grid.ColumnDefinitions>
                <ColumnDefinition Width="2*" />
                <ColumnDefinition Width="*" />
                <ColumnDefinition Width="*" />
            </Grid.ColumnDefinitions>
            <Grid.RowDefinitions>
                <RowDefinition Height="Auto" />
                <RowDefinition Height="Auto" />
                <RowDefinition Height="Auto" />
                <RowDefinition Height="*" />
            </Grid.RowDefinitions>

            <Grid
                Grid.Row="1"
                Grid.RowSpan="2"
                Grid.Column="0"
                MinHeight="{StaticResource TileHeight}"
                Margin="5"
                Background="LightGray" />
            <Grid
                Grid.Row="1"
                Grid.Column="1"
                MinHeight="{StaticResource TileHeight}"
                Margin="5"
                Background="DarkGray" />
            <Grid
                Grid.Row="2"
                Grid.Column="1"
                MinHeight="{StaticResource TileHeight}"
                Margin="5"
                Background="Gray" />
            <Grid
                Grid.Row="1"
                Grid.Column="2"
                MinHeight="{StaticResource TileHeight}"
                Margin="5"
                Background="LightGray" />
            <Grid
                Grid.Row="2"
                Grid.Column="2"
                MinHeight="{StaticResource TileHeight}"
                Margin="5"
                Background="DarkGray" />

            <Grid
                Grid.Row="3"
                Grid.ColumnSpan="3"
                Margin="5">
                <TextBlock Text="{x:Bind bodyText, Mode=OneWay}" TextWrapping="WrapWholeWords" />
            </Grid>
        </Grid>
    </ScrollViewer>
</Page>
</template>

<script setup lang="ts">
import { computed, provide } from 'vue'
import { ColumnDefinition } from 'winuionweb'
import { Grid } from 'winuionweb'
import { Page } from 'winuionweb'
import { RowDefinition } from 'winuionweb'
import { ScrollViewer } from 'winuionweb'
import { StackPanel } from 'winuionweb'
import { TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import { xamlScopeKey } from 'winuionweb/runtime'
const { t } = useI18n()
const titleText = computed(() => t('sample.tabview.sample-title'))
const bodyText = computed(() => t('sample.tabview.sample-body-long'))
provide(xamlScopeKey, { titleText, bodyText })
</script>
