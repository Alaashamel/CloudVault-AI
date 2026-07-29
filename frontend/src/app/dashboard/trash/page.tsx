'use client';

import { useQuery } from '@tanstack/react-query';
import { fileService } from '@/services/file.service';
import type { FileItem } from '@/types';
import {
  TrashIcon,
  FileIcon,
  RefreshCwIcon,
  AlertTriangleIcon,
  ClockIcon,
} from 'lucide-react';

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

export default function TrashPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['trash'],
    queryFn: () => fileService.getRecycleBin(),
  });

  const files: FileItem[] = data?.data?.files || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Recycle Bin</h1>
          <p className="text-sm text-gray-400 mt-1">
            {files.length > 0
              ? `${files.length} file${files.length !== 1 ? 's' : ''} in trash`
              : 'Deleted files will appear here'}
          </p>
        </div>
        {files.length > 0 && (
          <button className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl transition-colors text-sm">
            <TrashIcon className="w-4 h-4" />
            Empty Trash
          </button>
        )}
      </div>

      <div className="p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20">
        <div className="flex items-start gap-3">
          <AlertTriangleIcon className="w-5 h-5 text-yellow-500 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-400">Files in trash are automatically deleted after 30 days</p>
            <p className="text-xs text-yellow-500/70 mt-1">You can restore files from trash before they are permanently deleted</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-white/5 rounded-xl h-16" />
          ))}
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
            <TrashIcon className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-400 mb-2">Trash is empty</h3>
          <p className="text-sm text-gray-500">Deleted files will appear here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {files.map((file: FileItem) => (
            <div
              key={file.id}
              className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer group"
            >
              <div className="p-2.5 rounded-lg bg-red-500/10">
                <FileIcon className="w-5 h-5 text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{file.name}</p>
                <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <ClockIcon className="w-3.5 h-3.5" />
                {file.deletedAt ? timeAgo(file.deletedAt) : 'Recently'}
              </div>
              <button className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 text-xs font-medium hover:bg-blue-500/20 transition-colors">
                <RefreshCwIcon className="w-3.5 h-3.5 inline mr-1" />
                Restore
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
