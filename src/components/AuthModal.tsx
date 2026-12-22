"use client";

import React, { useState } from "react";
import { User, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function AuthModal() {
  const { isAuthOpen, setIsAuthOpen, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  if (!isAuthOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Welcome, ${name || email}!`);
    setIsAuthOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]">
      <div
        className="fixed inset-0"
        onClick={() => setIsAuthOpen(false)}
        aria-hidden="true"
      />
      <div className="relative bg-white w-full max-w-md rounded-md shadow-2xl overflow-hidden z-10">
        <div className="px-6 py-4 bg-[#F9D8DF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#B82334]" />
            <h2 className="text-base font-semibold text-[#222]">
              Customer Sign In
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthOpen(false)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleSignIn} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#333] mb-1">
                Your Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Priya Nair"
                className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#333] mb-1">
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya@example.com"
                className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#B82334] hover:bg-[#991B29] text-white text-xs font-semibold uppercase tracking-wider py-3 rounded-[3px] cursor-pointer"
            >
              Continue as Customer
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
