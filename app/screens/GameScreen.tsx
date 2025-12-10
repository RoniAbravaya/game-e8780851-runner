import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Alert,
  AppState,
  AppStateStatus,
} from 'react-native';
import { getLevelById } from '../config/levels';

interface GameScreenProps {
  levelId: number;
  onLevelComplete: () => void;
  onGameOver: () => void;
  onExit: () => void;
}

interface GameObject {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'obstacle' | 'coin';
}

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  isJumping: boolean;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const GROUND_HEIGHT = 100;
const PLAYER_SIZE = 40;
const GRAVITY = 0.8;
const JUMP_FORCE = -15;
const GAME_SPEED_BASE = 3;

export default function GameScreen({ levelId, onLevelComplete, onGameOver, onExit }: GameScreenProps) {
  const level = getLevelById(levelId);
  const gameLoopRef = useRef<NodeJS.Timeout>();
  const appState = useRef(AppState.currentState);
  
  // Game state
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [gameSpeed, setGameSpeed] = useState(GAME_SPEED_BASE);
  
  // Player state
  const [player, setPlayer] = useState<Player>({
    x: 80,
    y: screenHeight - GROUND_HEIGHT - PLAYER_SIZE,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    velocityY: 0,
    isJumping: false,
  });
  
  // Game objects
  const [gameObjects, setGameObjects] = useState<GameObject[]>([]);
  const [nextObjectId, setNextObjectId] = useState(0);

  // Calculate game settings based on level difficulty
  const getGameSettings = () => {
    const baseSpeed = GAME_SPEED_BASE;
    const difficultyMultiplier = level.difficulty === 'easy' ? 1 : level.difficulty === 'medium' ? 1.5 : 2;
    const obstacleSpawnRate = level.obstacles * 0.002; // Convert obstacles count to spawn probability
    
    return {
      speed: baseSpeed * difficultyMultiplier,
      obstacleSpawnRate,
      coinSpawnRate: 0.003,
      speedIncrease: 0.001 * difficultyMultiplier,
    };
  };

  // Handle app state changes (pause when app goes to background)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // App has come to the foreground - keep current pause state
      } else if (nextAppState.match(/inactive|background/)) {
        // App has gone to the background - pause the game
        setIsPaused(true);
      }
      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, []);

  // Main game loop
  useEffect(() => {
    if (!isPaused) {
      gameLoopRef.current = setInterval(() => {
        updateGame();
      }, 16); // ~60 FPS
    }

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [isPaused, player, gameObjects, gameSpeed]);

  // Update game speed over time
  useEffect(() => {
    const settings = getGameSettings();
    setGameSpeed(GAME_SPEED_BASE + (distance * settings.speedIncrease));
  }, [distance]);

  const updateGame = useCallback(() => {
    const settings = getGameSettings();
    
    // Update player physics
    setPlayer(prevPlayer => {
      const newPlayer = { ...prevPlayer };
      
      // Apply gravity
      if (newPlayer.isJumping || newPlayer.y < screenHeight - GROUND_HEIGHT - PLAYER_SIZE) {
        newPlayer.velocityY += GRAVITY;
        newPlayer.y += newPlayer.velocityY;
        
        // Check if landed
        if (newPlayer.y >= screenHeight - GROUND_HEIGHT - PLAYER_SIZE) {
          newPlayer.y = screenHeight - GROUND_HEIGHT - PLAYER_SIZE;
          newPlayer.velocityY = 0;
          newPlayer.isJumping = false;
        }
      }
      
      return newPlayer;
    });

    // Update game objects
    setGameObjects(prevObjects => {
      const updatedObjects = prevObjects
        .map(obj => ({ ...obj, x: obj.x - gameSpeed }))
        .filter(obj => obj.x + obj.width > -50); // Remove objects that are off-screen

      // Spawn new objects
      const newObjects: GameObject[] = [];
      
      // Spawn obstacles
      if (Math.random() < settings.obstacleSpawnRate) {
        newObjects.push({
          id: `obstacle_${nextObjectId}`,
          x: screenWidth,
          y: screenHeight - GROUND_HEIGHT - 60,
          width: 30,
          height: 60,
          type: 'obstacle',
        });
        setNextObjectId(prev => prev + 1);
      }
      
      // Spawn coins
      if (Math.random() < settings.coinSpawnRate) {
        newObjects.push({
          id: `coin_${nextObjectId}`,
          x: screenWidth,
          y: screenHeight - GROUND_HEIGHT - 100 - Math.random() * 100,
          width: 20,
          height: 20,
          type: 'coin',
        });
        setNextObjectId(prev => prev + 1);
      }

      return [...updatedObjects, ...newObjects];
    });

    // Update distance and check win condition
    setDistance(prev => {
      const newDistance = prev + gameSpeed;
      if (score >= level.targetScore) {
        onLevelComplete();
      }
      return newDistance;
    });

    // Check collisions
    checkCollisions();
  }, [gameSpeed, level.targetScore, nextObjectId, onLevelComplete, score]);

  const checkCollisions = () => {
    gameObjects.forEach(obj => {
      if (isColliding(player, obj)) {
        if (obj.type === 'obstacle') {
          // Game over
          onGameOver();
        } else if (obj.type === 'coin') {
          // Collect coin
          setScore(prev => prev + 10);
          setGameObjects(prev => prev.filter(o => o.id !== obj.id));
        }
      }
    });
  };

  const isColliding = (rect1: any, rect2: any): boolean => {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  };

  const handleJump = () => {
    if (!isPaused && !player.isJumping) {
      setPlayer(prev => ({
        ...prev,
        velocityY: JUMP_FORCE,
        isJumping: true,
      }));
    }
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleExit = () => {
    Alert.alert(
      'Exit Game',
      'Are you sure you want to exit? Your progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Exit', style: 'destructive', onPress: onExit },
      ]
    );
  };

  const renderGameObject = (obj: GameObject) => {
    const objectStyle = [
      styles.gameObject,
      {
        left: obj.x,
        top: obj.y,
        width: obj.width,
        height: obj.height,
      },
      obj.type === 'obstacle' ? styles.obstacle : styles.coin,
    ];

    return (
      <View key={obj.id} style={objectStyle}>
        {obj.type === 'coin' && <Text style={styles.coinText}>💰</Text>}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.gameArea} onPress={handleJump} activeOpacity={1}>
        {/* Background stars */}
        {Array.from({ length: 30 }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.star,
              {
                left: (index * 50 - (distance % 1500)) % screenWidth,
                top: Math.sin(index) * 100 + 100,
              }
            ]}
          />
        ))}

        {/* Ground */}
        <View style={styles.ground} />

        {/* Player */}
        <View
          style={[
            styles.player,
            {
              left: player.x,
              top: player.y,
            }
          ]}
        >
          <Text style={styles.playerText}>🚀</Text>
        </View>

        {/* Game Objects */}
        {gameObjects.map(renderGameObject)}

        {/* UI Overlay */}
        <View style={styles.uiOverlay}>
          <View style={styles.topUI}>
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreText}>Score: {score}</Text>
              <Text style={styles.targetText}>Target: {level.targetScore}</Text>
              <Text style={styles.levelText}>{level.name}</Text>
            </View>
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.pauseButton} onPress={handlePause}>
                <Text style={styles.buttonText}>{isPaused ? '▶️' : '⏸️'}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
                <Text style={styles.buttonText}>❌</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Progress bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { width: `${Math.min(100, (score / level.targetScore) * 100)}%` }
                ]}
              />
            </View>
          </View>
        </View>

        {/* Pause overlay */}
        {isPaused && (
          <View style={styles.pauseOverlay}>
            <Text style={styles.pauseText}>GAME PAUSED</Text>
            <TouchableOpacity style={styles.resumeButton} onPress={handlePause}>
              <Text style={styles.resumeButtonText}>RESUME</Text>
            </TouchableOpacity>
            <Text style={styles.instructionText}>Tap anywhere to jump</Text>
          </View>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000011',
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  star: {
    position: 'absolute',
    width: 2,
    height: 2,
    backgroundColor: '#ffffff',
    borderRadius: 1,
    opacity: 0.6,
  },
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: GROUND_HEIGHT,
    backgroundColor: '#333333',
    borderTopWidth: 2,
    borderTopColor: '#666666',
  },
  player: {
    position: 'absolute',
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 255, 255, 0.3)',
    borderRadius: PLAYER_SIZE / 2,
    borderWidth: 2,
    borderColor: '#00ffff',
  },
  playerText: {
    fontSize: 20,
  },
  gameObject: {
    position: 'absolute',
  },
  obstacle: {
    backgroundColor: '#ff0000',
    borderRadius: 5,
  },
  coin: {
    backgroundColor: 'rgba(255, 215, 0, 0.3)',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ffd700',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinText: {
    fontSize: 12,
  },
  uiOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  topUI: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  scoreContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 10,
  },
  scoreText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  targetText: {
    color: '#00ffff',
    fontSize: 14,
  },
  levelText: {
    color: '#cccccc',
    fontSize: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
  },
  pauseButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  exitButton: {
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    fontSize: 16,
  },
  progressContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00ff00',
    borderRadius: 4,
  },
  pauseOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 30,
  },
  resumeButton: {
    backgroundColor: '#00ff00',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 20,
  },
  resumeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
  instructionText: {
    fontSize: 16,
    color: '#cccccc',
    textAlign: 'center',
  },
});