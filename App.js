import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Dimensions, TouchableOpacity } from 'react-native';

const { width: DEVICE_WIDTH } = Dimensions.get('window');

// Dino component
const Dino = ({ position }) => (
  <View style={[styles.dino, { left: position[0], bottom: position[1] }]} />
);

// Obstacle (Cactus) component
const Obstacle = ({ position }) => (
  <View style={[styles.obstacle, { left: position[0], bottom: position[1] }]} />
);

export default function App() {
  const [dinoPosition, setDinoPosition] = useState([50, 0]);
  const [obstacles, setObstacles] = useState([]);
  const [gameOver, setGameOver] = useState(false);

  const jumpHeight = 150;
  const jumpDuration = 800;

  // Dino's endless jumping animation
  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      if (!gameOver) {
        const elapsed = Date.now() - startTime;
        const t = elapsed % jumpDuration;
        const normalizedTime = (t / jumpDuration) * Math.PI;
        const y = Math.sin(normalizedTime) * jumpHeight;
        setDinoPosition([50, y]);
      }
    }, 16);
    return () => clearInterval(interval);
  }, [gameOver]);

  // Generate random spawn interval between obstacles
  const generateRandomInterval = () => Math.floor(1500 + Math.random() * 1000);

  // Spawn and move obstacles
  useEffect(() => {
    let spawnTimeout;

    const spawnObstacle = () => {
      if (!gameOver) {
        setObstacles((prev) => [
          ...prev,
          { id: Math.random().toString(), x: DEVICE_WIDTH, y: 0 },
        ]);
      }
      spawnTimeout = setTimeout(spawnObstacle, generateRandomInterval());
    };

    spawnObstacle();

    const moveInterval = setInterval(() => {
      if (!gameOver) {
        setObstacles((prev) =>
          prev
            .map((ob) => ({ ...ob, x: ob.x - 5 }))
            .filter((ob) => ob.x > -50)
        );
      }
    }, 16);

    return () => {
      clearTimeout(spawnTimeout);
      clearInterval(moveInterval);
    };
  }, [gameOver]);

  // Collision Detection
  useEffect(() => {
    const collisionInterval = setInterval(() => {
      if (!gameOver) {
        obstacles.forEach((ob) => {
          const dinoBox = { x: 50, y: dinoPosition[1], width: 50, height: 50 };
          const obBox = { x: ob.x, y: ob.y, width: 30, height: 30 };

          if (
            dinoBox.x < obBox.x + obBox.width &&
            dinoBox.x + dinoBox.width > obBox.x &&
            dinoBox.y < obBox.y + obBox.height &&
            dinoBox.y + dinoBox.height > obBox.y
          ) {
            // console.log('Collision detected!');
            setGameOver(true);
          }
        });
      }
    }, 16);

    return () => clearInterval(collisionInterval);
  }, [dinoPosition, obstacles, gameOver]);

  // Remove Obstacle Button
  const removeObstacle = () => {
    const candidate = obstacles
      .filter((ob) => ob.x < 150)
      .sort((a, b) => a.x - b.x)[0];
    if (candidate) {
      setObstacles((prev) => prev.filter((ob) => ob.id !== candidate.id));
    }
  };

  // Restart Game
  const restartGame = () => {
    setDinoPosition([50, 0]);
    setObstacles([]);
    setGameOver(false);
  };

  return (
    <View style={styles.container}>
      {/* Game Area */}
      <View style={styles.gameContainer}>
        <Dino position={dinoPosition} />
        {obstacles.map((ob) => (
          <Obstacle key={ob.id} position={[ob.x, ob.y]} />
        ))}

        {/* Game Over and Restart Button */}
        {gameOver && (
          <View style={styles.gameOverOverlay}>
            <Text style={styles.gameOverText}>Game Over</Text>
            <TouchableOpacity onPress={restartGame} style={styles.restartButton}>
              <Text style={styles.buttonText}>Restart</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Button to Remove an Obstacle */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={removeObstacle} style={styles.button}>
          <Text style={styles.buttonText}>X</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e0c068',
  },
  gameContainer: {
    flex: 1,
    backgroundColor: '#e0c068',
    marginBottom: 300,
  },
  dino: {
    position: 'absolute',
    width: 50,
    height: 50,
    backgroundColor: 'green',
    borderRadius: 10,
  },
  obstacle: {
    position: 'absolute',
    width: 30,
    height: 30,
    backgroundColor: 'red',
    borderRadius: 5,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  button: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  gameOverOverlay: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  gameOverText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  restartButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
});
