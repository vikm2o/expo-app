import React from 'react';
import { View, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Text, Card, Title, Chip, Searchbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const GamesScreen = () => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedSubject, setSelectedSubject] = React.useState('all');

  const subjects = [
    { id: 'all', label: 'All', icon: 'apps' },
    { id: 'math', label: 'Math', icon: 'calculator' },
    { id: 'language', label: 'Language', icon: 'book-open' },
    { id: 'science', label: 'Science', icon: 'flask' },
    { id: 'history', label: 'History', icon: 'earth' },
  ];

  const games = [
    {
      id: 1,
      name: 'Number Ninja',
      subject: 'math',
      description: 'Slice through numbers to solve equations!',
      difficulty: 3,
      basePoints: 20,
      thumbnail: '🥷',
    },
    {
      id: 2,
      name: 'Word Wizard',
      subject: 'language',
      description: 'Cast spells with perfect spelling!',
      difficulty: 2,
      basePoints: 15,
      thumbnail: '🧙‍♂️',
    },
    {
      id: 3,
      name: 'Lab Explorer',
      subject: 'science',
      description: 'Conduct virtual experiments!',
      difficulty: 4,
      basePoints: 25,
      thumbnail: '🔬',
    },
  ];

  const filteredGames = games.filter(game => 
    (selectedSubject === 'all' || game.subject === selectedSubject) &&
    game.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>Game Library</Title>
        <Searchbar
          placeholder="Search games..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
          {subjects.map((subject) => (
            <Chip
              key={subject.id}
              selected={selectedSubject === subject.id}
              onPress={() => setSelectedSubject(subject.id)}
              style={styles.filterChip}
              icon={subject.icon}
            >
              {subject.label}
            </Chip>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredGames}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.gamesList}
        renderItem={({ item }) => (
          <Card style={styles.gameCard} onPress={() => console.log('Game:', item.name)}>
            <Card.Content style={styles.gameContent}>
              <View style={styles.gameThumbnail}>
                <Text style={styles.thumbnailEmoji}>{item.thumbnail}</Text>
              </View>
              
              <View style={styles.gameInfo}>
                <Title style={styles.gameName}>{item.name}</Title>
                <Text style={styles.gameDescription}>{item.description}</Text>
                
                <View style={styles.gameStats}>
                  <View style={styles.statItem}>
                    <Icon name="star" size={16} color="#FFB400" />
                    <Text style={styles.statText}>{item.basePoints} pts</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Icon name="gauge" size={16} color="#FF5722" />
                    <Text style={styles.statText}>
                      {'⭐'.repeat(item.difficulty)}
                    </Text>
                  </View>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  searchbar: {
    marginBottom: 15,
    elevation: 2,
  },
  filterContainer: {
    marginBottom: 10,
  },
  filterChip: {
    marginRight: 10,
  },
  gamesList: {
    padding: 20,
    paddingTop: 0,
  },
  gameCard: {
    marginBottom: 15,
    elevation: 3,
  },
  gameContent: {
    flexDirection: 'row',
    gap: 15,
  },
  gameThumbnail: {
    width: 80,
    height: 80,
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailEmoji: {
    fontSize: 40,
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    fontSize: 18,
    marginBottom: 5,
  },
  gameDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  gameStats: {
    flexDirection: 'row',
    gap: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statText: {
    fontSize: 12,
    color: '#666',
  },
});

export default GamesScreen;