import { perfEvent } from '../utils/perf';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Image,
  StyleSheet,
  Platform,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { editPost } from '../api/posts';

const API_BASE_URL = Platform.select({
  ios: 'http://192.168.1.6:8000',
  android: 'http://192.168.1.6:8000',
  default: 'http://192.168.1.6:8000',
});

export default function EditPostScreen({ route, navigation }) {
  const { post } = route.params;
  const [name, setName] = useState(post.name);
  const [content, setContent] = useState(post.content);
  const [image, setImage] = useState(null);

  const pickImage = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 1,
        includeBase64: false,
      });

      if (result.didCancel) return;
      if (result.errorCode) throw new Error(result.errorMessage || result.errorCode);

      const file = result.assets?.[0];
      if (file?.uri) {
        const name = file.fileName || `photo_${Date.now()}.jpg`;
        let type = file.type;
        if (!type) {
          const ext = (name.split('.').pop() || '').toLowerCase();
          type = ext === 'png' ? 'image/png' : 'image/jpeg';
        }
        setImage({ uri: file.uri, name, type });
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Image error', e.message || String(e));
    }
  };

  const handleUpdate = async () => {
    try {
      await editPost(post.id, name, content, image);
      navigation.goBack();
    } catch (e) {
      console.error('Gagal update', e);
      Alert.alert('Gagal', e.response?.data?.detail || e.message || String(e));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            onPress={() => { perfEvent('back_click'); navigation.goBack(); }}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
          >
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Edit Post</Text>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name"
            style={styles.input}
            placeholderTextColor="#888"
          />
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Content"
            style={[styles.input, { height: 100 }]}
            multiline
            placeholderTextColor="#888"
          />

          {post.image_url && !image && (
            <Image
              source={{ uri: `${API_BASE_URL}${post.image_url}` }}
              style={styles.preview}
            />
          )}
          {image && <Image source={{ uri: image.uri }} style={styles.preview} />}

          <Button
            title="Ganti Gambar"
            onPress={() => { perfEvent('image_pick_open'); pickImage(); }}
          />
          <View style={{ height: 10 }} />
          <Button
            title="Simpan Perubahan"
            onPress={() => { perfEvent('post_update_click'); handleUpdate(); }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#121212' }, // safe area bg
  scroll: { flex: 1, backgroundColor: '#121212' },   // hindari putih saat overscroll
  container: { padding: 16, paddingBottom: 24 },     // ruang ekstra bawah
  title: { color: '#fff', fontSize: 20, marginBottom: 12 },
  input: { backgroundColor: '#1b1b1b', color: '#fff', padding: 10, marginBottom: 10, borderRadius: 8 },
  preview: { width: '100%', height: 200, marginBottom: 10, borderRadius: 10 },
  backBtn: { paddingVertical: 4, marginBottom: 8 },
  backText: { color: '#fff', fontSize: 24 },
});