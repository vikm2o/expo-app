import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Title, Paragraph, Button, Avatar, ProgressBar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../store/AuthContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const HomeScreen = () => {
  const { user } = useAuth();

  // Mock data - will be replaced with API calls
  const dailyProgress = 0.7;
  const currentStreak = 5;
  const totalPoints = 1250;
  const weeklyGoal = 100;
  const weeklyProgress = 75;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Title style={styles.name}>{user?.full_name || 'Student'}!</Title>
          </View>
          <Avatar.Icon size={50} icon="account" style={styles.avatar} />
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <Card style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
            <Card.Content style={styles.statContent}>
              <Icon name="fire" size={24} color="#2196F3" />
              <Title style={styles.statNumber}>{currentStreak}</Title>
              <Text style={styles.statLabel}>Day Streak</Text>
            </Card.Content>
          </Card>

          <Card style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
            <Card.Content style={styles.statContent}>
              <Icon name="star" size={24} color="#FF9800" />
              <Title style={styles.statNumber}>{totalPoints}</Title>
              <Text style={styles.statLabel}>Total Points</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Weekly Goal Progress */}
        <Card style={styles.goalCard}>
          <Card.Content>
            <View style={styles.goalHeader}>
              <Title style={styles.goalTitle}>Weekly Goal</Title>
              <Text style={styles.goalProgress}>{weeklyProgress}/{weeklyGoal} games</Text>
            </View>
            <ProgressBar progress={weeklyProgress / weeklyGoal} color="#4CAF50" style={styles.progressBar} />
            <Text style={styles.goalMessage}>Keep going! You're doing great!</Text>
          </Card.Content>
        </Card>

        {/* Daily Challenges */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Today's Challenges</Title>
          
          <Card style={styles.challengeCard}>
            <Card.Content style={styles.challengeContent}>
              <Avatar.Icon size={40} icon="calculator" style={{ backgroundColor: '#2196F3' }} />
              <View style={styles.challengeInfo}>
                <Text style={styles.challengeTitle}>Math Master</Text>
                <Text style={styles.challengeDescription}>Complete 5 math problems</Text>
              </View>
              <Button mode="contained" compact>Start</Button>
            </Card.Content>
          </Card>

          <Card style={styles.challengeCard}>
            <Card.Content style={styles.challengeContent}>
              <Avatar.Icon size={40} icon="book-open" style={{ backgroundColor: '#4CAF50' }} />
              <View style={styles.challengeInfo}>
                <Text style={styles.challengeTitle}>Reading Champion</Text>
                <Text style={styles.challengeDescription}>Read for 15 minutes</Text>
              </View>
              <Button mode="contained" compact>Start</Button>
            </Card.Content>
          </Card>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Recent Activity</Title>
          
          <Card style={styles.activityCard}>
            <Card.Content>
              <View style={styles.activityItem}>
                <Icon name="trophy" size={20} color="#FFB400" />
                <Text style={styles.activityText}>Earned 50 points in Word Wizard!</Text>
                <Text style={styles.activityTime}>2h ago</Text>
              </View>
              <View style={styles.activityItem}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.activityText}>Completed Math homework</Text>
                <Text style={styles.activityTime}>5h ago</Text>
              </View>
              <View style={styles.activityItem}>
                <Icon name="star" size={20} color="#2196F3" />
                <Text style={styles.activityText}>Achieved 3-day streak!</Text>
                <Text style={styles.activityTime}>Yesterday</Text>
              </View>
            </Card.Content>
          </Card>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 16,
    color: '#666',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  avatar: {
    backgroundColor: '#0066FF',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 5,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  goalCard: {
    marginBottom: 20,
    elevation: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  goalTitle: {
    fontSize: 18,
  },
  goalProgress: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 10,
  },
  goalMessage: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  challengeCard: {
    marginBottom: 10,
    elevation: 2,
  },
  challengeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  challengeDescription: {
    fontSize: 14,
    color: '#666',
  },
  activityCard: {
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  activityText: {
    flex: 1,
    fontSize: 14,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
});

export default HomeScreen;