'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, File, Image, Video, Music, FileText, Archive, Sparkles, X, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { fileService } from '@/services/file.service';
import type { FileItem } from '@/types';

interface SearchCommandProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchCommand({ isOpen, onClose }: SearchCommandProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FileItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isAISearch, setIsAISearch] = useState(false);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    if (!isOpen) {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        isOpen ? onClose() : onClose();
      }
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const files = await fileService.searchFiles(q);
      setResults(files || []);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => handleSearch(query), 300);
    return () => clearTimeout(timeout);
  }, [query, handleSearch]);

  const handleSelect = (file: FileItem) => {
    router.push(`/files/${file.id}`);
    onClose();
  };

  const getFileIcon = (category: string) => {
    switch (category) {
      case 'image': return <Image className="w-4 h-4" />;
      case 'video': return <Video className="w-4 h-4" />;
      case 'audio': return <Music className="w-4 h-4" />;
      case 'document':
      case 'pdf':
      case 'spreadsheet':
      case 'presentation': return <FileText className="w-4 h-4" />;
      case 'archive': return <Archive className="w-4 h-4" />;
      default: return <File className="w-4 h-4" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-[15%] left-1/2 -translate-x-1/2 w-full max-w-2xl z-50 px-4"
          >
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl shadow-black/10 overflow-hidden">
              {/* Search Input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
                {isAISearch ? (
                  <Sparkles className="w-5 h-5 text-purple-500" />
                ) : (
                  <Search className="w-5 h-5 text-gray-400" />
                )}
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isAISearch ? 'Ask AI to find files...' : 'Search files, folders...'}
                  className="flex-1 bg-transparent border-none outline-none text-gray-900 dark:text-gray-200 placeholder-gray-400 text-base"
                />
                {isSearching && <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />}
                <button
                  onClick={() => setIsAISearch(!isAISearch)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isAISearch
                      ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                      : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </button>
                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Results */}
              {results.length > 0 && (
                <div className="max-h-80 overflow-y-auto p-2">
                  <p className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Files
                  </p>
                  {results.map((file, index) => (
                    <motion.button
                      key={file.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => handleSelect(file)}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-left"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
                        {getFileIcon(file.category)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-200 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {file.category} • {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      {file.isStarred && (
                        <span className="text-yellow-500 text-xs">★</span>
                      )}
                    </motion.button>
                  ))}
                </div>
              )}

              {/* Empty State */}
              {query && !isSearching && results.length === 0 && (
                <div className="p-8 text-center">
                  <Search className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    No files found for "{query}"
                  </p>
                  {!isAISearch && (
                    <button
                      onClick={() => setIsAISearch(true)}
                      className="mt-2 text-sm text-purple-500 hover:text-purple-600"
                    >
                      Try AI Search instead →
                    </button>
                  )}
                </div>
              )}

              {/* Quick Actions */}
              {!query && (
                <div className="p-2 border-t border-gray-200 dark:border-gray-800">
                  <p className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Quick Actions
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1">
                    {['Images', 'Videos', 'Documents', 'Recent'].map((action) => (
                      <button
                        key={action}
                        onClick={() => {
                          setQuery(action);
                          onClose();
                        }}
                        className="px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-left"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-800 flex items-center gap-4 text-xs text-gray-400">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>Esc Close</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

