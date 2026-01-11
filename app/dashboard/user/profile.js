import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import "../../../global.css";

const API_URL = 'http://192.168.1.5:3000'; 

export default function UserProfile() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ orders: 0, spent: 0 });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    getUser();
  }, []);

  const getUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        fetchStats(parsedUser.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/orders/user/${userId}`);
      const orders = response.data;
      
      const totalOrders = orders.length;
      const totalSpent = orders
        .filter(o => o.status !== 'CANCELLED')
        .reduce((sum, order) => sum + parseFloat(order.totalPrice || 0), 0);

      setStats({
        orders: totalOrders,
        spent: totalSpent
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const pickImage = async () => {
    try {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            uploadAvatar(result.assets[0]);
        }
    } catch (error) {
        Alert.alert('Error', 'Failed to pick image');
    }
  };

  const uploadAvatar = async (imageAsset) => {
      setUploading(true);
      const formData = new FormData();
      
      // Append file
      // React Native requires uri, name, and type for file uploads
      formData.append('avatar', {
          uri: imageAsset.uri,
          name: 'avatar.jpg',
          type: 'image/jpeg',
      });

      try {
          const response = await axios.post(
              `${API_URL}/users/${user.id}/avatar`, 
              formData, 
              {
                  headers: {
                      'Content-Type': 'multipart/form-data',
                  },
              }
          );

          const updatedUser = { ...user, avatar: response.data.avatarUrl };
          setUser(updatedUser);
          await AsyncStorage.setItem('user', JSON.stringify(updatedUser)); // Persist locally
          Alert.alert('Success', 'Profile photo updated!');

      } catch (error) {
          console.error(error);
          Alert.alert('Error', 'Failed to upload image');
      } finally {
          setUploading(false);
      }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Confirm Logout",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: "destructive", 
          onPress: async () => {
             await AsyncStorage.removeItem('token');
             await AsyncStorage.removeItem('user');
             router.replace('/');
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50">
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50">
      {/* Header */}
      <View className="pt-12 pb-4 px-4 bg-white shadow-sm z-10 flex-row items-center border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-4 p-2 bg-slate-50 rounded-full">
           <MaterialCommunityIcons name="arrow-left" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900 font-serif">My Profile</Text>
      </View>

      <ScrollView className="flex-1 p-6">
         {/* Avatar & Name */}
         <View className="items-center mb-8">
             <TouchableOpacity 
                onPress={pickImage}
                disabled={uploading}
                className="relative"
             >
                <View className="w-24 h-24 bg-slate-200 rounded-full items-center justify-center mb-4 border-4 border-white shadow-lg shadow-slate-200 overflow-hidden">
                    {uploading ? (
                        <ActivityIndicator color="#0f172a" />
                    ) : (
                        <Image 
                            source={{ uri: user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=random&color=fff&size=200` }} 
                            className="w-full h-full" 
                            resizeMode="cover" 
                        />
                    )}
                </View>
                <View className="absolute bottom-4 right-0 bg-blue-500 w-8 h-8 rounded-full items-center justify-center border-2 border-white shadow-sm">
                    <MaterialCommunityIcons name="camera" size={14} color="white" />
                </View>
             </TouchableOpacity>

             <Text className="text-2xl font-bold text-slate-900">{user?.name || 'User'}</Text>
             <Text className="text-slate-500 text-sm mb-1">{user?.email}</Text>
             {user?.phone && <Text className="text-slate-400 text-xs mb-2">{user.phone}</Text>}
             
             <View className="mt-2 bg-blue-100 px-3 py-1 rounded-full">
                 <Text className="text-blue-700 text-xs font-bold uppercase tracking-wide">{user?.role}</Text>
             </View>
         </View>

         {/* Stats Cards */}
         <View className="flex-row space-x-4 mb-8">
             <View className="flex-1 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 items-center">
                 <Text className="text-slate-400 text-xs uppercase tracking-widest mb-1">Orders</Text>
                 <Text className="text-2xl font-bold text-slate-900">{stats.orders}</Text>
             </View>
             <View className="flex-1 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 items-center">
                 <Text className="text-slate-400 text-xs uppercase tracking-widest mb-1">Spent (Rp)</Text>
                 <Text className="text-2xl font-bold text-slate-900">
                    {(stats.spent / 1000).toFixed(0)}k
                 </Text>
             </View>
         </View>

         {/* Menu Options */}
         <View className="bg-white rounded-2xl p-2 shadow-sm border border-slate-100 mb-6">
             <TouchableOpacity 
                onPress={() => router.push('/dashboard/user/orders')}
                className="flex-row items-center p-4 border-b border-slate-50 active:bg-slate-50 rounded-xl"
             >
                 <View className="w-10 h-10 bg-slate-100 rounded-full items-center justify-center mr-4">
                     <MaterialCommunityIcons name="receipt" size={20} color="#334155" />
                 </View>
                 <Text className="text-lg text-slate-700 font-medium flex-1">Order History</Text>
                 <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
             </TouchableOpacity>

             <TouchableOpacity className="flex-row items-center p-4 border-b border-slate-50 active:bg-slate-50 rounded-xl">
                 <View className="w-10 h-10 bg-slate-100 rounded-full items-center justify-center mr-4">
                     <MaterialCommunityIcons name="cog" size={20} color="#334155" />
                 </View>
                 <Text className="text-lg text-slate-700 font-medium flex-1">Settings</Text>
                 <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
             </TouchableOpacity>

             <TouchableOpacity className="flex-row items-center p-4 active:bg-slate-50 rounded-xl">
                 <View className="w-10 h-10 bg-slate-100 rounded-full items-center justify-center mr-4">
                     <MaterialCommunityIcons name="help-circle" size={20} color="#334155" />
                 </View>
                 <Text className="text-lg text-slate-700 font-medium flex-1">Help & Support</Text>
                 <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
             </TouchableOpacity>
         </View>

         {/* Logout Button */}
         <TouchableOpacity 
             onPress={handleLogout}
             className="flex-row items-center justify-center bg-red-50 p-4 rounded-2xl border border-red-100 active:bg-red-100"
         >
             <MaterialCommunityIcons name="logout" size={20} color="#ef4444" />
             <Text className="text-red-600 font-bold ml-2 text-lg">Log Out</Text>
         </TouchableOpacity>
         
         <Text className="text-center text-slate-300 text-xs mt-8">Version 1.0.0</Text>
      </ScrollView>
    </View>
  );
}
