'use client';

import { motion } from 'framer-motion';
import {
  HardDrive,
  File,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

interface StorageData {
  storageUsed: number;
  storageLimit: number;
  totalFiles: number;
  byCategory: Array<{ category: string; count: number; size: number }>;
}

interface StorageOverviewProps {
  data: StorageData;
  isLoading?: boolean;
}

export default function StorageOverview({ data, isLoading }: StorageOverviewProps) {
  const percentage = data?.storageLimit > 0
    ? Math.round((data.storageUsed / data.storageLimit) * 100)
    : 0;

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const stats = [
    {
      label: 'Storage Used',
      value: formatBytes(data?.storageUsed || 0),
      icon: HardDrive,
      color: 'from-blue-500 to-cyan-500',
      bg: 'bg-blue-50 dark:bg-blue-500/10',
      textColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Total Files',
      value: data?.totalFiles?.toLocaleString() || '0',
      icon: File,
      color: 'from-purple-500 to-pink-500',
      bg: 'bg-purple-50 dark:bg-purple-500/10',
      textColor: 'text-purple-600 dark:text-purple-400',
    },
    {
      label: 'Usage',
      value: `${percentage}%`,
      icon: TrendingUp,
      color: percentage > 80 ? 'from-red-500 to-orange-500' : 'from-green-500 to-emerald-500',
      bg: percentage > 80
        ? 'bg-red-50 dark:bg-red-500/10'
        : 'bg-green-50 dark:bg-green-500/10',
      textColor: percentage > 80
        ? 'text-red-600 dark:text-red-400'
        : 'text-green-600 dark:text-green-400',
    },
    {
      label: 'Status',
      value: percentage > 80 ? 'Almost Full' : percentage > 60 ? 'Moderate' : 'Healthy',
      icon: percentage > 80 ? AlertTriangle : CheckCircle2,
      color: percentage > 80 ? 'from-red-500 to-orange-500' : 'from-green-500 to-emerald-500',
      bg: percentage > 80
        ? 'bg-red-50 dark:bg-red-500/10'
        : 'bg-green-50 dark:bg-green-500/10',
      textColor: percentage > 80
        ? 'text-red-600 dark:text-red-400'
        : 'text-green-600 dark:text-green-400',
    },
  ];

  const colors = [
    'from-blue-500 to-cyan-500',
    'from-purple-500 to-pink-500',
    'from-green-500 to-emerald-500',
    'from-orange-500 to-red-500',
    'from-yellow-500 to-amber-500',
    'from-indigo-500 to-violet-500',
    'from-teal-500 to-cyan-500',
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 animate-pulse">
            <div className="space-y-3">
              <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
              <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 group hover:shadow-lg transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.textColor}`} />
              </div>
            </div>
            {stat.label === 'Storage Used' && (
              <div className="mt-4">
                <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    className={`h-full rounded-full bg-gradient-to-r ${stat.color}`}
                  />
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 mb-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Storage Distribution
        </h3>
        <div className="space-y-3">
          {data?.byCategory?.map((cat, index) => {
            const catPercentage = data.storageLimit > 0
              ? Math.round((cat.size / data.storageLimit) * 100)
              : 0;
            return (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="capitalize text-gray-600 dark:text-gray-400">
                    {cat.category}
                  </span>
                  <span className="text-gray-900 dark:text-white font-medium">
                    {formatBytes(cat.size)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${catPercentage}%` }}
                    transition={{ duration: 1, delay: index * 0.1, ease: 'easeOut' }}
                    className={`h-full rounded-full bg-gradient-to-r ${colors[index % colors.length]}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

