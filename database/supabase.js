import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

// Ganti dengan URL dari dashboard Supabase kamu
const supabaseUrl = "https://znzdaeoioilovgpkipxz.supabase.co";

// Ganti dengan anon key dari dashboard Supabase kamu
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpuemRhZW9pb2lsb3ZncGtpcHh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxODE5MTIsImV4cCI6MjA4Nzc1NzkxMn0.3jceZlqkhpad4lOz6LqUPeWFwryMBoEBbLrSN5j-qmQ";

// Membuat jembatan koneksi ke database
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
