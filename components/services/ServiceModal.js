import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function ServiceModal({ visible, onClose, onSubmit, initialData, loading }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('kg');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('24');
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setPrice(initialData.price_per_unit?.toString() || '');
      setUnit(initialData.unit || 'kg');
      setDescription(initialData.description || '');
      setDuration(initialData.estimated_duration_hours?.toString() || '24');
      setImage(initialData.image_url || null);
    } else {
      resetForm();
    }
  }, [initialData, visible]);

  const resetForm = () => {
    setName('');
    setPrice('');
    setUnit('kg');
    setDescription('');
    setDuration('24');
    setImage(null);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSubmit = () => {
    if (!name || !price) {
      Alert.alert("Missing Fields", "Name and Price are required.");
      return;
    }
    
    const cleanPrice = parseFloat(price.replace(',', '.'));
    if (isNaN(cleanPrice)) {
       Alert.alert("Invalid Price", "Enter a valid number.");
       return;
    }

    const payload = {
      name,
      price_per_unit: cleanPrice,
      unit,
      description,
      estimated_duration_hours: parseInt(duration) || 24,
      image_url: image
    };

    onSubmit(payload);
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/60 justify-end">
        <View className="bg-white rounded-t-[30px] w-full p-6 h-[85%] shadow-2xl">
          <View className="flex-row justify-between items-center mb-6 border-b border-slate-100 pb-4">
            <Text className="text-xl font-bold text-slate-900">
              {initialData ? 'Edit Service' : 'New Service'}
            </Text>
            <TouchableOpacity onPress={onClose} className="bg-slate-100 p-2 rounded-full">
              <MaterialCommunityIcons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <View className="items-center mb-6">
              <TouchableOpacity onPress={pickImage} className="relative">
                {image ? (
                  <Image source={{ uri: image }} className="w-28 h-28 rounded-2xl" />
                ) : (
                  <View className="w-28 h-28 bg-slate-100 rounded-2xl items-center justify-center border-2 border-dashed border-slate-300">
                    <MaterialCommunityIcons name="camera-plus-outline" size={30} color="#94a3b8" />
                    <Text className="text-xs text-slate-400 mt-2">Add Photo</Text>
                  </View>
                )}
                <View className="absolute -bottom-2 -right-2 bg-slate-900 p-2 rounded-full border-2 border-white">
                  <MaterialCommunityIcons name="pencil" size={14} color="white" />
                </View>
              </TouchableOpacity>
            </View>

            <View className="space-y-4">
              <View>
                <Text className="text-slate-600 font-medium mb-2 ml-1 text-sm">Service Name</Text>
                <TextInput
                  className="border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-900"
                  placeholder="e.g. Wash & Fold"
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View>
                <Text className="text-slate-600 font-medium mb-2 ml-1 text-sm">Description</Text>
                <TextInput
                  className="border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-900 h-24"
                  placeholder="Service details..."
                  multiline
                  textAlignVertical="top"
                  value={description}
                  onChangeText={setDescription}
                />
              </View>

              <View className="flex-row space-x-3">
                <View className="flex-1">
                  <Text className="text-slate-600 font-medium mb-2 ml-1 text-sm">Price (Rp)</Text>
                  <TextInput
                    className="border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-900"
                    placeholder="10000"
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-1/3">
                  <Text className="text-slate-600 font-medium mb-2 ml-1 text-sm">Unit</Text>
                  <TextInput
                    className="border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-900"
                    placeholder="kg"
                    value={unit}
                    onChangeText={setUnit}
                  />
                </View>
              </View>

              <View>
                <Text className="text-slate-600 font-medium mb-2 ml-1 text-sm">Duration (Hours)</Text>
                <TextInput
                  className="border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-900"
                  placeholder="24"
                  value={duration}
                  onChangeText={setDuration}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <TouchableOpacity 
              onPress={handleSubmit}
              disabled={loading}
              className={`bg-slate-900 rounded-xl py-4 mt-8 shadow-md flex-row justify-center items-center ${loading ? 'opacity-80' : ''}`}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialCommunityIcons name={initialData ? "content-save-edit" : "check-circle"} size={20} color="white" className="mr-2" />
                  <Text className="text-white font-bold text-lg">{initialData ? 'Update Service' : 'Save Service'}</Text>
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}