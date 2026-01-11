import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useServices } from '../../../hooks/useServices';
import ServiceCard from '../../../components/services/ServiceCard';
import ServiceModal from '../../../components/services/ServiceModal';
import "../../../global.css";

export default function OwnerDashboard() {
  const router = useRouter();
  
  const { 
    services, 
    loading, 
    refreshing, 
    fetchServices, 
    createService, 
    updateService, 
    deleteService 
  } = useServices();

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    router.replace('/');
  };

  const handleOpenCreate = () => {
    setSelectedService(null);
    setModalVisible(true);
  };

  const handleOpenEdit = (service) => {
    setSelectedService(service);
    setModalVisible(true);
  };

  const handleFormSubmit = async (data) => {
    let success = false;
    if (selectedService) {
      success = await updateService(selectedService.id, data);
    } else {
      success = await createService(data);
    }

    if (success) {
      setModalVisible(false);
    }
  };

  const handleDeleteConfirm = (id) => {
    Alert.alert(
        "Delete Service",
        "Are you sure?",
        [
            { text: "Cancel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: () => deleteService(id) }
        ]
    );
  };

  const renderServiceItem = ({ item }) => (
    <ServiceCard 
      service={item} 
      onEdit={handleOpenEdit} 
      onDelete={() => handleDeleteConfirm(item.id)} 
    />
  );

  const ListHeader = () => (
    <View className="mb-4 flex-row items-center justify-between">
       <Text className="text-slate-800 text-lg font-bold tracking-tight">Services List</Text>
       <TouchableOpacity onPress={fetchServices} disabled={refreshing}>
          {refreshing ? (
             <ActivityIndicator size="small" color="#64748b" />
          ) : (
             <MaterialCommunityIcons name="refresh" size={20} color="#64748b" />
          )}
       </TouchableOpacity>
    </View>
  );

  const EmptyList = () => (
    <View className="items-center justify-center py-20 opacity-50">
       <MaterialCommunityIcons name="tag-outline" size={64} color="#cbd5e1" />
       <Text className="text-gray-400 mt-4 text-center">No services available yet.</Text>
       <Text className="text-gray-400 text-center">Tap + to add one.</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-slate-50">
      
      <View className="pt-12 pb-6 px-6 bg-slate-900 shadow-lg z-10 rounded-b-[30px]">
        <View className="flex-row justify-between items-center">
            <View>
                <Text className="text-gray-400 text-xs font-medium uppercase tracking-widest mb-1">Owner Area</Text>
                <Text className="text-white text-2xl font-serif font-bold tracking-wide">Management</Text>
            </View>
            <TouchableOpacity 
                onPress={handleLogout}
                className="w-10 h-10 bg-slate-800 rounded-full items-center justify-center border border-slate-700"
            >
                <MaterialCommunityIcons name="logout" size={20} color="#94a3b8" />
            </TouchableOpacity>
        </View>

        <View className="flex-row mt-6 space-x-4">
             <View className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 flex-1">
                 <Text className="text-slate-400 text-xs text-center">Active Services</Text>
                 <Text className="text-white text-lg font-bold text-center mt-1">{services.length}</Text>
             </View>
             <View className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 flex-1">
                 <Text className="text-slate-400 text-xs text-center">Pending Orders</Text>
                 <Text className="text-emerald-400 text-lg font-bold text-center mt-1">-</Text>
             </View>
        </View>
      </View>

      <View className="flex-1 px-6 pt-6">
        <FlatList
          data={services}
          extraData={services}
          renderItem={renderServiceItem}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshing={refreshing}
          onRefresh={fetchServices}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={EmptyList}
        />
      </View>

      <TouchableOpacity 
        onPress={handleOpenCreate}
        className="absolute bottom-8 right-6 w-14 h-14 bg-slate-900 rounded-full items-center justify-center shadow-lg shadow-slate-400 z-50"
      >
        <MaterialCommunityIcons name="plus" size={28} color="white" />
      </TouchableOpacity>

      <ServiceModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleFormSubmit}
        initialData={selectedService}
        loading={loading}
      />

    </View>
  );
}