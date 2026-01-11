import { useState, useCallback } from 'react';
import axios from 'axios';
import { Alert } from 'react-native';

const API_URL = 'http://192.168.1.5:3000';

export const useServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchServices = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await axios.get(`${API_URL}/services?t=${new Date().getTime()}`);
      setServices(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const createService = async (data) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/services`, data);
      await fetchServices();
      Alert.alert('Success', 'Service created successfully');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to create service';
      Alert.alert('Error', msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateService = async (id, data) => {
    setLoading(true);
    try {
      await axios.put(`${API_URL}/services/${id}`, data);
      await fetchServices();
      Alert.alert('Success', 'Service updated successfully');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update service';
      Alert.alert('Error', msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteService = async (id) => {
    try {
      const response = await axios.delete(`${API_URL}/services/${id}`);
      await fetchServices();
      
      if (response.data.message.includes('archived')) {
        Alert.alert("Archived", "Service has history, so it was archived instead of deleted.");
      } else {
        Alert.alert("Deleted", "Service has been removed.");
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to delete service';
      Alert.alert("Error", msg);
    }
  };

  return {
    services,
    loading,
    refreshing,
    fetchServices,
    createService,
    updateService,
    deleteService
  };
};