<template>
  <ScrollViewer class="gallery-home-scroll" VerticalScrollBarVisibility="Auto" HorizontalScrollMode="Disabled">
    <Grid class="gallery-home-page">
      <Grid.RowDefinitions>
        <RowDefinition Height="Auto" />
        <RowDefinition Height="Auto" />
        <RowDefinition Height="*" />
      </Grid.RowDefinitions>
      <StackPanel class="home-page-header" Spacing="20">
        <StackPanel class="home-header-copy" Spacing="6">
          <Image class="home-header-project-icon" :Source="projectIcon" Width="48" Height="48"
                 HorizontalAlignment="Left" IsHitTestVisible="False" AutomationProperties.AccessibilityView="Raw" />
          <TextBlock :Text="TitleText" Style="{StaticResource TitleTextBlockStyle}" TextWrapping="Wrap"
                     AutomationProperties.HeadingLevel="Level1" />
          <TextBlock :Text="t('catalog.home.intro')" TextWrapping="Wrap"
                     Foreground="{ThemeResource TextFillColorSecondaryBrush}" />
        </StackPanel>
        <StackPanel class="home-header-tiles">
          <HomeHeaderTile v-for="tile in HeaderTiles" :key="tile.UniqueId"
                          :Title="tile.Title" :Description="tile.Description" :Link="tile.Link">
            <Image v-if="tile.UniqueId === 'author'" class="home-header-author-avatar"
                   :Source="authorAvatar" Width="24" Height="24" Stretch="UniformToFill" alt=""
                   IsHitTestVisible="False" AutomationProperties.AccessibilityView="Raw" />
            <Viewbox v-else-if="tile.UniqueId === 'github'" Width="24" Height="24" HorizontalAlignment="Left">
              <PathIcon :Data="GITHUB_ICON_PATH" Foreground="{ThemeResource TextFillColorPrimaryBrush}" />
            </Viewbox>
            <FontIcon v-else :Glyph="tile.Icon" FontSize="24" Foreground="{ThemeResource TextFillColorPrimaryBrush}" />
          </HomeHeaderTile>
        </StackPanel>
      </StackPanel>
      <SelectorBar class="home-filter-bar" Grid.Row="1" Margin="36,24,0,16" HorizontalAlignment="Center"
                   Style="{StaticResource TokenViewSelectorBarStyle}" SelectionChanged="OnFilterChanged">
        <SelectorBarItem Icon="Clock" IsSelected="True" Tag="Recent" Text="{x:Bind RecentText}"
                         Style="{StaticResource TokenViewSelectorBarItemStyle}" />
        <SelectorBarItem Icon="Favorite" Tag="Favorites" Text="{x:Bind FavoritesText}"
                         Style="{StaticResource TokenViewSelectorBarItemStyle}" />
      </SelectorBar>
      <SwitchPresenter Grid.Row="2" class="home-switch-presenter" Margin="36,0,36,36"
                       Value="{x:Bind SelectedFilter, Mode=OneWay}">
        <Case Value="Recent">
          <StackPanel Spacing="12">
            <TextBlock Text="{x:Bind RecentlyVisitedText}" FontSize="16" FontWeight="SemiBold"
                       Visibility="{x:Bind RecentVisibility, Mode=OneWay}" AutomationProperties.HeadingLevel="Level2" />
            <HorizontalScrollContainer Margin="-36,0,-36,12" Visibility="{x:Bind RecentVisibility, Mode=OneWay}">
              <HorizontalScrollContainer.Source>
                <GalleryItemsGrid ItemsSource="{x:Bind RecentlyVisitedSamplesList, Mode=OneWay}" SingleRow="True"
                                  Padding="0,0,0,10"
                                  AccessibleName="{x:Bind RecentlyVisitedText}" ItemClick="OnItemGridViewItemClick" />
              </HorizontalScrollContainer.Source>
            </HorizontalScrollContainer>
            <TextBlock Margin="0,12,0,0" Text="{x:Bind RecentlyUpdatedText}" FontSize="16" FontWeight="SemiBold"
                       AutomationProperties.HeadingLevel="Level2" />
            <GalleryItemsGrid ItemsSource="{x:Bind RecentlyAddedOrUpdatedSamplesList, Mode=OneWay}"
                              AccessibleName="{x:Bind RecentlyUpdatedText}" ItemClick="OnItemGridViewItemClick" />
          </StackPanel>
        </Case>
        <Case Value="Favorites">
          <StackPanel>
            <GalleryItemsGrid ItemsSource="{x:Bind FavoriteSamplesList, Mode=OneWay}"
                              Visibility="{x:Bind FavoritesVisibility, Mode=OneWay}"
                              AccessibleName="{x:Bind FavoritesText}" ItemClick="OnItemGridViewItemClick" />
            <StackPanel Margin="24,36" Visibility="{x:Bind EmptyFavoritesVisibility, Mode=OneWay}">
              <Image Height="36" Source="{x:Bind FavoritesImage}" Stretch="Uniform" />
              <TextBlock Margin="0,8,0,8" HorizontalAlignment="Center" FontWeight="SemiBold" Text="{x:Bind NoFavoritesText}" />
              <TextBlock HorizontalAlignment="Center" Foreground="{ThemeResource TextFillColorSecondaryBrush}"
                         Text="{x:Bind FavoritesDescription}" TextWrapping="Wrap" TextAlignment="Center" />
            </StackPanel>
          </StackPanel>
        </Case>
      </SwitchPresenter>
    </Grid>
  </ScrollViewer>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, provide, ref } from 'vue';
