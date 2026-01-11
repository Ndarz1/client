import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { Text, Appbar, Card, Chip, Menu, Button, Provider, useTheme, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// TODO: Replace
const API_URL = 'http://192.168.1.5:3000'; 

export default function AdminDashboard() {
  const router = useRouter();
  const theme = useTheme();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Menu State for Status Update
  const [visibleMenu, setVisibleMenu] = useState(null); // stores order ID for which menu is open

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API_URL}/orders/admin`);
      setOrders(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, { status: newStatus });
      setVisibleMenu(null); // Close menu
      fetchOrders(); // Refresh list
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    router.replace('/');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return theme.colors.tertiary; 
      case 'PROCESSING': return '#2196F3'; 
      case 'READY FOR DELIVERY': return '#FF9800';
      case 'COMPLETED': return theme.colors.primary; 
      default: return theme.colors.secondary;
    }
  };

  return (
    <Provider>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Appbar.Header style={{ backgroundColor: theme.colors.surface }} elevated>
          <Appbar.Content title="Order Management" titleStyle={{ fontWeight: 'bold' }} />
          <Appbar.Action icon="logout" onPress={handleLogout} />
        </Appbar.Header>

        <ScrollView 
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
           {loading ? (
             <ActivityIndicator size="large" style={{ marginTop: 20 }} />
           ) : orders.length === 0 ? (
             <View style={{ alignItems: 'center', marginTop: 50 }}>
               <Text>No orders received yet.</Text>
             </View>
           ) : (
             orders.map((order) => (
                <Card key={order.id} style={styles.card} mode="elevated">
                  <Card.Title 
                    title={`#${order.id} • ${order.userName}`} 
                    subtitle={new Date(order.createdAt).toLocaleString()}
                    right={(props) => (
                        <Menu
                          visible={visibleMenu === order.id}
                          onDismiss={() => setVisibleMenu(null)}
                          anchor={
                            <Chip 
                              onPress={() => setVisibleMenu(order.id)}
                              style={{ backgroundColor: getStatusColor(order.status) + '20', marginRight: 16 }} 
                              textStyle={{ color: getStatusColor(order.status) }}
                              icon="chevron-down"
                            >
                              {order.status}
                            </Chip>
                          }
                        >
                          <Menu.Item onPress={() => handleStatusUpdate(order.id, 'PROCESSING')} title="Mark Processing" />
                          <Menu.Item onPress={() => handleStatusUpdate(order.id, 'READY_FOR_DELIVERY')} title="Mark Ready" />
                          <Menu.Item onPress={() => handleStatusUpdate(order.id, 'COMPLETED')} title="Mark Completed" />
                        </Menu>
                    )}
                  />
                  <Card.Content>
                    {order.items.map((item, idx) => (
                      <Text key={idx}>{item.quantity}{item.service.unit} {item.service.name}</Text>
                    ))}
                    <Text variant="titleMedium" style={{ marginTop: 10, fontWeight: 'bold', color: theme.colors.primary }}>
                      Total: {parseFloat(order.totalPrice).toLocaleString()}
                    </Text>
                  </Card.Content>
                </Card>
             ))
           )}
        </ScrollView>
      </View>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 50 },
  card: { marginBottom: 15, backgroundColor: 'white' },
});
