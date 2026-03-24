import React, { useState, useEffect } from "react";
import api from "../lib/api";
import { Service } from "../pages/ProjectDetails";
import { X, Loader2 } from "lucide-react";

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: Service | null;
  projectId: string;
  onSuccess: () => void;
}

export default function ServiceModal({ isOpen, onClose, service, projectId, onSuccess }: ServiceModalProps) {
  const [serviceName, setServiceName] = useState("");
  const [emailUsed, setEmailUsed] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (service) {
      setServiceName(service.serviceName);
      setEmailUsed(service.emailUsed);
      setNotes(service.notes || "");
    } else {
      setServiceName("");
      setEmailUsed("");
      setNotes("");
    }
  }, [service, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (service) {
        await api.put(`/services/${service._id}`, { serviceName, emailUsed, notes });
      } else {
        await api.post(`/projects/${projectId}/services`, { serviceName, emailUsed, notes });
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <h2 className="text-xl font-semibold text-white">
            {service ? "Edit Service" : "Add Service"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 text-sm text-red-400 bg-red-400/10 rounded-lg border border-red-400/20">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">Service Name</label>
            <input
              type="text"
              required
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              placeholder="e.g., Vercel, MongoDB Atlas"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">Email Used</label>
            <input
              type="email"
              required
              value={emailUsed}
              onChange={(e) => setEmailUsed(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              placeholder="e.g., dev@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors resize-none h-20"
              placeholder="Any additional info..."
            />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
