import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Dimensions, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import axios from 'axios';
import "../global.css";

// --- KONFIGURASI ---
// Ganti dengan IP Address laptop/server Anda
const API_URL = 'http://192.168.1.5:3000'; 

// Ambil dimensi layar
const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = height * 0.30; // Sedikit lebih pendek dari login (30%) karena form register lebih panjang

// --- KOMPONEN HEADER ---
const WaveHeader = () => (
  <View className="absolute top-0 w-full z-0" style={{ height: HEADER_HEIGHT }}>
    <View className="flex-1 bg-slate-800 overflow-hidden relative">
       <MaterialCommunityIcons name="account-plus" size={width * 0.5} color="rgba(255,255,255,0.1)" style={{position:'absolute', top: -30, right: -50}} />
       <MaterialCommunityIcons name="water" size={width * 0.4} color="rgba(255,255,255,0.05)" style={{position:'absolute', top: 50, left: -50}} />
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

// --- KOMPONEN UTAMA ---
export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('USER');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill all required fields (Name, Email, Password)');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/register`, {
        name,
        email,
        phone,
        address,
        password,
        role,
      });

      Alert.alert('Success', 'Account created! Please login.');
      router.back(); // Kembali ke halaman Login
    } catch (error) {
      console.error(error);
      Alert.alert('Error', error.response?.data?.message || 'Registration failed');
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
          
          <View style={{ marginTop: HEADER_HEIGHT - 80 }} className="mb-6">
            <Text className="text-3xl font-bold text-black">Join Lave</Text>
            <Text className="text-gray-600 mt-1 text-sm">Create your exclusive account</Text>
            <View className="h-1 w-16 bg-slate-800 mt-2 rounded-full" />
          </View>

          <View className="space-y-4">
            
            {/* Full Name */}
            <View>
              <Text className="text-gray-700 font-medium mb-1 ml-1 text-sm">Full Name</Text>
              <View className="flex-row items-center border border-gray-300 rounded-xl px-4 h-12 bg-gray-50 focus:border-slate-800 focus:bg-white">
                <MaterialCommunityIcons name="account-outline" size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholder="John Doe"
                  placeholderTextColor="#94a3b8"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            {/* Email */}
            <View>
              <Text className="text-gray-700 font-medium mb-1 ml-1 text-sm">Email</Text>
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

            {/* Phone */}
            <View>
              <Text className="text-gray-700 font-medium mb-1 ml-1 text-sm">Phone Number</Text>
              <View className="flex-row items-center border border-gray-300 rounded-xl px-4 h-12 bg-gray-50 focus:border-slate-800 focus:bg-white">
                <MaterialCommunityIcons name="phone-outline" size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholder="+62 812..."
                  placeholderTextColor="#94a3b8"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            {/* Address */}
            <View>
              <Text className="text-gray-700 font-medium mb-1 ml-1 text-sm">Address</Text>
              <View className="flex-row items-start border border-gray-300 rounded-xl px-4 py-3 bg-gray-50 focus:border-slate-800 focus:bg-white h-20">
                <MaterialCommunityIcons name="map-marker-outline" size={20} color="#64748b" style={{ marginTop: 2 }} />
                <TextInput
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholder="Street name, City..."
                  placeholderTextColor="#94a3b8"
                  value={address}
                  onChangeText={setAddress}
                  multiline
                  textAlignVertical="top"
                />
              </View>
            </View>

            {/* Password */}
            <View>
              <Text className="text-gray-700 font-medium mb-1 ml-1 text-sm">Password</Text>
              <View className="flex-row items-center border border-gray-300 rounded-xl px-4 h-12 bg-gray-50 focus:border-slate-800 focus:bg-white">
                <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-base text-gray-900"
                  placeholder="Create a password"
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

            {/* Role Selection */}
            <View className="mt-2 mb-4">
              <Text className="text-gray-700 font-medium mb-2 ml-1 text-sm">I am a:</Text>
              <View className="flex-row gap-4">
                <TouchableOpacity 
                  onPress={() => setRole('USER')} 
                  className={`flex-1 flex-row items-center justify-center p-3 rounded-xl border ${role === 'USER' ? 'bg-indigo-50 border-slate-800' : 'bg-gray-50 border-gray-200'}`}
                >
                  <View className={`w-4 h-4 rounded-full border mr-2 flex items-center justify-center ${role === 'USER' ? 'border-slate-800' : 'border-gray-400'}`}>
                    {role === 'USER' && <View className="w-2 h-2 rounded-full bg-slate-800" />}
                  </View>
                  <Text className={`font-medium ${role === 'USER' ? 'text-slate-800' : 'text-gray-500'}`}>Customer</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={() => setRole('OWNER')} 
                  className={`flex-1 flex-row items-center justify-center p-3 rounded-xl border ${role === 'OWNER' ? 'bg-indigo-50 border-slate-800' : 'bg-gray-50 border-gray-200'}`}
                >
                  <View className={`w-4 h-4 rounded-full border mr-2 flex items-center justify-center ${role === 'OWNER' ? 'border-slate-800' : 'border-gray-400'}`}>
                    {role === 'OWNER' && <View className="w-2 h-2 rounded-full bg-slate-800" />}
                  </View>
                  <Text className={`font-medium ${role === 'OWNER' ? 'text-slate-800' : 'text-gray-500'}`}>Business Owner</Text>
                </TouchableOpacity>
              </View>
            </View>

          </View>

          {/* Buttons */}
          <View className="mt-2">
            <TouchableOpacity 
              onPress={handleRegister}
              disabled={loading}
              className={`bg-slate-800 rounded-xl py-4 mb-4 shadow-md shadow-gray-400 ${loading ? 'opacity-70' : ''}`}
            >
               {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-center font-bold text-lg tracking-wider">SIGN UP</Text>
              )}
            </TouchableOpacity>

            <View className="flex-row justify-center pb-4">
              <Text className="text-gray-600">Already have an account? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-slate-800 font-bold">Log In</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}