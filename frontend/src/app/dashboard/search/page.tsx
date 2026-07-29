'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fileService } from '@/services/file.service';
import type { FileItem } from '@/types';
import {
  SearchIcon,
  FileIcon,
  ImageIcon,
  VideoIcon,
  MusicIcon,
  FileTextIcon,
  ArchiveIcon,
  SparklesIcon,
  LoaderIcon,
  XIcon,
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

const aiSuggestions = [
  'photos from university',
  'videos larger than 1GB',
  'passport',
  'family photos',
  'screenshots',
  'documents from last month',
  'music files',
  'presentations',
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [isAiSearch, setIsAiSearch] = useState(false);
  const [aiQuery, setAiQuery] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['search', query],
    queryFn: () => fileService.searchFiles(query),
    enabled: query.length > 0,
  });

  const { data: aiResults, isLoading: aiLoading } = useQuery({
    queryKey: ['ai-search', aiQuery],
    queryFn: () => fileService.searchFiles(aiQuery),
    enabled: aiQuery.length > 0 && isAiSearch,
  });

  const files: FileItem[] = data || [];
  const aiFiles: FileItem[] = aiResults || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAiSearch) {
      setAiQuery(query);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Search</h1>
        <p className="text-sm text-gray-400 mt-1">Search your files or use AI-powered search</p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <div className="flex items-center gap-2 p-1 bg-white/5 border border-white/10 rounded-2xl focus-within:ring-2 focus-within:ring-blue-500/50 transition-all">
          <button
            type="button"
            onClick={() => setIsAiSearch(!isAiSearch)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isAiSearch
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <SparklesIcon className="w-4 h-4" />
            AI Search
          </button>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isAiSearch ? 'Describe what you\'re looking for...' : 'Search by name, type, date...'}
            className="flex-1 bg-transparent px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => { setQuery(''); setAiQuery(''); }} className="p-2 hover:bg-white/10 rounded-lg">
              <XIcon className="w-4 h-4 text-gray-400" />
            </button>
          )}
          <button type="submit" className="p-2.5 bg-blue-500 hover:bg-blue-600 rounded-xl transition-colors">
            <SearchIcon className="w-5 h-5 text-white" />
          </button>
        </div>
      </form>

      {isAiSearch && !query && (
        <div>
          <h3 className="text-sm font-medium text-gray-400 mb-3">Try searching for:</h3>
          <div className="flex flex-wrap gap-2">
            {aiSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => { setQuery(suggestion); setAiQuery(suggestion); }}
                className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-white hover:bg-white/10 transition-all"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {isAiSearch && aiQuery && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
          <div className="flex items-center gap-2 text-sm text-purple-400 mb-2">
            <SparklesIcon className="w-4 h-4" />
            <span>AI Search Results for &ldquo;{aiQuery}&rdquo;</span>
          </div>
          {aiLoading ? (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <LoaderIcon className="w-4 h-4 animate-spin" />
              Searching with AI...
            </div>
          ) : aiFiles.length === 0 ? (
            <p className="text-sm text-gray-500">No results found for your AI search</p>
          ) : null}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-white/5 rounded-xl h-16" />
          ))}
        </div>
      ) : query && !isAiSearch && files.length === 0 ? (
        <div className="text-center py-20">
          <SearchIcon className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-400 mb-2">No results found</h3>
          <p className="text-sm text-gray-500">Try different search terms or use AI search</p>
        </div>
      ) : (
        <div className="space-y-2">
          {(isAiSearch ? aiFiles : files).map((file: FileItem) => {
            const Icon = categoryIcons[file.category] || FileIcon;
            return (
              <div
                key={file.id}
                className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer group"
              >
                <div className="p-2.5 rounded-lg bg-blue-500/10">
                  <Icon className="w-5 h-5 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                </div>
                <span className="text-xs text-gray-500 capitalize">{file.category}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

