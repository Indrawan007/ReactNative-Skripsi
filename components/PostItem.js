import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Image, Pressable, Platform } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Entypo from 'react-native-vector-icons/Entypo';
import { deletePost } from '../api/posts';
import PostAction from './PostAction';
import { perfEvent } from '../utils/perf';
import { useNavigation } from '@react-navigation/native';

const API_BASE_URL = Platform.select({
  ios: 'http://localhost:8000',
  android: 'http://192.168.1.6:8000',
  default: 'http://localhost:8000',
});

export default function PostItem({ post, onDeleted }) {
  const [menuVisible, setMenuVisible] = useState(false);
  const navigation = useNavigation();

  const toggleMenu = () => setMenuVisible(v => !v);

  const handleEdit = () => {
    setMenuVisible(false);
    navigation.navigate('Edit', { post });
  };

  const handleDelete = async () => {
    setMenuVisible(false);
    try {
      await deletePost(post.id);
      if (typeof onDeleted === 'function') onDeleted();
    } catch (error) {
      console.error('Gagal hapus post:', error.response?.data || error.message || String(error));
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Image
          source={{ uri: `https://picsum.photos/seed/${post.id}/100` }}
          style={styles.avatar}
        />

        <View style={styles.headerText}>
          <Text style={styles.name}>
            {post.name}{' '}
            <Text style={styles.username}>• {formatDate(post.created_at)}</Text>
          </Text>
          <Text style={styles.content}>{post.content}</Text>
        </View>

        <TouchableOpacity
          onPress={() => { perfEvent('post_menu_open', { postId: post.id }); toggleMenu(); }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Entypo name="dots-three-vertical" size={18} color="#aaa" />
        </TouchableOpacity>
      </View>

      {post.image_url ? (
        <Pressable
          onPress={() => {
            perfEvent('image_tap', { postId: post.id });
            navigation.navigate('ImageViewer', { imageUrl: `${API_BASE_URL}${post.image_url}` });
          }}
        >
          <Image
            source={{ uri: `${API_BASE_URL}${post.image_url}?t=${Date.now()}` }}
            style={styles.image}
          />
        </Pressable>
      ) : null}

      {menuVisible && (
        <View style={styles.dropdown}>
          <Pressable onPress={handleEdit} style={styles.dropdownItem}>
            <Text style={styles.dropdownText}>Edit</Text>
          </Pressable>
          <Pressable onPress={handleDelete} style={styles.dropdownItem}>
            <Text style={styles.dropdownText}>Hapus</Text>
          </Pressable>
        </View>
      )}

      <PostAction />
    </View>
  );
}

function formatDate(dateStr) {
  try {
    const d = new Date(dateStr);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'Baru saja';
    if (diff < 3600) return Math.floor(diff / 60) + 'm';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h';
    if (diff < 604800) return Math.floor(diff / 86400) + 'd';
    const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch (e) { return ''; }
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#121212',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomColor: '#222',
    borderBottomWidth: 1,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  headerText: { flex: 1 },
  name: { color: '#fff', fontWeight: '600', fontSize: 15 },
  username: { color: '#aaa', fontWeight: '400' },
  content: { color: '#ddd', marginTop: 4, fontSize: 15 },
  image: { width: '100%', height: 200, borderRadius: 12, marginTop: 10 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, paddingRight: 20 },
  action: { flexDirection: 'row', alignItems: 'center' },
  actionText: { color: '#888', fontSize: 13, marginLeft: 4 },
  dropdown: { position: 'absolute', right: 16, top: 50, backgroundColor: '#222', borderRadius: 6, borderWidth: 0.5, borderColor: '#444', zIndex: 999, paddingVertical: 6, width: 120 },
  dropdownItem: { paddingVertical: 8, paddingHorizontal: 12 },
  dropdownText: { color: '#fff', fontSize: 14 },
});