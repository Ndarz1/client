import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import "../../../../global.css";

const API_URL = 'http://192.168.1.5:3000';

export default function OrderDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  
  // Review Modal State
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Payment Modal State
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('TRANSFER');
  const [paymentProof, setPaymentProof] = useState(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const userString = await AsyncStorage.getItem('user');
      if (userString) setUser(JSON.parse(userString));

      const response = await axios.get(`${API_URL}/orders/user/${JSON.parse(userString).id}`);
      const foundOrder = response.data.find(o => o.id === parseInt(id));
      setOrder(foundOrder);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  const pickPaymentProof = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.5,
    });

    if (!result.canceled) {
        setPaymentProof(result.assets[0]);
    }
  };

  const handlePayment = async () => {
    if (paymentMethod === 'TRANSFER' && !paymentProof) {
        return Alert.alert('Error', 'Please upload payment proof for transfer/e-wallet');
    }

    setSubmittingPayment(true);
    const formData = new FormData();
    formData.append('orderId', order.id);
    formData.append('amount', order.totalPrice);
    formData.append('method', paymentMethod);
    
    if (paymentProof) {
        formData.append('proof', {
            uri: paymentProof.uri,
            name: 'proof.jpg',
            type: 'image/jpeg',
        });
    }

    try {
        await axios.post(`${API_URL}/payments`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        Alert.alert('Success', 'Payment submitted successfully!');
        setPaymentModalVisible(false);
        fetchOrder(); // Refresh data
    } catch (error) {
        Alert.alert('Error', 'Failed to submit payment');
    } finally {
        setSubmittingPayment(false);
    }
  };

  const submitReview = async () => {
    if (!rating) return;
    setSubmittingReview(true);
    try {
      await axios.post(`${API_URL}/reviews`, {
        orderId: order.id,
        userId: user.id,
        rating,
        comment
      });
      Alert.alert('Success', 'Thank you for your review!');
      setReviewModalVisible(false);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const getStatusSteps = () => {
    const steps = [
      { status: 'PENDING', label: 'Order Received', icon: 'clock-outline' },
      { status: 'CONFIRMED', label: 'Confirmed', icon: 'check-circle-outline' },
      { status: 'PICKED_UP', label: 'Picked Up', icon: 'truck-delivery-outline' },
      { status: 'WASHING', label: 'Washing', icon: 'water-outline' },
      { status: 'IRONING', label: 'Ironing', icon: 'iron-outline' },
      { status: 'READY_FOR_DELIVERY', label: 'Ready', icon: 'package-variant-closed' },
      { status: 'COMPLETED', label: 'Delivered', icon: 'flag-checkered' },
    ];
    
    const currentIndex = steps.findIndex(s => s.status === order.status);
    return { steps, currentIndex };
  };

  if (loading) return <View className="flex-1 justify-center items-center bg-slate-50"><ActivityIndicator size="large" color="#1e293b" /></View>;
  if (!order) return <View className="flex-1 justify-center items-center bg-slate-50"><Text>Order not found</Text></View>;

  const { steps, currentIndex } = getStatusSteps();

  return (
    <View className="flex-1 bg-slate-50">
      <View className="pt-12 pb-4 px-4 bg-white shadow-sm flex-row items-center border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-4 p-2 bg-slate-50 rounded-full">
           <MaterialCommunityIcons name="arrow-left" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900 font-serif">Order Details</Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        {/* Order Status Info */}
        <View className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-6">
            <View className="flex-row justify-between items-center mb-6">
                <View>
                    <Text className="text-slate-400 text-xs font-bold uppercase tracking-widest">Status</Text>
                    <Text className="text-2xl font-bold text-slate-900 mt-1">{order.status}</Text>
                </View>
                <View className="w-12 h-12 bg-slate-100 rounded-2xl items-center justify-center">
                    <MaterialCommunityIcons name="clipboard-text" size={24} color="#1e293b" />
                </View>
            </View>

            {/* Tracking Timeline */}
            <View className="mt-4">
                {steps.map((step, idx) => {
                  const isCompleted = idx <= currentIndex;
                  const isCurrent = idx === currentIndex;
                  return (
                    <View key={idx} className="flex-row items-start">
                        <View className="items-center mr-4">
                            <View className={`w-8 h-8 rounded-full items-center justify-center ${isCompleted ? 'bg-slate-900' : 'bg-slate-100'}`}>
                                <MaterialCommunityIcons name={step.icon} size={16} color={isCompleted ? 'white' : '#94a3b8'} />
                            </View>
                            {idx < steps.length - 1 && (
                                <View className={`w-0.5 h-10 ${idx < currentIndex ? 'bg-slate-900' : 'bg-slate-100'}`} />
                            )}
                        </View>
                        <View className="pt-1">
                            <Text className={`font-bold ${isCurrent ? 'text-slate-900' : isCompleted ? 'text-slate-600' : 'text-slate-400'}`}>
                                {step.label}
                            </Text>
                        </View>
                    </View>
                  );
                })}
            </View>
        </View>

        {/* Payment Card */}
        <View className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-6">
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-slate-800 text-lg font-bold">Payment Status</Text>
                <View className={`px-3 py-1 rounded-full ${order.paymentStatus === 'PAID' ? 'bg-green-100' : 'bg-red-100'}`}>
                    <Text className={`text-xs font-bold ${order.paymentStatus === 'PAID' ? 'text-green-700' : 'text-red-700'}`}>
                        {order.paymentStatus}
                    </Text>
                </View>
            </View>
            
            {order.paymentStatus !== 'PAID' && (
                <TouchableOpacity 
                    onPress={() => setPaymentModalVisible(true)}
                    className="bg-blue-600 rounded-2xl py-4 items-center"
                >
                    <Text className="text-white font-bold">Pay Now</Text>
                </TouchableOpacity>
            )}

            {order.paymentStatus === 'PAID' && (
                <View className="bg-slate-50 p-4 rounded-2xl flex-row items-center">
                    <MaterialCommunityIcons name="check-decagram" size={20} color="#059669" />
                    <Text className="text-slate-600 ml-2">Verified via {order.paymentMethod}</Text>
                </View>
            )}
        </View>

        {/* Order Items */}
        <View className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-6">
            <Text className="text-slate-800 text-lg font-bold mb-4">Ordered Items</Text>
            {order.items.map((item, idx) => (
                <View key={idx} className="flex-row justify-between items-center mb-3">
                    <View>
                        <Text className="text-slate-900 font-medium">{item.service.name}</Text>
                        <Text className="text-slate-400 text-xs">{item.quantity} {item.service.unit}</Text>
                    </View>
                    <Text className="text-slate-900 font-bold">Rp {(item.quantity * item.price).toLocaleString()}</Text>
                </View>
            ))}
            <View className="h-[1px] bg-slate-100 w-full my-4" />
            <View className="flex-row justify-between items-center">
                <Text className="text-slate-500 font-medium">Total Amount</Text>
                <Text className="text-2xl font-bold text-slate-900">Rp {parseFloat(order.totalPrice).toLocaleString()}</Text>
            </View>
        </View>

        {/* Action Button: Review */}
        {order.status === 'COMPLETED' && (
            <TouchableOpacity 
                onPress={() => setReviewModalVisible(true)}
                className="bg-slate-900 rounded-2xl py-4 items-center shadow-lg shadow-slate-300"
            >
                <Text className="text-white font-bold text-lg">Leave a Review</Text>
            </TouchableOpacity>
        )}
      </ScrollView>

      {/* Payment Modal */}
      <Modal visible={paymentModalVisible} transparent animationType="slide">
          <View className="flex-1 bg-black/60 justify-end">
              <View className="bg-white rounded-t-[32px] p-6">
                  <View className="items-center mb-6">
                      <View className="w-12 h-1.5 bg-slate-200 rounded-full" />
                  </View>
                  <Text className="text-2xl font-bold text-slate-900 mb-4">Payment</Text>
                  
                  <Text className="text-slate-500 mb-4">Choose Payment Method:</Text>
                  <View className="flex-row space-x-2 mb-6">
                      {['CASH', 'TRANSFER', 'E_WALLET'].map(m => (
                          <TouchableOpacity 
                            key={m} 
                            onPress={() => setPaymentMethod(m)}
                            className={`flex-1 py-3 border rounded-xl items-center ${paymentMethod === m ? 'bg-slate-900 border-slate-900' : 'bg-white border-slate-200'}`}
                          >
                              <Text className={`font-bold text-xs ${paymentMethod === m ? 'text-white' : 'text-slate-600'}`}>{m}</Text>
                          </TouchableOpacity>
                      ))}
                  </View>

                  {(paymentMethod !== 'CASH') && (
                      <View className="mb-6">
                          <Text className="text-slate-500 mb-2">Upload Proof:</Text>
                          <TouchableOpacity 
                            onPress={pickPaymentProof}
                            className="bg-slate-100 h-32 rounded-2xl items-center justify-center border-2 border-dashed border-slate-300 overflow-hidden"
                          >
                            {paymentProof ? (
                                <Image source={{ uri: paymentProof.uri }} className="w-full h-full" />
                            ) : (
                                <MaterialCommunityIcons name="camera-plus" size={32} color="#94a3b8" />
                            )}
                          </TouchableOpacity>
                      </View>
                  )}

                  <TouchableOpacity 
                    onPress={handlePayment}
                    disabled={submittingPayment}
                    className="bg-slate-900 rounded-2xl py-4 items-center"
                  >
                    {submittingPayment ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Send Payment</Text>}
                  </TouchableOpacity>
                  
                  <TouchableOpacity onPress={() => setPaymentModalVisible(false)} className="mt-4 items-center">
                    <Text className="text-slate-400 text-sm">Cancel</Text>
                  </TouchableOpacity>
              </View>
          </View>
      </Modal>

      {/* Review Modal */}
      <Modal visible={reviewModalVisible} transparent animationType="slide">
          <View className="flex-1 bg-black/60 justify-end">
              <View className="bg-white rounded-t-[32px] p-6">
                  <View className="items-center mb-6">
                      <View className="w-12 h-1.5 bg-slate-200 rounded-full" />
                  </View>
                  <Text className="text-2xl font-bold text-slate-900 mb-6 font-serif">How was your laundry?</Text>
                  
                  <View className="flex-row justify-center space-x-4 mb-8">
                      {[1,2,3,4,5].map(star => (
                        <TouchableOpacity key={star} onPress={() => setRating(star)}>
                           <MaterialCommunityIcons 
                              name={star <= rating ? "star" : "star-outline"} 
                              size={40} 
                              color={star <= rating ? "#fbbf24" : "#e2e8f0"} 
                            />
                        </TouchableOpacity>
                      ))}
                  </View>

                  <TextInput
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 text-base h-32 mb-8"
                    placeholder="Tell us more about the service..."
                    multiline
                    textAlignVertical="top"
                    value={comment}
                    onChangeText={setComment}
                  />

                  <TouchableOpacity 
                    onPress={submitReview}
                    disabled={submittingReview}
                    className={`bg-slate-900 rounded-2xl py-4 items-center ${submittingReview ? 'opacity-50' : ''}`}
                  >
                    {submittingReview ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Submit Review</Text>}
                  </TouchableOpacity>
                  
                  <TouchableOpacity onPress={() => setReviewModalVisible(false)} className="mt-4 p-2 items-center">
                    <Text className="text-slate-400">Later</Text>
                  </TouchableOpacity>
              </View>
          </View>
      </Modal>
    </View>
  );
}
