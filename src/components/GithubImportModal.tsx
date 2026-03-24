import React, { useState } from "react";
import { X, Loader2, Github, Search, CheckSquare, Square } from "lucide-react";
import api from "../lib/api";

interface GithubRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
}

interface GithubImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function GithubImportModal({ isOpen, onClose, onSuccess }: GithubImportModalProps) {
  const [username, setUsername] = useState("");
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [selectedRepos, setSelectedRepos] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const fetchRepos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    
    setLoading(true);
    setError("");
    setRepos([]);
    setSelectedRepos(new Set());

    try {
      const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=50`);
      if (!response.ok) {
        throw new Error(response.status === 404 ? "User not found" : "Failed to fetch repositories");
      }
      const data = await response.json();
      setRepos(data);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const toggleRepo = (id: number) => {
    const newSelected = new Set(selectedRepos);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRepos(newSelected);
  };

  const toggleAll = () => {
    if (selectedRepos.size === repos.length) {
      setSelectedRepos(new Set());
    } else {
      setSelectedRepos(new Set(repos.map(r => r.id)));
    }
  };

  const handleImport = async () => {
    if (selectedRepos.size === 0) return;
    
    setImporting(true);
    setError("");

    const reposToImport = repos.filter(r => selectedRepos.has(r.id));

    try {
      await Promise.all(
        reposToImport.map(repo => 
          api.post("/projects", {
            name: repo.name,
            description: repo.description || "",
            tags: repo.language ? [repo.language] : [],
          })
        )
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      setError("Failed to import some projects. Please try again.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between p-6 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2">
            <Github className="w-6 h-6 text-white" />
            <h2 className="text-xl font-semibold text-white">Import from GitHub</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 shrink-0 border-b border-zinc-800">
          <form onSubmit={fetchRepos} className="flex gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-zinc-500" />
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-zinc-700 rounded-lg bg-zinc-950 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
                placeholder="GitHub username (e.g., octocat)"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 border border-zinc-700"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Fetch Repos"}
            </button>
          </form>
          {error && <div className="mt-4 p-3 text-sm text-red-400 bg-red-400/10 rounded-lg border border-red-400/20">{error}</div>}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {repos.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                <span className="text-sm text-zinc-400">Found {repos.length} repositories</span>
                <button
                  onClick={toggleAll}
                  className="text-sm text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  {selectedRepos.size === repos.length ? "Deselect All" : "Select All"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {repos.map((repo) => {
                  const isSelected = selectedRepos.has(repo.id);
                  return (
                    <div
                      key={repo.id}
                      onClick={() => toggleRepo(repo.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-colors flex items-start gap-3 ${
                        isSelected 
                          ? "bg-indigo-500/10 border-indigo-500/50" 
                          : "bg-zinc-950 border-zinc-800 hover:border-zinc-700"
                      }`}
                    >
                      <div className="mt-0.5">
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-indigo-400" />
                        ) : (
                          <Square className="w-5 h-5 text-zinc-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-white truncate">{repo.name}</h4>
                        <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                          {repo.description || "No description"}
                        </p>
                        {repo.language && (
                          <span className="inline-block mt-2 px-2 py-0.5 text-[10px] font-medium bg-zinc-800 text-zinc-300 rounded">
                            {repo.language}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : !loading && !error && username ? (
            <div className="text-center py-8 text-zinc-500">
              No repositories found. Try searching for a username.
            </div>
          ) : (
            <div className="text-center py-8 text-zinc-600">
              Enter a GitHub username to fetch public repositories.
            </div>
          )}
        </div>

        <div className="p-6 border-t border-zinc-800 shrink-0 flex justify-end gap-3 bg-zinc-900">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={importing || selectedRepos.size === 0}
            className="flex items-center justify-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 min-w-[140px]"
          >
            {importing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              `Import ${selectedRepos.size} Project${selectedRepos.size !== 1 ? 's' : ''}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
