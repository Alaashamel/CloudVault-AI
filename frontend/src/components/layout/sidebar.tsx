'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cloud,
  LayoutDashboard,
  FolderOpen,
  Upload,
  Search,
  Star,
  Trash2,
  Settings,
  Bell,
  Shield,
  HardDrive,
  PieChart,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Users,
  FileText,
  Image,
  Music,
  Video,
  Archive,
  HelpCircle,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Upload, label: 'Files', href: '/dashboard/files' },
  { icon: FolderOpen, label: 'Folders', href: '/dashboard/folders' },
  { icon: Search, label: 'Search', href: '/dashboard/search' },
  { icon: Star, label: 'Starred', href: '/dashboard/starred' },
  { icon: Sparkles, label: 'AI Search', href: '/dashboard/search' },
  { icon: PieChart, label: 'Analytics', href: '/dashboard' },
  { icon: Trash2, label: 'Trash', href: '/dashboard/trash' },
];

const filterItems = [
  { icon: Image, label: 'Images', href: '/dashboard/files?filter=image' },
  { icon: Video, label: 'Videos', href: '/dashboard/files?filter=video' },
  { icon: Music, label: 'Audio', href: '/dashboard/files?filter=audio' },
  { icon: FileText, label: 'Documents', href: '/dashboard/files?filter=document' },
  { icon: Archive, label: 'Archives', href: '/dashboard/files?filter=archive' },
];

const bottomItems = [
  { icon: HardDrive, label: 'Storage', href: '/dashboard/settings' },
  { icon: Shield, label: 'Security', href: '/dashboard/settings' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
  { icon: HelpCircle, label: 'Help', href: '/dashboard/settings' },
];

export default function Sidebar({ isCollapsed, onToggle, isMobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800">
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
            >
              CloudVault
            </motion.span>
          )}
        </Link>
        <button
          onClick={isCollapsed ? onToggle : onMobileClose}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <p className={`text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2 ${isCollapsed ? 'hidden' : ''}`}>
          Main Menu
        </p>
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onMobileClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
              isActive(item.href)
                ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-blue-600 dark:text-blue-400 font-medium'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive(item.href) ? 'text-blue-600 dark:text-blue-400' : ''}`} />
            {!isCollapsed && (
              <span className="truncate">{item.label}</span>
            )}
            {isActive(item.href) && !isCollapsed && (
              <motion.div
                layoutId="activeIndicator"
                className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400"
              />
            )}
          </Link>
        ))}

        {!isCollapsed && (
          <>
            <div className="my-4 border-t border-gray-200 dark:border-gray-800" />
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
              Quick Filters
            </p>
          </>
        )}

        {filterItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onMobileClose}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 ${
              isActive(item.href)
                ? 'bg-gray-100 dark:bg-gray-800/50 text-gray-900 dark:text-gray-200'
                : 'text-gray-500 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800/50'
            }`}
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="text-sm truncate">{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 space-y-1">
        {bottomItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onMobileClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
              isActive(item.href)
                ? 'bg-gray-100 dark:bg-gray-800/50 text-gray-900 dark:text-gray-200'
                : 'text-gray-500 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800/50'
            }`}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </Link>
        ))}

        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl transition-all duration-200 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="truncate">Logout</span>}
        </button>

        {/* User Info */}
        {!isCollapsed && user && (
          <div className="mt-2 p-3 rounded-xl bg-gradient-to-br from-blue-500/5 to-purple-500/5 border border-blue-500/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                {user.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-200 truncate">
                  {user.name}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <div className="mt-2">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Storage</span>
                <span>{Math.round((user.storageUsed / user.storageLimit) * 100)}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(user.storageUsed / user.storageLimit) * 100}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden lg:block h-screen sticky top-0 overflow-hidden"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-72 z-50 lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

