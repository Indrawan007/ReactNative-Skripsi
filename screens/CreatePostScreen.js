import React, { useState } from 'react';
import {
  View, TextInput, Button, Image, StyleSheet, Text,
  TouchableOpacity, Alert, Platform, KeyboardAvoidingView, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { createPost } from '../api/posts';

export default function CreatePostScreen({ navigation }) {
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [isSubmitting, setSubmitting] = useState(false);

  const pickImage = async () => {
    try {
      const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1, quality: 1 });
      if (result.didCancel) return;
      if (result.errorCode) throw new Error(result.errorMessage || result.errorCode);
      const asset = result.assets?.[0];
      if (asset?.uri) {
        const name = asset.fileName || asset.uri.split('/').pop() || `photo_${Date.now()}.jpg`;
        let type = asset.type || (name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');
        setImage({ uri: asset.uri, name, type });
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', e.message || String(e));
    }
  };

  const handleSubmit = async () => {
    const n = name.trim();
    const c = content.trim();
    if (!n || !c) return Alert.alert('Validasi', 'Name dan Content tidak boleh kosong.');
    if (!image) return Alert.alert('Validasi', 'Silakan pilih gambar terlebih dahulu.');

    try {
      setSubmitting(true);
      await createPost(n, c, image); // pastikan ini POST ke "/post/" dengan multipart
      navigation.navigate('Home', { refresh: true });
    } catch (e) {
      console.error('Upload gagal', e);
      Alert.alert('Upload gagal', e?.response?.data?.detail || e.message || String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text style={styles.backText}>←</Text>
            </TouchableOpacity>
            <Text style={styles.header}>{'Tambah ke Status Anda'}</Text>
            <View style={{ width: 24 }} />
          </View>

          <TouchableOpacity onPress={pickImage} style={styles.imageBox}>
            {image ? <Image source={{ uri: image.uri }} style={styles.preview} /> : <Text style={{ color: '#666' }}>Tap untuk pilih gambar</Text>}
          </TouchableOpacity>

          <TextInput placeholder="Name" value={name} onChangeText={setName} style={styles.input} placeholderTextColor="#888" />
          <TextInput placeholder="Content" value={content} onChangeText={setContent} multiline style={[styles.input, { height: 100 }]} placeholderTextColor="#888" />

          <Button title={isSubmitting ? 'Mengirim...' : 'Submit Post'} color="#1976D2" disabled={isSubmitting} onPress={handleSubmit} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#121212' },
  container: { flexGrow: 1, padding: 16, backgroundColor: '#121212' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  backBtn: { paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8 },
  backText: { color: '#fff', fontSize: 22, lineHeight: 22 },
  header: { color: '#fff', fontSize: 16, fontWeight: '700' },
  imageBox: { width: '100%', height: 200, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#444', marginBottom: 12, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  preview: { width: '100%', height: '100%' },
  input: { backgroundColor: '#1b1b1b', color: '#fff', padding: 10, marginBottom: 10, borderRadius: 8 },
});