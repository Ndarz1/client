import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Image, Modal, TextInput, Alert, ActivityIndicator, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import "../../../global.css";

// TODO: Replace with dynamic IP
const API_URL = 'http://192.168.1.5:3000'; 
const { width } = Dimensions.get('window');

export default function UserDashboard() {
  const router = useRouter();
  
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Booking Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchUserAndServices();
  }, []);

  const fetchUserAndServices = async () => {
    try {
      const userString = await AsyncStorage.getItem('user');
      if (userString) setUser(JSON.parse(userString));
      await fetchServices();
    } catch (e) {
      console.error(e);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API_URL}/services`);
      setServices(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchServices();
    setRefreshing(false);
  };

  const handleBooking = async () => {
    if (!selectedService || !quantity || !user) return;
    setLoading(true);
    try {
      await axios.post(`${API_URL}/orders`, {
        userId: user.id,
        items: [{
          serviceId: selectedService.id,
          quantity: parseFloat(quantity)
        }]
      });
      
      setModalVisible(false);
      setQuantity('1');
      Alert.alert('Success', 'Order placed successfully!');
      // Navigate to orders page to show the new order
      router.push('/dashboard/user/orders');
    } catch (error) {
      Alert.alert('Error', 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const openBooking = (service) => {
    setSelectedService(service);
    setQuantity('1');
    setModalVisible(true);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    router.replace('/');
  };

  return (
    <View className="flex-1 bg-slate-50">
      
      {/* --- Elegant Header --- */}
      <View className="pt-12 pb-6 px-6 bg-slate-900 shadow-lg z-10 rounded-b-[30px]">
        <View className="flex-row justify-between items-center mb-4">
            <View>
                <Text className="text-gray-400 text-xs font-medium uppercase tracking-widest mb-1">Welcome back,</Text>
                <Text className="text-white text-2xl font-serif font-bold tracking-wide">{user?.name || 'Guest'}</Text>
            </View>
            <TouchableOpacity 
                onPress={handleLogout}
                className="w-10 h-10 bg-slate-800 rounded-full items-center justify-center border border-slate-700"
            >
                <MaterialCommunityIcons name="logout" size={20} color="#94a3b8" />
            </TouchableOpacity>
        </View>

        {/* --- Quick Actions --- */}
        <View className="flex-row space-x-4">
            <TouchableOpacity 
                onPress={() => router.push('/dashboard/user/orders')}
                className="flex-1 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex-row items-center justify-center space-x-2 active:bg-slate-700/50"
            >
                <MaterialCommunityIcons name="receipt" size={20} color="#cbd5e1" />
                <Text className="text-slate-200 font-medium">My Orders</Text>
            </TouchableOpacity>
             <TouchableOpacity 
                 onPress={() => router.push('/dashboard/user/profile')}
                 className="flex-1 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex-row items-center justify-center space-x-2 active:bg-slate-700/50"
             >
                <MaterialCommunityIcons name="account-circle" size={20} color="#cbd5e1" />
                <Text className="text-slate-200 font-medium">Profile</Text>
            </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 50 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1e293b" />}
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
          <View className="mb-6">
            <Text className="text-slate-800 text-2xl font-serif font-bold">Premium Services</Text>
            <Text className="text-slate-500 text-sm mt-1">Select a service to schedule a pickup</Text>
          </View>

          {services.map((service) => (
            <TouchableOpacity 
                key={service.id} 
                onPress={() => openBooking(service)}
                activeOpacity={0.9}
                className="mb-6 bg-white rounded-2xl shadow-md shadow-slate-200 overflow-hidden border border-slate-100"
            >
              <View className="h-40 bg-slate-200 relative">
                  <Image 
                    source={{ uri: 'https://images.unsplash.com/photo-1545173168-9f1947eebb8f?q=80&w=2671&auto=format&fit=crop' }} 
                    className="w-full h-full absolute"
                    resizeMode="cover"
                  />
                  <View className="absolute bottom-0 left-0 right-0 bg-black/40 p-4">
                      <Text className="text-white font-bold text-lg">{service.name}</Text>
                  </View>
              </View>
              
              <View className="p-4">
                  <View className="flex-row justify-between items-start mb-2">
                       <Text className="text-slate-500 text-sm leading-5 flex-1 mr-4">{service.description || 'Professional laundry service with care.'}</Text>
                       <View className="items-end">
                           <Text className="text-slate-900 font-bold text-lg">
                                Rp {parseInt(service.price_per_unit).toLocaleString()}
                           </Text>
                           <Text className="text-slate-400 text-xs">per {service.unit}</Text>
                       </View>
                  </View>
                  
                  <View className="mt-3 flex-row justify-end">
                      <View className="flex-row items-center space-x-1">
                          <Text className="text-slate-800 font-bold text-sm uppercase tracking-wide">Book Now</Text>
                          <MaterialCommunityIcons name="arrow-right" size={16} color="#1e293b" />
                      </View>
                  </View>
              </View>
            </TouchableOpacity>
          ))}
          
          <View className="h-10" />
      </ScrollView>

      {/* --- Booking Modal --- */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-black/60 justify-end">
             <View className="bg-white rounded-t-[32px] p-6 shadow-2xl h-auto">
                 <View className="items-center mb-6">
                    <View className="w-12 h-1.5 bg-slate-200 rounded-full" />
                 </View>

                 <View className="flex-row justify-between items-center mb-6">
                     <Text className="text-2xl font-bold text-slate-900 font-serif">Confirm Booking</Text>
                     <TouchableOpacity onPress={() => setModalVisible(false)} className="bg-slate-100 p-2 rounded-full">
                         <MaterialCommunityIcons name="close" size={20} color="#64748b" />
                     </TouchableOpacity>
                 </View>

                 <View className="bg-slate-50 p-4 rounded-xl mb-6 flex-row items-center space-x-4 border border-slate-100">
                     <View className="w-12 h-12 bg-white rounded-lg items-center justify-center shadow-sm">
                        <MaterialCommunityIcons name="tshirt-crew" size={24} color="#1e293b" />
                     </View>
                     <View className="flex-1">
                         <Text className="text-slate-900 font-bold">{selectedService?.name}</Text>
                         <Text className="text-slate-500 text-xs">Premium Care</Text>
                     </View>
                     <Text className="text-slate-900 font-bold">
                         Rp {selectedService ? parseInt(selectedService.price_per_unit).toLocaleString() : 0}
                         <Text className="text-slate-400 text-xs font-normal">/{selectedService?.unit}</Text>
                     </Text>
                 </View>

                 <View className="mb-8">
                     <Text className="text-slate-600 font-medium mb-3 ml-1">Quantity ({selectedService?.unit})</Text>
                     <View className="flex-row items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-2">
                         <TouchableOpacity 
                            onPress={() => {
                                const val = parseFloat(quantity) || 0;
                                if (val > 1) setQuantity((val - 1).toString());
                            }}
                            className="w-10 h-10 bg-slate-100 rounded-lg items-center justify-center active:bg-slate-200"
                         >
                            <MaterialCommunityIcons name="minus" size={20} color="#1e293b" />
                         </TouchableOpacity>
                         
                         <TextInput 
                             value={quantity}
                             onChangeText={setQuantity}
                             keyboardType="numeric"
                             className="text-center font-bold text-2xl text-slate-900 w-20"
                         />

                         <TouchableOpacity 
                            onPress={() => {
                                const val = parseFloat(quantity) || 0;
                                setQuantity((val + 1).toString());
                            }}
                            className="w-10 h-10 bg-slate-900 rounded-lg items-center justify-center active:bg-slate-800"
                         >
                            <MaterialCommunityIcons name="plus" size={20} color="white" />
                         </TouchableOpacity>
                     </View>
                 </View>

                 <View className="border-t border-slate-100 pt-6 mb-4">
                     <View className="flex-row justify-between items-center mb-6">
                         <Text className="text-slate-500">Total Estimation</Text>
                         <Text className="text-3xl font-bold text-slate-900">
                             Rp {selectedService && quantity ? (selectedService.price_per_unit * parseFloat(quantity)).toLocaleString() : 0}
                         </Text>
                     </View>

                     <TouchableOpacity 
                        onPress={handleBooking}
                        disabled={loading}
                        className={`bg-slate-900 rounded-2xl py-4 shadow-lg shadow-slate-300 flex-row justify-center items-center space-x-2 ${loading ? 'opacity-80' : ''}`}
                     >
                         {loading ? (
                             <ActivityIndicator color="white" />
                         ) : (
                             <>
                                <Text className="text-white text-center font-bold text-lg tracking-wide">CONFIRM ORDER</Text>
                                <MaterialCommunityIcons name="arrow-right" size={20} color="white" />
                             </>
                         )}
                     </TouchableOpacity>
                 </View>
                 
             </View>
        </View>
      </Modal>

    </View>
  );
}
