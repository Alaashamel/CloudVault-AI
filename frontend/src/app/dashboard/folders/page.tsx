'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Folder, ApiResponse } from '@/types';
import {
  FolderIcon,
  PlusIcon,
  StarIcon,
  MoreVerticalIcon,
  TrashIcon,
  EditIcon,
  ShareIcon,
  FolderOpenIcon,
} from 'lucide-react';

const folderColors: Record<string, string> = {
  blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  green: 'bg-green-500/20 text-green-400 border-green-500/30',
  purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  orange: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  pink: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  red: 'bg-red-500/20 text-red-400 border-red-500/30',
  teal: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  indigo: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  gray: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${sizes[i]}`;
}

function FolderCard({ folder }: { folder: Folder }) {
  const color = folder.color || 'gray';
  const colorClass = folderColors[color] || folderColors.gray;

  return (
    <div className="group relative bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-200 cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-3 rounded-lg border ${colorClass}`}>
          <FolderIcon className="w-6 h-6" />
        </div>
        <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded-lg">
          <MoreVerticalIcon className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      <h3 className="font-medium text-sm text-white truncate mb-1">{folder.name}</h3>
      <p className="text-xs text-gray-400">
        {folder.itemCount} item{folder.itemCount !== 1 ? 's' : ''} · {formatFileSize(folder.totalSize)}
      </p>
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
        <button className="p-1 hover:bg-white/10 rounded" title="Edit">
          <EditIcon className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <button className="p-1 hover:bg-white/10 rounded" title="Star">
          <StarIcon className={`w-3.5 h-3.5 ${folder.isFavorite ? 'text-yellow-500' : 'text-gray-500'}`} />
        </button>
        <button className="p-1 hover:bg-white/10 rounded ml-auto" title="Share">
          <ShareIcon className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <button className="p-1 hover:bg-white/10 rounded" title="Delete">
          <TrashIcon className="w-3.5 h-3.5 text-gray-500" />
        </button>
      </div>
    </div>
  );
}

export default function FoldersPage() {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['folders', { color: selectedColor }],
    queryFn: () => api.get<ApiResponse<Folder[]>>('/folders', { params: { color: selectedColor } }),
  });

  const folders: Folder[] = data?.data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Folders</h1>
          <p className="text-sm text-gray-400 mt-1">Organize your files in folders</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors text-sm font-medium">
          <PlusIcon className="w-4 h-4" />
          New Folder
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(folderColors).map(([color, cls]) => (
          <button
            key={color}
            onClick={() => setSelectedColor(selectedColor === color ? null : color)}
            className={`w-8 h-8 rounded-lg border ${cls} transition-all ${
              selectedColor === color ? 'ring-2 ring-white/30 scale-110' : ''
            }`}
            title={color.charAt(0).toUpperCase() + color.slice(1)}
          />
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-white/5 rounded-xl h-40" />
          ))}
        </div>
      ) : folders.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
            <FolderOpenIcon className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-400 mb-2">No folders yet</h3>
          <p className="text-sm text-gray-500">Create your first folder to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {folders.map((folder) => (
            <FolderCard key={folder.id} folder={folder} />
          ))}
        </div>
      )}
    </div>
  );
}
