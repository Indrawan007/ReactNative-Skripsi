import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { getPosts } from '../api/posts';
import PostItem from '../components/PostItem';
import Feather from 'react-native-vector-icons/Feather';

export default function HomeScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadPosts);
    return unsubscribe;
  }, [navigation]);

  const loadPosts = async () => {
    setRefreshing(true);
    try {
      const data = await getPosts();
      const limitedData = data.slice().reverse().slice(0, 10);
      setPosts(limitedData);
    } catch (error) {
      console.error('Gagal mengambil post:', error?.message ?? error);
    } finally {
      setRefreshing(false);
    }
  };

  const handlePostDeleted = async () => {
    await loadPosts();
  };

  // Jika mau benar-benar “mentok”, set ke 0.
  // Kompromi: sisain dikit buat home indicator.
  const contentBottomPad = insets.bottom + 0;

  // Matikan bounce/overscroll per platform
  const scrollProps =
    Platform.OS === 'ios'
      ? { bounces: false, alwaysBounceVertical: false, contentInsetAdjustmentBehavior: 'never'}
      : Platform.OS === 'android'
      ? { overScrollMode: 'never'}
      : {};

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={{ flex: 1 }}>
        {Platform.OS === 'web' ? (
          <ScrollView
            style={styles.list}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: contentBottomPad }]}
            {...scrollProps}
          >
            {posts.map((item) => (
              <PostItem key={item.id} post={item} onDeleted={handlePostDeleted} />
            ))}
          </ScrollView>
        ) : (
          <FlatList
            style={styles.list}
            data={posts}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <PostItem post={item} onDeleted={handlePostDeleted} />}
            refreshing={refreshing}
            onRefresh={loadPosts}
            contentContainerStyle={{ paddingBottom: contentBottomPad }}
            {...scrollProps}
          />
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.fab,
          Platform.OS === 'web'
            ? { bottom: 30 }
            : { bottom: insets.bottom + 16 },
        ]}
        onPress={() => navigation.navigate('Create')}
      >
        <Feather name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f4',
  },
  list: {
    // Samain background biar ga keliatan putih saat overscroll
    backgroundColor: '#f4f4f4',
    ...Platform.select({
      web: {
        // Kurangi efek “tarik halaman” di web
        overscrollBehavior: 'contain',
      },
    }),
  },
  scrollContent: {
    flexGrow: 1,
  },
  fab: {
    position: Platform.OS === 'web' ? 'fixed' : 'absolute',
    right: 20,
    backgroundColor: '#1DA1F2',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    elevation: 10,
    ...Platform.select({
      web: { boxShadow: '0px 2px 6px rgba(0,0,0,0.3)' },
    }),
  },
});