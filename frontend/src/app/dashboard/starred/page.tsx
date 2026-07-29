'use client';

import { useQuery } from '@tanstack/react-query';
import { fileService } from '@/services/file.service';
import type { FileItem } from '@/types';
import {
  StarIcon,
  FileIcon,
  ImageIcon,
  VideoIcon,
  MusicIcon,
  FileTextIcon,
  ArchiveIcon,
  TrashIcon,
} from 'lucide-react';

const categoryIcons: Record<string, typeof FileIcon> = {
  image: ImageIcon,
  video: VideoIcon,
  audio: MusicIcon,
  document: FileTextIcon,
  pdf: FileTextIcon,
  archive: ArchiveIcon,
  other: FileIcon,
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
    [31536000, 'year'], [2592000, 'month'], [604800, 'week'],
    [86400, 'day'], [3600, 'hour'], [60, 'minute'],
  ];
  for (const [secs, label] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

export default function StarredPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['starred'],
    queryFn: () => fileService.getStarredFiles(),
  });

  const files: FileItem[] = data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Starred Files</h1>
        <p className="text-sm text-gray-400 mt-1">
          {files.length > 0
            ? `${files.length} starred file${files.length !== 1 ? 's' : ''}`
            : 'Star your important files for quick access'}
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-white/5 rounded-xl h-36" />
          ))}
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-500/10 flex items-center justify-center">
            <StarIcon className="w-8 h-8 text-yellow-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-400 mb-2">No starred files</h3>
          <p className="text-sm text-gray-500">Click the star icon on any file to add it here</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {files.map((file: FileItem) => {
            const Icon = categoryIcons[file.category] || FileIcon;
            return (
              <div
                key={file.id}
                className="group relative bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="p-3 rounded-lg bg-yellow-500/10">
                    <Icon className="w-6 h-6 text-yellow-400" />
                  </div>
                  <StarIcon className="w-4 h-4 text-yellow-500" />
                </div>
                <h3 className="font-medium text-sm text-white truncate mb-1">{file.name}</h3>
                <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-gray-500">{timeAgo(file.createdAt)}</span>
                  <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition-all">
                    <TrashIcon className="w-3.5 h-3.5 text-gray-500" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
