import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import "../../../global.css";

// TODO: Replace
const API_URL = 'http://192.168.1.5:3000'; 

export default function OrderHistory() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const userString = await AsyncStorage.getItem('user');
      if (!userString) return;
      
      const user = JSON.parse(userString);
      const response = await axios.get(`${API_URL}/orders/user/${user.id}`);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'PROCESSING': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'READY': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'COMPLETED': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      {/* Header */}
      <View className="pt-12 pb-4 px-4 bg-white shadow-sm z-10 flex-row items-center border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-4 p-2 bg-slate-50 rounded-full">
           <MaterialCommunityIcons name="arrow-left" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900 font-serif">My Orders</Text>
      </View>

      <ScrollView 
        contentContainerStyle={{ padding: 20, paddingBottom: 50 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1e293b" />}
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#1e293b" className="mt-10" />
        ) : orders.length === 0 ? (
          <View className="items-center justify-center py-20 opacity-50">
             <MaterialCommunityIcons name="clipboard-text-outline" size={64} color="#cbd5e1" />
             <Text className="text-gray-400 mt-4">No orders found.</Text>
          </View>
        ) : (
          <View className="space-y-4">
              {orders.map((order) => (
                <TouchableOpacity 
                  key={order.id} 
                  onPress={() => router.push(`/dashboard/user/order/${order.id}`)}
                  activeOpacity={0.7}
                  className="bg-white p-5 rounded-2xl shadow-sm shadow-slate-200 border border-slate-100"
                >
                  {/* Card Header */}
                  <View className="flex-row justify-between items-start mb-4">
                      <View>
                          <Text className="text-slate-900 font-bold text-lg">Order #{order.id}</Text>
                          <Text className="text-slate-400 text-xs mt-1">
                              {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </Text>
                      </View>
                      <View className={`px-3 py-1 rounded-full border ${getStatusColor(order.status).split(' ')[2]} ${getStatusColor(order.status).split(' ')[0]}`}>
                          <Text className={`text-[10px] font-bold ${getStatusColor(order.status).split(' ')[1]}`}>
                              {order.status}
                          </Text>
                      </View>
                  </View>

                  {/* Items */}
                  <View className="space-y-2 mb-4">
                    {order.items.map((item, idx) => (
                      <View key={idx} className="flex-row justify-between items-center">
                        <Text className="text-slate-600 text-sm flex-1">
                           <Text className="font-bold text-slate-800">{item.service.name}</Text>
                           <Text className="text-slate-400"> x {item.quantity}{item.service.unit || 'unit'}</Text>
                        </Text>
                        <Text className="text-slate-900 font-medium text-sm">
                           Rp {(item.quantity * item.price).toLocaleString()}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Divider */}
                  <View className="h-[1px] bg-slate-100 w-full mb-3" />

                  {/* Total */}
                  <View className="flex-row justify-between items-center">
                      <Text className="text-slate-500 font-medium">Total Amount</Text>
                      <Text className="text-slate-900 font-bold text-lg">
                          Rp {parseFloat(order.totalPrice).toLocaleString()}
                      </Text>
                  </View>
                </TouchableOpacity>
              ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
