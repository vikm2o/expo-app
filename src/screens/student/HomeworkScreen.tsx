import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Title, Button, FAB, Portal, Modal, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const HomeworkScreen = () => {
  const [fabOpen, setFabOpen] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [homeworkText, setHomeworkText] = useState('');

  const homeworkItems = [
    { id: 1, subject: 'Math', title: 'Fractions Practice', status: 'pending', dueDate: 'Today' },
    { id: 2, subject: 'Science', title: 'Solar System Quiz', status: 'completed', dueDate: 'Yesterday' },
    { id: 3, subject: 'English', title: 'Essay Writing', status: 'in_progress', dueDate: 'Tomorrow' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'in_progress': return '#FF9800';
      case 'pending': return '#2196F3';
      default: return '#666';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title style={styles.title}>My Homework</Title>

        {homeworkItems.map((item) => (
          <Card key={item.id} style={styles.homeworkCard}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <View style={styles.subjectBadge}>
                  <Text style={styles.subjectText}>{item.subject}</Text>
                </View>
                <Text style={[styles.status, { color: getStatusColor(item.status) }]}>
                  {item.status.replace('_', ' ').toUpperCase()}
                </Text>
              </View>
              
              <Title style={styles.homeworkTitle}>{item.title}</Title>
              <Text style={styles.dueDate}>Due: {item.dueDate}</Text>
              
              <View style={styles.cardActions}>
                {item.status !== 'completed' && (
                  <Button mode="contained" compact onPress={() => {}}>
                    Play Game
                  </Button>
                )}
                {item.status === 'completed' && (
                  <View style={styles.completedInfo}>
                    <Icon name="check-circle" size={20} color="#4CAF50" />
                    <Text style={styles.pointsEarned}>+50 points earned</Text>
                  </View>
                )}
              </View>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>

      <Portal>
        <FAB.Group
          open={fabOpen}
          visible
          icon={fabOpen ? 'close' : 'plus'}
          actions={[
            {
              icon: 'text',
              label: 'Enter Text',
              onPress: () => {
                setModalVisible(true);
                setFabOpen(false);
              },
            },
            {
              icon: 'camera',
              label: 'Take Photo',
              onPress: () => console.log('Camera'),
            },
            {
              icon: 'image',
              label: 'Upload Image',
              onPress: () => console.log('Gallery'),
            },
          ]}
          onStateChange={({ open }) => setFabOpen(open)}
          onPress={() => {
            if (fabOpen) {
              // Do nothing if FAB is open
            }
          }}
          style={styles.fab}
        />

        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modalContent}
        >
          <Title>Enter Homework Question</Title>
          <TextInput
            label="Homework Text"
            value={homeworkText}
            onChangeText={setHomeworkText}
            mode="outlined"
            multiline
            numberOfLines={4}
            style={styles.textInput}
          />
          <View style={styles.modalActions}>
            <Button onPress={() => setModalVisible(false)}>Cancel</Button>
            <Button mode="contained" onPress={() => setModalVisible(false)}>
              Analyze
            </Button>
          </View>
        </Modal>
      </Portal>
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
    paddingBottom: 100,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  homeworkCard: {
    marginBottom: 15,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  subjectBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  subjectText: {
    color: '#2196F3',
    fontWeight: '600',
    fontSize: 12,
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
  },
  homeworkTitle: {
    fontSize: 18,
    marginBottom: 5,
  },
  dueDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  completedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pointsEarned: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  textInput: {
    marginVertical: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
});

export default HomeworkScreen;