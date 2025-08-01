import React from 'react';
import { View, StyleSheet, Image, ScrollView } from 'react-native';
import { Button, Text, Title, Paragraph, Card } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { UserRole } from '../../types';

type NavigationProp = StackNavigationProp<AuthStackParamList, 'Welcome'>;

const WelcomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  const roleCards = [
    {
      role: UserRole.STUDENT,
      title: 'I\'m a Student',
      description: 'Turn homework into fun games and earn rewards!',
      icon: '🎮',
      color: '#0066FF',
    },
    {
      role: UserRole.PARENT,
      title: 'I\'m a Parent',
      description: 'Monitor progress and manage rewards for your children.',
      icon: '👨‍👩‍👧‍👦',
      color: '#00C851',
    },
    {
      role: UserRole.TEACHER,
      title: 'I\'m a Teacher',
      description: 'Create gamified assignments and track class performance.',
      icon: '👩‍🏫',
      color: '#FFB400',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Title style={styles.title}>Welcome to EduQuest</Title>
          <Paragraph style={styles.subtitle}>
            Transform learning into an adventure!
          </Paragraph>
        </View>

        <View style={styles.cardsContainer}>
          {roleCards.map((card) => (
            <Card
              key={card.role}
              style={[styles.card, { borderColor: card.color }]}
              onPress={() => navigation.navigate('Register', { role: card.role })}
            >
              <Card.Content style={styles.cardContent}>
                <Text style={styles.cardIcon}>{card.icon}</Text>
                <Title style={styles.cardTitle}>{card.title}</Title>
                <Paragraph style={styles.cardDescription}>
                  {card.description}
                </Paragraph>
              </Card.Content>
            </Card>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.loginText}>Already have an account?</Text>
          <Button
            mode="text"
            onPress={() => navigation.navigate('Login')}
            style={styles.loginButton}
          >
            Log In
          </Button>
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
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  cardsContainer: {
    marginBottom: 40,
  },
  card: {
    marginBottom: 20,
    borderWidth: 2,
    borderRadius: 12,
    elevation: 2,
  },
  cardContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  cardIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  cardDescription: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
  },
  loginText: {
    color: '#666',
  },
  loginButton: {
    marginLeft: 5,
  },
});

export default WelcomeScreen;