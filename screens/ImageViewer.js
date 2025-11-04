import React, { useEffect } from 'react';
import { Image, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { perfEvent } from '../utils/perf';

export default function ImageViewer({ route, navigation }) {
  const { imageUrl } = route.params;
  const insets = useSafeAreaInsets();
  const TOP_OFFSET = 24; // atur sesuai selera (mis. 16–32)

  useEffect(() => {
    perfEvent('image_view_open', { imageUrl });
  }, [imageUrl]);

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000" translucent />

      <TouchableOpacity
        style={[styles.close, { top: insets.top + TOP_OFFSET, right: insets.right + 20 }]}
        onPress={() => navigation.goBack()}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="close" size={28} color="#fff" />
      </TouchableOpacity>

      <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="contain" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  image: { width: '100%', height: '100%' },
  close: { position: 'absolute', zIndex: 10 },
});