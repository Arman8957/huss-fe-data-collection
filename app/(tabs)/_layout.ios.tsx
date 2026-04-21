
import React from 'react';
import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs';
import { colors } from '@/styles/commonStyles';

export default function TabLayout() {
  return (
    <NativeTabs tintColor={colors.primary} iconColor={colors.text}>
      <NativeTabs.Trigger key="today" name="today">
        <Icon sf="calendar.badge.clock" />
        <Label>Today</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="plan" name="plan">
        <Icon sf="calendar.badge.checkmark" />
        <Label>Plan</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="history" name="history">
        <Icon sf="chart.bar.fill" />
        <Label>History</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="essentials" name="essentials">
        <Icon sf="heart.text.square.fill" />
        <Label>Essentials</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="bfr" name="bfr">
        <Icon sf="waveform.path.ecg" />
        <Label>BFR</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="settings" name="settings">
        <Icon sf="gearshape.fill" />
        <Label>Settings</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
