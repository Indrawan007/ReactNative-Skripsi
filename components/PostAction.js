import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome'; // ⬅️ ganti import
import { perfEvent } from '../utils/perf';

export default function PostActions({ initialLiked = false, initialBookmarked = false }) {
  const [liked, setLiked] = useState(initialLiked);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);

  return (
    <View style={styles.row}>
      <TouchableOpacity
        onPress={() => { setLiked(!liked); perfEvent('like_tap', { liked: !liked }); }}
        style={styles.action}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <FontAwesome name={liked ? 'heart' : 'heart-o'} size={18} color={liked ? '#e0245e' : '#888'} />
        <Text style={styles.text}>{liked ? '1' : '0'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.action} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <FontAwesome name="comment-o" size={18} color="#888" />
        <Text style={styles.text}>0</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.action} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <FontAwesome name="retweet" size={18} color="#888" />
        <Text style={styles.text}>0</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => { setBookmarked(!bookmarked); perfEvent('bookmark_tap', { bookmarked: !bookmarked }); }}
        style={styles.action}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <FontAwesome name={bookmarked ? 'bookmark' : 'bookmark-o'} size={18} color={bookmarked ? '#1976D2' : '#888'} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingRight: 20 },
  action: { flexDirection: 'row', alignItems: 'center' /* gap bisa dipakai di RN terbaru */, },
  text: { color: '#888', marginLeft: 6 },
});