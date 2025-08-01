import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Title, HelperText, Snackbar, RadioButton, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { useAuth } from '../../store/AuthContext';
import { UserRole } from '../../types';

type NavigationProp = StackNavigationProp<AuthStackParamList, 'Register'>;
type RoutePropType = RouteProp<AuthStackParamList, 'Register'>;

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
  username: yup.string().min(3, 'Username must be at least 3 characters').required('Username is required'),
  full_name: yup.string().required('Full name is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Passwords must match').required('Please confirm your password'),
  role: yup.string().oneOf(Object.values(UserRole)).required('Please select a role'),
  grade_level: yup.number().when('role', {
    is: UserRole.STUDENT,
    then: (schema) => schema.min(1).max(12).required('Grade level is required for students'),
    otherwise: (schema) => schema.nullable(),
  }),
  parent_email: yup.string().when('role', {
    is: UserRole.STUDENT,
    then: (schema) => schema.email('Invalid parent email'),
    otherwise: (schema) => schema.nullable(),
  }),
});

type FormData = {
  email: string;
  username: string;
  full_name: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  grade_level?: number;
  parent_email?: string;
};

const RegisterScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const defaultRole = route.params?.role || UserRole.STUDENT;

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      email: '',
      username: '',
      full_name: '',
      password: '',
      confirmPassword: '',
      role: defaultRole,
      grade_level: undefined,
      parent_email: '',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: FormData) => {
    try {
      setIsLoading(true);
      setError('');
      const { confirmPassword, ...registerData } = data;
      await register(registerData);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const gradeOptions = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Title style={styles.title}>Create Account</Title>
            <Text style={styles.subtitle}>Join EduQuest and start learning!</Text>
          </View>

          <View style={styles.form}>
            <Controller
              control={control}
              name="role"
              render={({ field: { value, onChange } }) => (
                <View style={styles.roleSection}>
                  <Text style={styles.roleLabel}>I am a:</Text>
                  <RadioButton.Group onValueChange={onChange} value={value}>
                    <View style={styles.radioRow}>
                      <RadioButton.Item label="Student" value={UserRole.STUDENT} />
                      <RadioButton.Item label="Parent" value={UserRole.PARENT} />
                      <RadioButton.Item label="Teacher" value={UserRole.TEACHER} />
                    </View>
                  </RadioButton.Group>
                </View>
              )}
            />

            <Controller
              control={control}
              name="full_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Full Name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  mode="outlined"
                  error={!!errors.full_name}
                  style={styles.input}
                />
              )}
            />
            {errors.full_name && (
              <HelperText type="error">{errors.full_name.message}</HelperText>
            )}

            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Username"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  mode="outlined"
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={!!errors.username}
                  style={styles.input}
                />
              )}
            />
            {errors.username && (
              <HelperText type="error">{errors.username.message}</HelperText>
            )}

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Email"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  mode="outlined"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={!!errors.email}
                  style={styles.input}
                />
              )}
            />
            {errors.email && (
              <HelperText type="error">{errors.email.message}</HelperText>
            )}

            {selectedRole === UserRole.STUDENT && (
              <>
                <Controller
                  control={control}
                  name="grade_level"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.gradeSection}>
                      <Text style={styles.gradeLabel}>Grade Level:</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View style={styles.gradeChips}>
                          {gradeOptions.map((grade) => (
                            <Chip
                              key={grade}
                              selected={value === grade}
                              onPress={() => onChange(grade)}
                              style={styles.gradeChip}
                            >
                              {grade}
                            </Chip>
                          ))}
                        </View>
                      </ScrollView>
                    </View>
                  )}
                />
                {errors.grade_level && (
                  <HelperText type="error">{errors.grade_level.message}</HelperText>
                )}

                <Controller
                  control={control}
                  name="parent_email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      label="Parent's Email (Optional)"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      mode="outlined"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      error={!!errors.parent_email}
                      style={styles.input}
                    />
                  )}
                />
                {errors.parent_email && (
                  <HelperText type="error">{errors.parent_email.message}</HelperText>
                )}
              </>
            )}

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  mode="outlined"
                  secureTextEntry={!showPassword}
                  error={!!errors.password}
                  style={styles.input}
                  right={
                    <TextInput.Icon
                      icon={showPassword ? 'eye-off' : 'eye'}
                      onPress={() => setShowPassword(!showPassword)}
                    />
                  }
                />
              )}
            />
            {errors.password && (
              <HelperText type="error">{errors.password.message}</HelperText>
            )}

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  label="Confirm Password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  mode="outlined"
                  secureTextEntry={!showPassword}
                  error={!!errors.confirmPassword}
                  style={styles.input}
                />
              )}
            />
            {errors.confirmPassword && (
              <HelperText type="error">{errors.confirmPassword.message}</HelperText>
            )}

            <Button
              mode="contained"
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              disabled={isLoading}
              style={styles.registerButton}
            >
              Create Account
            </Button>

            <View style={styles.loginContainer}>
              <Text>Already have an account? </Text>
              <Button
                mode="text"
                onPress={() => navigation.navigate('Login')}
                compact
              >
                Log In
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar
        visible={!!error}
        onDismiss={() => setError('')}
        duration={3000}
        action={{
          label: 'OK',
          onPress: () => setError(''),
        }}
      >
        {error}
      </Snackbar>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    width: '100%',
  },
  input: {
    marginBottom: 10,
  },
  roleSection: {
    marginBottom: 20,
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  radioRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  gradeSection: {
    marginBottom: 20,
  },
  gradeLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  gradeChips: {
    flexDirection: 'row',
    gap: 8,
  },
  gradeChip: {
    marginRight: 8,
  },
  registerButton: {
    marginVertical: 20,
    paddingVertical: 8,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RegisterScreen;