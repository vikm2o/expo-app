import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Title, Button, Chip, Avatar, ProgressBar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const RewardsScreen = () => {
  const currentPoints = 1250;
  const nextLevelPoints = 2000;
  const currentLevel = 5;

  const rewards = [
    { id: 1, name: 'Cool Avatar', category: 'digital', cost: 500, icon: '😎' },
    { id: 2, name: 'Theme Pack', category: 'digital', cost: 750, icon: '🎨' },
    { id: 3, name: '$5 Cash', category: 'cash', cost: 1000, icon: '💵' },
    { id: 4, name: 'Extra Game Time', category: 'privilege', cost: 300, icon: '⏰' },
  ];

  const recentRedemptions = [
    { id: 1, name: 'Space Theme', date: '2 days ago', points: 500 },
    { id: 2, name: '$10 Cash', date: '1 week ago', points: 2000, status: 'approved' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Points Overview */}
        <Card style={styles.pointsCard}>
          <Card.Content>
            <View style={styles.pointsHeader}>
              <View>
                <Text style={styles.pointsLabel}>Available Points</Text>
                <Title style={styles.pointsNumber}>{currentPoints}</Title>
              </View>
              <Avatar.Icon 
                size={60} 
                icon="star-circle" 
                style={{ backgroundColor: '#FFB400' }}
              />
            </View>
            
            <View style={styles.levelSection}>
              <View style={styles.levelInfo}>
                <Text style={styles.levelText}>Level {currentLevel}</Text>
                <Text style={styles.levelProgress}>
                  {currentPoints} / {nextLevelPoints} to Level {currentLevel + 1}
                </Text>
              </View>
              <ProgressBar 
                progress={currentPoints / nextLevelPoints} 
                color="#2196F3" 
                style={styles.progressBar}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Available Rewards */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Available Rewards</Title>
          
          <View style={styles.rewardsGrid}>
            {rewards.map((reward) => (
              <Card key={reward.id} style={styles.rewardCard}>
                <Card.Content style={styles.rewardContent}>
                  <Text style={styles.rewardIcon}>{reward.icon}</Text>
                  <Text style={styles.rewardName}>{reward.name}</Text>
                  <Chip style={styles.costChip}>
                    <Icon name="star" size={14} color="#FFB400" /> {reward.cost}
                  </Chip>
                  <Button 
                    mode="contained" 
                    compact 
                    disabled={currentPoints < reward.cost}
                    onPress={() => console.log('Redeem:', reward.name)}
                  >
                    Redeem
                  </Button>
                </Card.Content>
              </Card>
            ))}
          </View>
        </View>

        {/* Recent Redemptions */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Recent Redemptions</Title>
          
          {recentRedemptions.map((item) => (
            <Card key={item.id} style={styles.historyCard}>
              <Card.Content style={styles.historyContent}>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyName}>{item.name}</Text>
                  <Text style={styles.historyDate}>{item.date}</Text>
                </View>
                <View style={styles.historyRight}>
                  <Text style={styles.historyPoints}>-{item.points} pts</Text>
                  {item.status && (
                    <Chip 
                      style={[
                        styles.statusChip,
                        { backgroundColor: '#E8F5E9' }
                      ]}
                      textStyle={{ color: '#4CAF50' }}
                    >
                      {item.status}
                    </Chip>
                  )}
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  pointsCard: {
    marginBottom: 20,
    elevation: 3,
    backgroundColor: '#FFF8E1',
  },
  pointsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pointsLabel: {
    fontSize: 16,
    color: '#666',
  },
  pointsNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#F57C00',
  },
  levelSection: {
    marginTop: 10,
  },
  levelInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  levelText: {
    fontSize: 16,
    fontWeight: '600',
  },
  levelProgress: {
    fontSize: 14,
    color: '#666',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  rewardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  rewardCard: {
    width: '47%',
    elevation: 2,
  },
  rewardContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  rewardIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  rewardName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  costChip: {
    marginBottom: 12,
  },
  historyCard: {
    marginBottom: 10,
    elevation: 1,
  },
  historyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyInfo: {
    flex: 1,
  },
  historyName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  historyDate: {
    fontSize: 14,
    color: '#666',
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyPoints: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F44336',
    marginBottom: 4,
  },
  statusChip: {
    height: 24,
  },
});

export default RewardsScreen;