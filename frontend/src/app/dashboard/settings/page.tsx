'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import {
  UserIcon,
  ShieldIcon,
  BellIcon,
  PaletteIcon,
  MonitorIcon,
  KeyIcon,
  LogOutIcon,
  SaveIcon,
} from 'lucide-react';

const themes = [
  { id: 'light', name: 'Light', gradient: 'from-gray-100 to-gray-200' },
  { id: 'dark', name: 'Dark', gradient: 'from-gray-800 to-gray-900' },
  { id: 'amoled', name: 'AMOLED', gradient: 'from-black to-gray-900' },
  { id: 'cyberpunk', name: 'Cyberpunk', gradient: 'from-yellow-400 to-pink-500' },
  { id: 'glass', name: 'Glass', gradient: 'from-white/20 to-white/5' },
  { id: 'ocean', name: 'Ocean', gradient: 'from-blue-600 to-teal-400' },
  { id: 'forest', name: 'Forest', gradient: 'from-green-800 to-emerald-500' },
  { id: 'purple', name: 'Purple', gradient: 'from-purple-600 to-violet-400' },
  { id: 'minimal', name: 'Minimal', gradient: 'from-neutral-100 to-neutral-300' },
];

const tabs = [
  { id: 'profile', label: 'Profile', icon: UserIcon },
  { id: 'security', label: 'Security', icon: ShieldIcon },
  { id: 'appearance', label: 'Appearance', icon: PaletteIcon },
  { id: 'notifications', label: 'Notifications', icon: BellIcon },
  { id: 'devices', label: 'Devices', icon: MonitorIcon },
];

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [selectedTheme, setSelectedTheme] = useState('dark');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <h3 className="text-lg font-medium text-white">{user?.name || 'User'}</h3>
                <p className="text-sm text-gray-400">{user?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
                <input
                  type="text"
                  defaultValue={user?.name}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Email</label>
                <input
                  type="email"
                  defaultValue={user?.email}
                  disabled
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white/50 cursor-not-allowed"
                />
              </div>
            </div>
            <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors text-sm font-medium">
              <SaveIcon className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        );
      case 'security':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-white mb-4">Change Password</h3>
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Current Password</label>
                  <input type="password" className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">New Password</label>
                  <input type="password" className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Confirm New Password</label>
                  <input type="password" className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                </div>
                <button className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors text-sm font-medium">Update Password</button>
              </div>
            </div>
            <div className="pt-6 border-t border-white/10">
              <h3 className="text-lg font-medium text-white mb-4">Two-Factor Authentication</h3>
              <div className="flex items-center justify-between max-w-md p-4 rounded-xl bg-white/5">
                <div>
                  <p className="text-sm font-medium text-white">2FA Protection</p>
                  <p className="text-xs text-gray-400">Add an extra layer of security to your account</p>
                </div>
                <button className="px-4 py-2 rounded-lg bg-blue-500/10 text-blue-400 text-sm font-medium hover:bg-blue-500/20 transition-colors">Enable</button>
              </div>
            </div>
          </div>
        );
      case 'appearance':
        return (
          <div>
            <h3 className="text-lg font-medium text-white mb-4">Theme</h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  className={`relative p-0.5 rounded-xl transition-all ${
                    selectedTheme === theme.id ? 'ring-2 ring-blue-500 scale-105' : ''
                  }`}
                >
                  <div className={`h-20 rounded-lg bg-gradient-to-br ${theme.gradient}`} />
                  <p className="text-xs text-center mt-1.5 text-gray-400">{theme.name}</p>
                </button>
              ))}
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white mb-4">Notification Preferences</h3>
            {[
              { label: 'Upload Complete', description: 'Get notified when files finish uploading' },
              { label: 'Share Received', description: 'When someone shares a file with you' },
              { label: 'Storage Warning', description: 'When you are running low on storage' },
              { label: 'AI Suggestions', description: 'AI-powered organization suggestions' },
              { label: 'Weekly Report', description: 'Weekly storage usage summary' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <div>
                  <p className="text-sm font-medium text-white">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.description}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
                </label>
              </div>
            ))}
          </div>
        );
      case 'devices':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white mb-4">Active Sessions</h3>
            {[
              { device: 'Chrome on Windows', location: 'New York, US', lastActive: 'Active now', current: true },
              { device: 'Safari on iPhone', location: 'New York, US', lastActive: '2 hours ago', current: false },
              { device: 'Firefox on macOS', location: 'Remote', lastActive: '3 days ago', current: false },
            ].map((session) => (
              <div key={session.device} className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <MonitorIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      {session.device}
                      {session.current && <span className="ml-2 px-2 py-0.5 text-xs bg-green-500/10 text-green-400 rounded-full">Current</span>}
                    </p>
                    <p className="text-xs text-gray-400">{session.location} · {session.lastActive}</p>
                  </div>
                </div>
                {!session.current && (
                  <button className="text-xs text-red-400 hover:text-red-300 transition-colors">Revoke</button>
                )}
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Manage your account and preferences</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <nav className="md:w-48 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-500/10 text-blue-400'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
          <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all mt-6">
            <LogOutIcon className="w-4 h-4" />
            Sign Out
          </button>
        </nav>
        <div className="flex-1">{renderTabContent()}</div>
      </div>
    </div>
  );
}
