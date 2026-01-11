import React from 'react';
import { View, Text, TouchableOpacity, Image, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ServiceCard({ service, onEdit, onDelete }) {
  
  const handleMenu = () => {
    Alert.alert(
      "Manage Service",
      `Action for ${service.name}`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Edit", onPress: () => onEdit(service) },
        { text: "Delete", style: "destructive", onPress: () => onDelete(service.id) }
      ]
    );
  };

  return (
    <View className="bg-white p-4 rounded-2xl flex-row shadow-sm shadow-slate-200 border border-slate-100 mb-4">
      {service.image_url ? (
        <Image 
          source={{ uri: service.image_url }} 
          className="w-20 h-20 rounded-xl bg-slate-100 mr-4"
          resizeMode="cover"
        />
      ) : (
        <View className="w-20 h-20 rounded-xl bg-slate-100 items-center justify-center mr-4">
          <MaterialCommunityIcons name="image-off-outline" size={24} color="#cbd5e1" />
        </View>
      )}
      
      <View className="flex-1 justify-between py-1">
        <View>
          <View className="flex-row justify-between items-start">
            <Text className="text-slate-800 text-lg font-bold flex-1 mr-2" numberOfLines={1}>
              {service.name}
            </Text>
            <TouchableOpacity onPress={handleMenu} className="p-1 -mt-2 -mr-2">
              <MaterialCommunityIcons name="dots-horizontal" size={24} color="#94a3b8" />
            </TouchableOpacity>
          </View>
          <Text className="text-slate-500 text-xs leading-4 mt-1" numberOfLines={2}>
            {service.description || 'No description.'}
          </Text>
        </View>
        
        <View className="flex-row justify-between items-end mt-2">
          <View className="flex-row items-center space-x-2">
            <View className="bg-slate-100 px-2 py-0.5 rounded text-xs">
              <Text className="text-[10px] text-slate-500">{service.estimated_duration_hours}h</Text>
            </View>
            <Text className="text-slate-400 text-xs">per {service.unit}</Text>
          </View>
          <Text className="text-emerald-600 font-bold text-base">
            Rp {(Number(service.price_per_unit) || 0).toLocaleString('id-ID')}
          </Text>
        </View>
      </View>
    </View>
  );
}