import { SelectorBar } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { Viewbox } from 'winuionweb';
import { SelectorBarItem } from 'winuionweb';
import { ScrollViewer } from 'winuionweb';
import HorizontalScrollContainer from '../../components/HorizontalScrollContainer.vue';
import { SwitchPresenter } from 'winuionweb';
import { Case } from 'winuionweb';
import { FontIcon, Image, PathIcon } from 'winuionweb';
import projectIcon from '../../assets/AppIcon-192.png';
import authorAvatar from '../../assets/Furry-Xiyi-Avatar.jpg';
import HomeHeaderTile from '../components/HomeHeaderTile.vue';
import GalleryItemsGrid from '../components/GalleryItemsGrid.vue';
import { useI18n } from 'winuionweb/runtime';
import { xamlScopeKey } from 'winuionweb/runtime';
import { getGalleryItems, getHomeHeaderTiles, HOME_FAVORITES_IMAGE, GITHUB_ICON_PATH, type GalleryItem } from '../data/galleryCatalog';
import { getRecentlyVisited, pruneRecentlyVisited, recentlyVisitedChangedEvent } from '../data/recentlyVisited';
import { getStoredFavorites, pruneStoredFavorites } from '../../utils/pageState';

const { t } = useI18n();
const navigate = inject<(tag: string) => unknown>('navigate', () => {});
const favorites = ref<string[]>(getStoredFavorites());
const recent = ref(getRecentlyVisited());
const SelectedFilter = ref('Recent');
const Items = getGalleryItems(t);
const itemMap = new Map(Items.map(item => [item.UniqueId, item]));
const validItems = (ids: string[]) => [...new Set(ids)].map(id => itemMap.get(id)).filter((item): item is GalleryItem => Boolean(item));
const RecentlyVisitedSamplesList = computed(() => validItems(recent.value));
const RecentlyAddedOrUpdatedSamplesList = Items.filter(item => item.IsNew || item.IsUpdated);
const FavoriteSamplesList = computed(() => validItems(favorites.value));
const RecentVisibility = computed(() => RecentlyVisitedSamplesList.value.length ? 'Visible' : 'Collapsed');
const FavoritesVisibility = computed(() => FavoriteSamplesList.value.length ? 'Visible' : 'Collapsed');
const EmptyFavoritesVisibility = computed(() => FavoriteSamplesList.value.length ? 'Collapsed' : 'Visible');
const FavoritesImage = HOME_FAVORITES_IMAGE;
const HeaderTiles = getHomeHeaderTiles(t);
const TitleText = t('catalog.home.title');
const RecentText = t('catalog.home.recent'), FavoritesText = t('catalog.home.favorites');
const RecentlyVisitedText = t('catalog.home.recently-visited'), RecentlyUpdatedText = t('catalog.home.recently-updated');
const NoFavoritesText = t('catalog.home.no-favorites'), FavoritesDescription = t('catalog.home.favorites-description');
const OnFilterChanged = (sender: { SelectedItem?: { Tag?: string } }, args?: { SelectedItem?: { Tag?: string }; AddedItems?: Array<{ Tag?: string }> }) => {
  const selected = sender?.SelectedItem ?? args?.SelectedItem ?? args?.AddedItems?.[0];
  if (selected?.Tag) SelectedFilter.value = selected.Tag;
};
const OnItemGridViewItemClick = (_sender: unknown, args: { ClickedItem: GalleryItem }) => {
  if (args.ClickedItem?.UniqueId) navigate(args.ClickedItem.UniqueId);
};
const syncLists = () => { favorites.value = getStoredFavorites(); recent.value = getRecentlyVisited(); };
onMounted(() => {
  const validIds = new Set(Items.map(item => item.UniqueId));
  favorites.value = pruneStoredFavorites(validIds);
  recent.value = pruneRecentlyVisited(validIds);
  window.addEventListener('storage', syncLists);
  window.addEventListener('winui-favorites-changed', syncLists);
  window.addEventListener(recentlyVisitedChangedEvent, syncLists);
});
onBeforeUnmount(() => {
  window.removeEventListener('storage', syncLists);
  window.removeEventListener('winui-favorites-changed', syncLists);
  window.removeEventListener(recentlyVisitedChangedEvent, syncLists);
});
provide(xamlScopeKey, { FavoritesImage,
  RecentText, FavoritesText, RecentlyVisitedText, RecentlyUpdatedText, NoFavoritesText, FavoritesDescription,
  SelectedFilter, RecentlyVisitedSamplesList, RecentlyAddedOrUpdatedSamplesList, FavoriteSamplesList,
  RecentVisibility, FavoritesVisibility, EmptyFavoritesVisibility, OnFilterChanged, OnItemGridViewItemClick });
</script>

<style scoped>
.gallery-home-scroll { width: 100%; height: 100%; min-width: 0; min-height: 0; }
.gallery-home-page { width: 100%; min-width: 0; overflow-x: clip; }
.home-page-header { min-width: 0; padding: 32px clamp(16px, 4%, 36px) 0; }
.home-header-copy { min-width: 0; }
.home-header-project-icon { margin-bottom: 6px; }
.home-header-author-avatar { border-radius: 50%; overflow: hidden; }
.home-header-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 12px; min-width: 0; }
.home-switch-presenter { position: relative; min-width: 0; margin: 0 36px 36px; }
.home-filter-bar { max-width: calc(100% - 36px); }
</style>
