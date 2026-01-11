import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Dimensions, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import "../global.css"; // Import global CSS for NativeWind

// TODO: Update locally
const API_URL = 'http://192.168.1.5:3000';

const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = height * 0.35;

const WaveHeader = () => (
  <View className="absolute top-0 w-full z-0" style={{ height: HEADER_HEIGHT }}>
    <View className="flex-1 bg-slate-800 overflow-hidden relative">
       <MaterialCommunityIcons name="waves" size={width * 0.5} color="rgba(255,255,255,0.1)" style={{position:'absolute', top: -50, right: -50}} />
       <MaterialCommunityIcons name="map-marker-path" size={width * 0.5} color="rgba(255,255,255,0.05)" style={{position:'absolute', top: 50, left: -50}} />
    </View>
    <Svg
      height="100"
      width="100%"
      viewBox="0 0 1440 320"
      className="absolute bottom-0 w-full"
      preserveAspectRatio="none"
    >
      <Path
        fill="#FFFFFF"
        d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,224C672,245,768,267,864,250.7C960,235,1056,181,1152,165.3C1248,149,1344,171,1392,181.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
      />
    </Svg>
  </View>
);

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      console.log('Attempting login to:', `${API_URL}/auth/login`);
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      console.log('Server Response:', response.data);

      const { token, user } = response.data;
      
      if (!token) {
        throw new Error('Server returned login success but no token!');
      }

      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      Alert.alert('Success', `Welcome back, ${user.name || 'User'}!`);
      
      if (user.role === 'ADMIN') {
        router.replace('/dashboard/admin');
      } else if (user.role === 'OWNER') {
        router.replace('/dashboard/owner');
      } else {
        router.replace('/dashboard/user');
      }

    } catch (error) {
      console.error('Login Error Details:', error);
      let errorMessage = 'Something went wrong.';
      if (error.response) {
        errorMessage = error.response.data?.message || 'Server Error';
      } else if (error.message) {
        errorMessage = error.message;
      }
      Alert.alert('Login Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <WaveHeader />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 z-10"
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }} 
          className="px-6"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Spacing for Header */}
          <View style={{ marginTop: HEADER_HEIGHT - 60 }} className="mb-8">
            <Text className="text-3xl font-bold text-black">Sign In</Text>
            <View className="h-1 w-16 bg-slate-800 mt-2 rounded-full" />
          </View>

          {/* Form */}
          <View className="space-y-6">
            {/* Email */}
            <View>
              <Text className="text-gray-700 font-medium mb-2 ml-1">Email</Text>
              <View className="flex-row items-center border border-gray-300 rounded-xl px-4 h-12 bg-gray-50 focus:border-slate-800 focus:bg-white">
                <MaterialCommunityIcons name="email-outline" size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholder="name@example.com"
                  placeholderTextColor="#94a3b8"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* Password */}
            <View>
              <Text className="text-gray-700 font-medium mb-2 ml-1">Password</Text>
              <View className="flex-row items-center border border-gray-300 rounded-xl px-4 h-12 bg-gray-50 focus:border-slate-800 focus:bg-white">
                <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholder="Enter your password"
                  placeholderTextColor="#94a3b8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={secureTextEntry}
                />
                <TouchableOpacity onPress={() => setSecureTextEntry(!secureTextEntry)}>
                  <MaterialCommunityIcons name={secureTextEntry ? "eye-off-outline" : "eye-outline"} size={20} color="#64748b" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Options */}
            <View className="flex-row justify-between items-center mt-2">
               <View className="flex-row items-center">
                  {/* Custom Checkbox Placeholder since we removed Paper */}
                  <TouchableOpacity className="w-5 h-5 border border-slate-800 rounded mr-2 justify-center items-center">
                      {/* Logic for checkbox verify later if needed, mostly visual for now */}
                  </TouchableOpacity>
                  <Text className="text-gray-600">Remember me</Text>
               </View>
               <TouchableOpacity>
                 <Text className="text-slate-800 font-bold">Forgot Password?</Text>
               </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity 
              onPress={handleLogin}
              disabled={loading}
              className={`bg-slate-800 rounded-xl py-4 mt-6 shadow-md ${loading ? 'opacity-70' : ''}`}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-center font-bold text-lg tracking-wider">LOGIN</Text>
              )}
            </TouchableOpacity>

            {/* Social Login */}
            <View className="mt-8 items-center">
               <View className="flex-row items-center w-full mb-6">
                  <View className="h-[1px] bg-gray-300 flex-1" />
                  <Text className="mx-4 text-gray-400">Or continue with</Text>
                  <View className="h-[1px] bg-gray-300 flex-1" />
               </View>
               <View className="flex-row space-x-6 gap-6">
                 <TouchableOpacity className="w-14 h-14 bg-white border border-gray-200 rounded-full justify-center items-center shadow-sm">
                    <MaterialCommunityIcons name="apple" size={28} color="black" />
                 </TouchableOpacity>
                 <TouchableOpacity className="w-14 h-14 bg-white border border-gray-200 rounded-full justify-center items-center shadow-sm">
                    <MaterialCommunityIcons name="google" size={28} color="#DB4437" />
                 </TouchableOpacity>
               </View>
            </View>

            {/* Footer */}
            <View className="flex-row justify-center mt-8 mb-4">
              <Text className="text-gray-600">Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/register')}>
                <Text className="text-slate-800 font-bold">Sign Up</Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
