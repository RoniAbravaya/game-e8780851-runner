import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MenuScreen from './screens/MenuScreen';
import GameScreen from './screens/GameScreen';
import ShopScreen from './screens/ShopScreen';

type Screen = 'menu' | 'game' | 'shop';

interface GameState {
  coins: number;
  lives: number;
  unlockedLevels: number;
  highScores: { [levelId: number]: number };
}

const DEFAULT_GAME_STATE: GameState = {
  coins: 0,
  lives: 5,
  unlockedLevels: 1,
  highScores: {}
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu');
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [gameState, setGameState] = useState<GameState>(DEFAULT_GAME_STATE);

  // Load game state from storage on app start
  useEffect(() => {
    loadGameState();
  }, []);

  // Save game state whenever it changes
  useEffect(() => {
    saveGameState();
  }, [gameState]);

  const loadGameState = async () => {
    try {
      const savedState = await AsyncStorage.getItem('spaceRunnerGameState');
      if (savedState) {
        setGameState(JSON.parse(savedState));
      }
    } catch (error) {
      console.log('Error loading game state:', error);
    }
  };

  const saveGameState = async () => {
    try {
      await AsyncStorage.setItem('spaceRunnerGameState', JSON.stringify(gameState));
    } catch (error) {
      console.log('Error saving game state:', error);
    }
  };

  const handleStartGame = (levelId: number) => {
    setCurrentLevelId(levelId);
    setCurrentScreen('game');
  };

  const handleOpenShop = () => {
    setCurrentScreen('shop');
  };

  const handleLevelComplete = () => {
    // Award coins and unlock next level
    const coinsEarned = 10 * currentLevelId;
    setGameState(prevState => ({
      ...prevState,
      coins: prevState.coins + coinsEarned,
      unlockedLevels: Math.max(prevState.unlockedLevels, currentLevelId + 1)
    }));
    setCurrentScreen('menu');
  };

  const handleGameOver = () => {
    // Reduce lives
    setGameState(prevState => ({
      ...prevState,
      lives: Math.max(0, prevState.lives - 1)
    }));
    setCurrentScreen('menu');
  };

  const handleExitGame = () => {
    setCurrentScreen('menu');
  };

  const handleCloseShop = () => {
    setCurrentScreen('menu');
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'game':
        return (
          <GameScreen
            levelId={currentLevelId}
            onLevelComplete={handleLevelComplete}
            onGameOver={handleGameOver}
            onExit={handleExitGame}
          />
        );
      case 'shop':
        return <ShopScreen onClose={handleCloseShop} />;
      default:
        return (
          <MenuScreen
            onStartGame={handleStartGame}
            onOpenShop={handleOpenShop}
          />
        );
    }
  };

  return (
    <>
      <StatusBar style="light" />
      {renderCurrentScreen()}
    </>
  );
}