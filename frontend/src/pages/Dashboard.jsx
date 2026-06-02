import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import KPICards from '../components/Dashboard/KPICards';
import RevenueChart from '../components/Dashboard/RevenueChart';
import DemandChart from '../components/Dashboard/DemandChart';
import HeatmapChart from '../components/Dashboard/HeatmapChart';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { useApp } from '../context/AppContext';
import { API_ENDPOINTS } from '../utils/constants';
import axios from 'axios';

const Dashboard = () => {
  const { loading, setLoading, showToast } = useApp();
  const [summary, setSummary] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState(null);
  const [demandData, setDemandData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
      
      const [summaryRes, revenueRes] = await Promise.all([
        axios.get(`${baseURL}${API_ENDPOINTS.DASHBOARD.SUMMARY}`),
        axios.get(`${baseURL}${API_ENDPOINTS.DASHBOARD.REVENUE_TREND}?days=30`),
      ]);
      
      setSummary(summaryRes.data);
      setRevenueTrend(revenueRes.data);
      
      // Mock demand data (in production, fetch from API)
      setDemandData([
        { date: '2024-01-01', quantity_sold: 450, price: 99 },
        { date: '2024-01-02', quantity_sold: 520, price: 99 },
        { date: '2024-01-03', quantity_sold: 580, price: 99 },
        { date: '2024-01-04', quantity_sold: 610, price: 99 },
        { date: '2024-01-05', quantity_sold: 720, price: 99 },
        { date: '2024-01-06', quantity_sold: 680, price: 99 },
        { date: '2024-01-07', quantity_sold: 490, price: 99 },
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !summary) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Real-time revenue optimization insights</p>
      </div>

      <KPICards data={summary} />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart data={revenueTrend} />
        <DemandChart data={demandData} />
      </div>

      <div className="mt-6">
        <HeatmapChart />
      </div>
    </motion.div>
  );
};

export default Dashboard;