"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useUserStore } from "@/stores/userStore";

const STORAGE_KEY = "snuv_user";

export function useUser() {
  const store = useUserStore();

  function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as { userId: string; name: string; department: string };
  }

  useEffect(() => {
    const saved = loadFromStorage();
    if (saved) store.setUser(saved);
  }, []);

  async function login(name: string, department: string) {
    let userId: string;
    try {
      const { data, error } = await supabase
        .from("users")
        .insert({ name, department })
        .select("id")
        .single();
      if (error) throw error;
      userId = data.id;
    } catch {
      // Supabase 미설정 시 로컬 UUID로 대체
      userId = crypto.randomUUID();
    }
    const user = { userId, name, department };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    store.setUser(user);
    return user;
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("snuv_matching");
    store.clearUser();
  }

  return { ...store, login, logout, loadFromStorage };
}

export function useRequireUser() {
  const router = useRouter();
  const store = useUserStore();

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) { router.replace("/login"); return; }
    const saved = JSON.parse(raw);
    store.setUser(saved);
  }, []);

  return store;
}
