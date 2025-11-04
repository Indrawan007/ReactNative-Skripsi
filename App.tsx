// import React from 'react';
// import HomeScreen from './screens/HomeScreen.js'

// export default function App() {
//   return <HomeScreen />;
// }
import 'react-native-gesture-handler';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './screens/HomeScreen';
import CreatePostScreen from './screens/CreatePostScreen';
import EditPostScreen from './screens/EditPostScreen';
import ImageViewer from './screens/ImageViewer';

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Create" component={CreatePostScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Edit" component={EditPostScreen} options={{ headerShown: false }} />
        <Stack.Screen 
          name="ImageViewer" 
          component={ImageViewer} 
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer></SafeAreaProvider>
  );
}
