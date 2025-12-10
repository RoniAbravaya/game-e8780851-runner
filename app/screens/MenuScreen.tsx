import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions
} from 'react-native';
import { LEVELS } from '../config/levels';

interface MenuScreenProps {
  onStartGame: (level: number) => void;
  onOpenShop: () => void;
}

const { width, height } = Dimensions.get('window');

export default function MenuScreen({ onStartGame, onOpenShop }: MenuScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.background}>
        {/* Stars background effect */}
        {Array.from({ length: 50 }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.star,
              {
                left: Math.random() * width,
                top: Math.random() * height,
                opacity: Math.random() * 0.8 + 0.2,
              }
            ]}
          />
        ))}
        
        <View style={styles.content}>
          {/* Game Title */}
          <View style={styles.titleContainer}>
            <Text style={styles.title}>SPACE</Text>
            <Text style={styles.subtitle}>RUNNER</Text>
          </View>

          {/* Level Selection */}
          <ScrollView style={styles.levelContainer} showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>SELECT LEVEL</Text>
            {LEVELS.map((level) => (
              <TouchableOpacity
                key={level.id}
                style={[
                  styles.levelButton,
                  level.difficulty === 'easy' && styles.easyLevel,
                  level.difficulty === 'medium' && styles.mediumLevel,
                  level.difficulty === 'hard' && styles.hardLevel,
                ]}
                onPress={() => onStartGame(level.id)}
                activeOpacity={0.8}
              >
                <View style={styles.levelInfo}>
                  <Text style={styles.levelName}>{level.name}</Text>
                  <Text style={styles.levelDifficulty}>
                    {level.difficulty.toUpperCase()}
                  </Text>
                  <Text style={styles.levelTarget}>
                    Target: {level.targetScore} points
                  </Text>
                </View>
                <View style={styles.levelIcon}>
                  <Text style={styles.levelNumber}>{level.id}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Shop Button */}
          <TouchableOpacity
            style={styles.shopButton}
            onPress={onOpenShop}
            activeOpacity={0.8}
          >
            <Text style={styles.shopButtonText}>🛒 SHOP</Text>
          </TouchableOpacity>

          {/* Instructions */}
          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>HOW TO PLAY</Text>
            <Text style={styles.instructionsText}>
              • Tap to jump over obstacles{'\n'}
              • Collect coins for points{'\n'}
              • Avoid crashing into obstacles{'\n'}
              • Reach the target score to complete level
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000011',
  },
  background: {
    flex: 1,
    position: 'relative',
  },
  star: {
    position: 'absolute',
    width: 2,
    height: 2,
    backgroundColor: '#ffffff',
    borderRadius: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#00ffff',
    textAlign: 'center',
    textShadowColor: '#0088cc',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    marginTop: -5,
  },
  levelContainer: {
    flex: 1,
    width: '100%',
    maxHeight: 300,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 15,
  },
  levelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 2,
  },
  easyLevel: {
    borderColor: '#00ff00',
  },
  mediumLevel: {
    borderColor: '#ffff00',
  },
  hardLevel: {
    borderColor: '#ff0000',
  },
  levelInfo: {
    flex: 1,
  },
  levelName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  levelDifficulty: {
    fontSize: 12,
    fontWeight: '600',
    color: '#cccccc',
    marginBottom: 2,
  },
  levelTarget: {
    fontSize: 12,
    color: '#aaaaaa',
  },
  levelIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ffff',
  },
  shopButton: {
    backgroundColor: '#ff6600',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 20,
    marginBottom: 20,
  },
  shopButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  instructionsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    padding: 15,
    width: '100%',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00ffff',
    textAlign: 'center',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 14,
    color: '#cccccc',
    lineHeight: 20,
  },
});