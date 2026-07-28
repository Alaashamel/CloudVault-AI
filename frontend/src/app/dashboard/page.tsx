'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/auth.store';
import StorageOverview from '@/components/dashboard/storage-overview';
import {
  File,
  Folder,
  Clock,
  Star,
  Upload,
  Download,
  TrendingUp,
  ArrowUpRight,
  MoreHorizontal,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, fetchProfile } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProfile().finally(() => setIsLoading(false));
  }, [fetchProfile]);

  const quickActions = [
    {
      icon: Upload,
      label: 'Upload Files',
      href: '/upload',
      color: 'from-blue-500 to-cyan-500',
      bg: 'bg-blue-50 dark:bg-blue-500/10',
    },
    {
      icon: Folder,
      label: 'Create Folder',
      href: '/files',
      color: 'from-purple-500 to-pink-500',
      bg: 'bg-purple-50 dark:bg-purple-500/10',
    },
    {
      icon: Star,
      label: 'Starred Files',
      href: '/favorites',
      color: 'from-yellow-500 to-orange-500',
      bg: 'bg-yellow-50 dark:bg-yellow-500/10',
    },
    {
      icon: TrendingUp,
      label: 'Analytics',
      href: '/analytics',
      color: 'from-green-500 to-emerald-500',
      bg: 'bg-green-50 dark:bg-green-500/10',
    },
  ];

  const recentActivity = [
    { action: 'Uploaded', file: 'project-proposal.pdf', time: '2 min ago', size: '2.4 MB' },
    { action: 'Modified', file: 'design-mockup.png', time: '15 min ago', size: '5.1 MB' },
    { action: 'Created', file: 'New Folder', time: '1 hour ago', size: '--' },
    { action: 'Deleted', file: 'old-backup.zip', time: '2 hours ago', size: '1.2 GB' },
    { action: 'Starred', file: 'portfolio.pdf', time: '3 hours ago', size: '8.7 MB' },
  ];

  const storageData = {
    storageUsed: user?.storageUsed || 0,
    storageLimit: user?.storageLimit || 274877906944,
    totalFiles: 142,
    byCategory: [
      { category: 'images', count: 45, size: 21474836480 },
      { category: 'videos', count: 12, size: 42949672960 },
      { category: 'documents', count: 38, size: 8589934592 },
      { category: 'audio', count: 8, size: 17179869184 },
      { category: 'archives', count: 15, size: 10737418240 },
      { category: 'other', count: 24, size: 5368709120 },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}!
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Here's what's happening with your files today.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <Link
            href="/upload"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium text-sm shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300"
          >
            <Upload className="w-4 h-4" />
            Upload Files
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickActions.map((action, index) => (
          <motion.div
            key={action.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link
              href={action.href}
              className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all duration-300 group"
            >
              <div className={`p-2.5 rounded-xl ${action.bg} group-hover:scale-110 transition-transform`}>
                <action.icon className={`w-5 h-5 bg-gradient-to-r ${action.color} text-transparent bg-clip-text`} />
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {action.label}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Storage Overview */}
      <StorageOverview data={storageData} isLoading={isLoading} />

      {/* Recent Activity & Storage Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Activity
              </h3>
            </div>
            <Link href="/files" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    {activity.action === 'Uploaded' ? (
                      <ArrowUpRight className="w-4 h-4 text-blue-500" />
                    ) : (
                      <File className="w-4 h-4 text-gray-500" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.action}{' '}
                      <span className="font-normal text-gray-500">{activity.file}</span>
                    </p>
                    <p className="text-xs text-gray-400">{activity.time}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-400">{activity.size}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Storage Health */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Storage Health
          </h3>
          <div className="space-y-4">
            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-gray-100 dark:text-gray-800"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray={`${100} ${100}`}
                    strokeDashoffset={100 - 42}
                    className="text-blue-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">42%</p>
                    <p className="text-xs text-gray-500">Used</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Available</span>
                <span className="font-medium text-gray-900 dark:text-white">148 GB</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Used</span>
                <span className="font-medium text-gray-900 dark:text-white">108 GB</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Total</span>
                <span className="font-medium text-gray-900 dark:text-white">256 GB</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-800 pt-3 mt-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Status</span>
                  <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    Healthy
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

