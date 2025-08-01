import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../store/AuthContext';
import AuthNavigator from './AuthNavigator';
import StudentNavigator from './StudentNavigator';
import ParentNavigator from './ParentNavigator';
import LoadingScreen from '../screens/LoadingScreen';
import { UserRole } from '../types';

const Stack = createStackNavigator();

const RootNavigator = () => {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <>
            {user?.role === UserRole.STUDENT && (
              <Stack.Screen name="Student" component={StudentNavigator} />
            )}
            {user?.role === UserRole.PARENT && (
              <Stack.Screen name="Parent" component={ParentNavigator} />
            )}
            {user?.role === UserRole.TEACHER && (
              <Stack.Screen name="Teacher" component={StudentNavigator} />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;