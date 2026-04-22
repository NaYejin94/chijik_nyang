import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import IntroScreen from '../screens/IntroScreen';
import StageSelectScreen from '../screens/StageSelectScreen';
import CharacterSelectScreen from '../screens/CharacterSelectScreen';
import GameScreen from '../screens/GameScreen';
import EndingScreen from '../screens/EndingScreen';

export type RootStackParamList = {
  Home: undefined;
  Intro: undefined;
  StageSelect: undefined;
  CharacterSelect: undefined;
  Game: { stageId: number };
  Ending: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, gestureEnabled: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Intro" component={IntroScreen} />
        <Stack.Screen name="StageSelect" component={StageSelectScreen} />
        <Stack.Screen name="CharacterSelect" component={CharacterSelectScreen} />
        <Stack.Screen name="Game" component={GameScreen} />
        <Stack.Screen name="Ending" component={EndingScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
