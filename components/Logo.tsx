
import React from 'react';
import { TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeColors } from '@/styles/commonStyles';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  style?: any;
}

export function Logo({ size = 'small', style }: LogoProps) {
  const router = useRouter();
  const colors = useThemeColors();
  const logoSource = require('@/assets/images/5df6dee5-6e79-4874-89aa-beac1fdfc2e7.png');
  
  const sizeMap = {
    small: 40,
    medium: 80,
    large: 200,
  };
  
  const logoSize = sizeMap[size];
  
  const handlePress = () => {
    console.log('Logo pressed, navigating to splash screen');
    router.push('/splash');
  };
  
  return (
    <TouchableOpacity 
      onPress={handlePress}
      style={[styles.container, style]}
      activeOpacity={0.7}
    >
      <Image
        source={logoSource}
        style={[
          styles.logo, 
          { width: logoSize, height: logoSize, backgroundColor: 'transparent' }
        ]}
        resizeMode="contain"
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  logo: {
    backgroundColor: 'transparent',
  },
});
