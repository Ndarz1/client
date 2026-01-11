import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DashboardIndex() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkRole();
  }, []);

  const checkRole = async () => {
    try {
      const userString = await AsyncStorage.getItem('user');
      if (!userString) {
        router.replace('/');
        return;
      }

      const user = JSON.parse(userString);
      if (user.role === 'ADMIN') {
        router.replace('/dashboard/admin');
      } else if (user.role === 'OWNER') {
        router.replace('/dashboard/owner');
      } else {
        router.replace('/dashboard/user');
      }
    } catch (error) {
      console.error(error);
      router.replace('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
