<template>
  <Page>
    <Page.Resources>
      <ResourceDictionary Source="ms-appx:///Microsoft.UI.Xaml/DensityStyles/Compact.xaml" />
    </Page.Resources>
    <Grid>
      <StackPanel Spacing="8">
        <StackPanel.Resources>
          <Thickness x:Key="TextBoxTopHeaderMargin">0,2,0,2</Thickness>
          <Thickness x:Key="PasswordBoxTopHeaderMargin">0,2,0,2</Thickness>
        </StackPanel.Resources>
        <TextBlock x:Name="HeaderBlock" FontSize="18" Text="{x:Bind Labels.CompactSize, Mode=OneWay}" />
        <TextBox x:Name="firstName" Header="{x:Bind Labels.FirstName, Mode=OneWay}" />
        <TextBox x:Name="lastName" Header="{x:Bind Labels.LastName, Mode=OneWay}" />
        <PasswordBox x:Name="password" Header="{x:Bind Labels.Password, Mode=OneWay}" />
        <PasswordBox x:Name="confirmPassword" Header="{x:Bind Labels.ConfirmPassword, Mode=OneWay}" />
        <DatePicker x:Name="chosenDate" Header="{x:Bind Labels.PickDate, Mode=OneWay}" />
      </StackPanel>
    </Grid>
  </Page>
</template>

<script setup lang="ts">
import { computed, provide, shallowReactive } from 'vue';
import { DatePicker } from 'winuionweb';
import { Grid } from 'winuionweb';
import { useI18n } from 'winuionweb/runtime';
import { Page } from 'winuionweb';
import { PasswordBox } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { TextBox } from 'winuionweb';
import { ResourceDictionary, Thickness } from 'winuionweb/runtime';
import { xamlNameScopeKey, xamlScopeKey } from 'winuionweb/runtime';

defineOptions({ inheritAttrs: false });
const { t } = useI18n();
const Names = shallowReactive<Record<string, any>>({});
provide(xamlNameScopeKey, Names);
const Labels = computed(() => ({
  CompactSize: t('sample.compactsizing.compact-size'), FirstName: t('sample.compactsizing.first-name'),
  LastName: t('sample.compactsizing.last-name'), Password: t('sample.compactsizing.password'),
  ConfirmPassword: t('sample.compactsizing.confirm-password'), PickDate: t('sample.compactsizing.pick-date')
}));
provide(xamlScopeKey, { Labels });
const CopyState = (page: {
  FirstName: { Text: string }; LastName: { Text: string }; Password: { Password: string };
  ConfirmPassword: { Password: string }; ChosenDate: { Date: Date }
}) => {
  Names.firstName.Text = page.FirstName.Text;
  Names.lastName.Text = page.LastName.Text;
  Names.password.Password = page.Password.Password;
  Names.confirmPassword.Password = page.ConfirmPassword.Password;
  Names.chosenDate.Date = page.ChosenDate.Date;
};
defineExpose({
  get FirstName() { return Names.firstName; }, get LastName() { return Names.lastName; },
  get Password() { return Names.password; }, get ConfirmPassword() { return Names.confirmPassword; },
  get ChosenDate() { return Names.chosenDate; }, CopyState
});
</script>
