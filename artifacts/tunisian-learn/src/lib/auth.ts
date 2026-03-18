import { useState, useEffect } from "react";

// Simple local auth store as requested
export const getStoredUsername = () => localStorage.getItem("mazad_username");
export const setStoredUsername = (username: string) => localStorage.setItem("mazad_username", username);
export const clearStoredUsername = () => localStorage.removeItem("mazad_username");

export function useLocalAuth() {
  const [username, setUsername] = useState<string | null>(getStoredUsername());

  const login = (name: string) => {
    setStoredUsername(name);
    setUsername(name);
  };

  const logout = () => {
    clearStoredUsername();
    setUsername(null);
  };

  return { username, login, logout, isAuthenticated: !!username };
}
