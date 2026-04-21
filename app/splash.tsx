
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeColors } from '@/styles/commonStyles';
import { Logo } from '@/components/Logo';
import { Audio } from 'expo-audio';

export default function SplashScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  useEffect(() => {
    // Start animations
    Animated.parallel([
      // Scale animation
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      // Opacity animation
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
      // Glow animation (pulsing effect)
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();

    // Play lion roar sound
    playSound();

    // Navigate back after 3 seconds
    const timer = setTimeout(() => {
      router.back();
    }, 3000);

    return () => {
      clearTimeout(timer);
      // Clean up sound
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [scaleAnim, opacityAnim, glowAnim, router, sound]);

  const playSound = async () => {
    try {
      console.log('Loading lion roar sound...');
      
      // Set audio mode for playback
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      // Create a simple roar sound using a tone
      // Note: In a real app, you would load an actual lion roar audio file
      // For now, we'll create a placeholder sound effect
      // You can add a real lion roar sound file to assets/sounds/lion-roar.mp3
      
      // Uncomment this when you have the actual sound file:
      // const { sound: audioSound } = await Audio.Sound.createAsync(
      //   require('@/assets/sounds/lion-roar.mp3'),
      //   { shouldPlay: true, volume: 0.8 }
      // );
      // setSound(audioSound);
      
      console.log('Sound would play here (add lion-roar.mp3 to assets/sounds/)');
    } catch (error) {
      console.log('Error playing sound:', error);
    }
  };

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const glowScale = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      {/* Animated glow effect */}
      <Animated.View
        style={[
          styles.glowContainer,
          {
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
          },
        ]}
      >
        <View style={styles.glow} />
      </Animated.View>

      {/* Animated logo */}
      <Animated.View
        style={{
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
        }}
      >
        <Logo size="large" />
      </Animated.View>
    </View>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
    glowContainer: {
      position: 'absolute',
      justifyContent: 'center',
      alignItems: 'center',
    },
    glow: {
      width: 300,
      height: 300,
      borderRadius: 150,
      backgroundColor: colors.primary,
      opacity: 0.2,
      boxShadow: `0px 0px 100px 50px ${colors.primary}`,
    },
  });
}
