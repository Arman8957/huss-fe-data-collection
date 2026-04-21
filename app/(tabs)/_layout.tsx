
import React from 'react';
import { Stack } from 'expo-router';
import FloatingTabBar, { TabBarItem } from '@/components/FloatingTabBar';
import { colors } from '@/styles/commonStyles';

export default function TabLayout() {
  const tabs: TabBarItem[] = [
    {
      name: 'today',
      route: '/(tabs)/today',
      icon: 'today',
      label: 'Today',
    },
    {
      name: 'plan',
      route: '/(tabs)/plan',
      icon: 'calendar-month',
      label: 'Planner',
    },
    {
      name: 'history',
      route: '/(tabs)/history',
      icon: 'history',
      label: 'History',
    },
    {
      name: 'essentials',
      route: '/(tabs)/essentials',
      icon: 'favorite',
      label: 'Essentials',
    },
    {
      name: 'bfr',
      route: '/(tabs)/bfr',
      icon: 'monitor-heart',
      label: 'BFR',
    },
    {
      name: 'settings',
      route: '/(tabs)/settings',
      icon: 'settings',
      label: 'Settings',
    },
  ];

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'none',
        }}
      >
        <Stack.Screen key="today" name="today" />
        <Stack.Screen key="plan" name="plan" />
        <Stack.Screen key="history" name="history" />
        <Stack.Screen key="essentials" name="essentials" />
        <Stack.Screen key="bfr" name="bfr" />
        <Stack.Screen key="settings" name="settings" />
      </Stack>
      <FloatingTabBar tabs={tabs} />
    </>
  );
}
