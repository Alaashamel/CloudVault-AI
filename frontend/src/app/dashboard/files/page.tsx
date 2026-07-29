'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fileService } from '@/services/file.service';
import type { FileItem } from '@/types';
import { 
  FileIcon, 
  ImageIcon, 
  VideoIcon, 
  MusicIcon, 
  FileTextIcon, 
  ArchiveIcon,
  StarIcon,
  TrashIcon,
  DownloadIcon,
  MoreVerticalIcon,
  SearchIcon,
  GridIcon,
  ListIcon,
  UploadIcon,
  FolderIcon,
  FilterIcon,
  SortAscIcon,
} from 'lucide-react';

const categoryIcons: Record<string, typeof FileIcon> = {
  image: ImageIcon,
  video: VideoIcon,
  audio: MusicIcon,
  document: FileTextIcon,
  pdf: FileTextIcon,
  spreadsheet: FileTextIcon,
  presentation: FileTextIcon,
  archive: ArchiveIcon,
  code: FileIcon,
  other: FileIcon,
};

const categoryColors: Record<string, string> = {
  image: 'text-blue-500 bg-blue-500/10',
  video: 'text-purple-500 bg-purple-500/10',
  audio: 'text-green-500 bg-green-500/10',
  document: 'text-orange-500 bg-orange-500/10',
  pdf: 'text-red-500 bg-red-500/10',
  spreadsheet: 'text-emerald-500 bg-emerald-500/10',
  presentation: 'text-pink-500 bg-pink-500/10',
  archive: 'text-yellow-500 bg-yellow-500/10',
  code: 'text-cyan-500 bg-cyan-500/10',
  other: 'text-gray-500 bg-gray-500/10',
};

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${sizes[i]}`;
}

function timeAgo(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);
  
  const intervals: [number, string][] = [
    [31536000, 'year'],
    [2592000, 'month'],
    [604800, 'week'],
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
  ];
  
  for (const [secondsInInterval, label] of intervals) {
    const count = Math.floor(seconds / secondsInInterval);
    if (count >= 1) {
      return `${count} ${label}${count > 1 ? 's' : ''} ago`;
    }
  }
  return 'just now';
}

function FileCard({ file }: { file: FileItem }) {
  const Icon = categoryIcons[file.category] || FileIcon;
  const colorClass = categoryColors[file.category] || 'text-gray-500 bg-gray-500/10';

  return (
    <div className="group relative bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-200 cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-3 rounded-lg ${colorClass}`}>
          <Icon className="w-6 h-6" />
        </div>
        <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded-lg">
          <MoreVerticalIcon className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      <h3 className="font-medium text-sm text-white truncate mb-1">{file.name}</h3>
      <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
        <span className="text-xs text-gray-500">{timeAgo(file.createdAt)}</span>
        {file.isFavorite && <StarIcon className="w-3 h-3 text-yellow-500 ml-auto" />}
      </div>
    </div>
  );
}

function FileRow({ file }: { file: FileItem }) {
  const Icon = categoryIcons[file.category] || FileIcon;
  const colorClass = categoryColors[file.category] || 'text-gray-500 bg-gray-500/10';

  return (
    <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
      <div className={`p-2 rounded-lg ${colorClass}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{file.name}</p>
        <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
      </div>
      <div className="hidden sm:block text-xs text-gray-500">{timeAgo(file.createdAt)}</div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-2 hover:bg-white/10 rounded-lg" title="Download">
          <DownloadIcon className="w-4 h-4 text-gray-400" />
        </button>
        <button className="p-2 hover:bg-white/10 rounded-lg" title="Star">
          <StarIcon className={`w-4 h-4 ${file.isFavorite ? 'text-yellow-500' : 'text-gray-400'}`} />
        </button>
        <button className="p-2 hover:bg-white/10 rounded-lg" title="Delete">
          <TrashIcon className="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  );
}

export default function FilesPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'size'>('createdAt');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['files', { search, sort: sortBy, category: selectedCategory }],
    queryFn: () => fileService.getFiles({ search, sort: sortBy, category: selectedCategory || undefined }),
  });

  const files = data?.data?.files || [];
  const total = data?.data?.total || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Files</h1>
          <p className="text-sm text-gray-400 mt-1">
            {total > 0 ? `${total} file${total !== 1 ? 's' : ''} total` : 'Manage and organize your files'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors">
            <UploadIcon className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors">
            <FolderIcon className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-white transition-colors">
            <FilterIcon className="w-4 h-4" />
            Filters
          </button>
          <button className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-white transition-colors">
            <SortAscIcon className="w-4 h-4" />
            Sort
          </button>
          <div className="flex border border-white/10 rounded-xl overflow-hidden">
            <button
              onClick={() => setView('grid')}
              className={`p-2.5 transition-colors ${view === 'grid' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-400 hover:text-white'}`}
            >
              <GridIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2.5 transition-colors ${view === 'list' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-400 hover:text-white'}`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(categoryIcons).map(([category, Icon]) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(selectedCategory === category ? null : category)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm capitalize transition-all ${
              selectedCategory === category
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
            }`}
          >
            <Icon className="w-4 h-4" />
            {category}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-white/5 rounded-xl h-40" />
          ))}
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
            <FileIcon className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-400 mb-2">No files yet</h3>
          <p className="text-sm text-gray-500">Upload your first file to get started</p>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {files.map((file: FileItem) => (
            <FileCard key={file.id} file={file} />
          ))}
        </div>
      ) : (
        <div className="space-y-1">
          {files.map((file: FileItem) => (
            <FileRow key={file.id} file={file} />
          ))}
        </div>
      )}
    </div>
  );
}
