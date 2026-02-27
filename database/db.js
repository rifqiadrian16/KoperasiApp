import { supabase } from "./supabase"; // Memanggil jembatan koneksi

// 1. Inisialisasi
export const initDatabase = () => {
  console.log("Berhasil! Database beralih ke Supabase Online 🚀");
};

// --- FUNGSI ANGGOTA ---
export const getAllAnggota = async () => {
  const { data, error } = await supabase
    .from("anggota")
    .select("*")
    .order("id", { ascending: true }); // Urutkan berdasarkan No Anggota

  if (error) console.error("Error ambil anggota:", error);
  return data || [];
};

export const tambahAnggota = async (id, nama) => {
  const { error } = await supabase.from("anggota").insert([{ id, nama }]);
  if (error) console.error("Error tambah anggota:", error);
  return !error; // Return true jika berhasil
};

export const updateAnggota = async (id, nama) => {
  const { error } = await supabase
    .from("anggota")
    .update({ nama })
    .eq("id", id);
  if (error) console.error("Error update anggota:", error);
  return !error;
};

export const hapusAnggota = async (id) => {
  const { error } = await supabase.from("anggota").delete().eq("id", id);
  if (error) console.error("Error hapus anggota:", error);
  return !error;
};

// --- FUNGSI TRANSAKSI ---

// Fungsi baru pengganti db.getAllAsync (SQL manual)
export const getTransaksiByBulan = async (filterBulan) => {
  // filterBulan akan berisi format "2026-02"
  const { data, error } = await supabase
    .from("transaksi")
    .select("*")
    .like("tanggal", `${filterBulan}%`)
    .order("tanggal", { ascending: true })
    .order("id", { ascending: true });

  if (error) console.error("Error ambil transaksi:", error);
  return data || [];
};

export const getLastSlip = async () => {
  const { data, error } = await supabase
    .from("transaksi")
    .select("no_slip")
    .order("id", { ascending: false })
    .limit(1);

  if (error) console.error("Error ambil no slip:", error);
  if (data && data.length > 0) return data[0].no_slip;
  return null;
};

export const tambahTransaksi = async (dataTransaksi) => {
  // Hapus ID bawaan form agar Supabase yang membuatkan ID otomatis secara urut
  delete dataTransaksi.id;

  const { data, error } = await supabase
    .from("transaksi")
    .insert([dataTransaksi])
    .select(); // Minta Supabase mengembalikan data yang baru masuk

  if (error) {
    console.error("Error tambah transaksi:", error);
    return null;
  }
  // Supabase mengembalikan array, kita ambil id dari elemen pertama
  return data && data.length > 0 ? data[0].id : null;
};

export const updateTransaksi = async (id, dataTransaksi) => {
  delete dataTransaksi.id; // Jangan pernah mengupdate ID Utama (Primary Key)

  const { error } = await supabase
    .from("transaksi")
    .update(dataTransaksi)
    .eq("id", id);

  if (error) console.error("Error update transaksi:", error);
  return !error;
};

export const hapusTransaksi = async (id) => {
  const { error } = await supabase.from("transaksi").delete().eq("id", id);
  if (error) console.error("Error hapus transaksi:", error);
  return !error;
};

// Objek db tiruan agar file index.js & Laporan.js tidak langsung crash parah
const db = {
  getAllAsync: async (query) => {
    return [];
  },
};
export default db;
