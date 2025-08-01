import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Title, Button, Avatar, List, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../store/AuthContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const ProfileScreen = () => {
  const { user, logout } = useAuth();

  const stats = [
    { label: 'Total Points', value: '1,250', icon: 'star' },
    { label: 'Games Played', value: '127', icon: 'gamepad-variant' },
    { label: 'Achievements', value: '15', icon: 'trophy' },
    { label: 'Current Streak', value: '5 days', icon: 'fire' },
  ];

  const achievements = [
    { id: 1, name: 'First Steps', description: 'Complete your first game', icon: '🎮' },
    { id: 2, name: 'Week Warrior', description: '7-day streak achieved', icon: '🔥' },
    { id: 3, name: 'Math Master', description: '100 math problems solved', icon: '🧮' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Header */}
        <Card style={styles.profileCard}>
          <Card.Content style={styles.profileContent}>
            <Avatar.Text size={80} label={user?.full_name?.[0] || 'S'} />
            <Title style={styles.userName}>{user?.full_name || 'Student'}</Title>
            <Text style={styles.userInfo}>@{user?.username}</Text>
            <Text style={styles.userInfo}>Grade {user?.grade_level || 'N/A'}</Text>
          </Card.Content>
        </Card>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <Card key={index} style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Icon name={stat.icon} size={24} color="#0066FF" />
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* Achievements */}
        <Card style={styles.achievementsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Recent Achievements</Title>
            {achievements.map((achievement) => (
              <View key={achievement.id}>
                <List.Item
                  title={achievement.name}
                  description={achievement.description}
                  left={() => <Text style={styles.achievementIcon}>{achievement.icon}</Text>}
                />
                <Divider />
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Settings */}
        <Card style={styles.settingsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Settings</Title>
            <List.Item
              title="Edit Profile"
              left={(props) => <List.Icon {...props} icon="account-edit" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => console.log('Edit Profile')}
            />
            <Divider />
            <List.Item
              title="Notifications"
              left={(props) => <List.Icon {...props} icon="bell" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => console.log('Notifications')}
            />
            <Divider />
            <List.Item
              title="Privacy & Security"
              left={(props) => <List.Icon {...props} icon="lock" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => console.log('Privacy')}
            />
            <Divider />
            <List.Item
              title="Help & Support"
              left={(props) => <List.Icon {...props} icon="help-circle" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => console.log('Help')}
            />
          </Card.Content>
        </Card>

        {/* Logout Button */}
        <Button
          mode="outlined"
          onPress={logout}
          style={styles.logoutButton}
          icon="logout"
        >
          Log Out
        </Button>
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
  profileCard: {
    marginBottom: 20,
    elevation: 3,
  },
  profileContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  userInfo: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 20,
  },
  statCard: {
    width: '47%',
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  achievementsCard: {
    marginBottom: 20,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  achievementIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  settingsCard: {
    marginBottom: 20,
    elevation: 2,
  },
  logoutButton: {
    marginTop: 10,
  },
});

export default ProfileScreen;