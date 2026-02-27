import * as SQLite from "expo-sqlite";

// HAPUS baris ini jika ada (Penyebab Error Cycle):
// import db from "./db";
// import { initDatabase } from "./db";

// Buka database
const db = SQLite.openDatabaseSync("koperasi.db");

export const initDatabase = () => {
  const query = `
    CREATE TABLE IF NOT EXISTS transaksi (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tanggal TEXT NOT NULL,          
      no_slip TEXT NOT NULL,          
      id_anggota TEXT,
      nama_anggota TEXT NOT NULL,
      wajib INTEGER DEFAULT 0,
      manasuka_masuk INTEGER DEFAULT 0,
      manasuka_keluar INTEGER DEFAULT 0,
      pokok_masuk INTEGER DEFAULT 0,
      pokok_keluar INTEGER DEFAULT 0,
      cicilan_pokok INTEGER DEFAULT 0,
      cicilan_ke INTEGER DEFAULT 0,       
      margin INTEGER DEFAULT 0,
      total INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `;

  db.execAsync(`
    CREATE TABLE IF NOT EXISTS  anggota (
    id TEXT PRIMARY KEY,
    nama TEXT NOT NULL
    );
    `);

  try {
    // Pastikan db tidak undefined
    if (db) {
      db.execSync(query);
      console.log("✅ Database berhasil dimuat & Tabel siap!");
    } else {
      console.error("❌ Database belum terbuka.");
    }
  } catch (error) {
    console.error("❌ Gagal inisialisasi database:", error);
  }
};

export const tambahTransaksi = (data) => {
  const {
    tanggal,
    no_slip,
    id_anggota,
    nama,
    wajib,
    manasuka_in,
    manasuka_out,
    pokok_in,
    pokok_out,
    cicilan,
    ke,
    margin,
    total,
  } = data;

  const query = `
      INSERT INTO transaksi (
        tanggal, no_slip, id_anggota, nama_anggota, 
        wajib, manasuka_masuk, manasuka_keluar, 
        pokok_masuk, pokok_keluar, cicilan_pokok, cicilan_ke, margin, total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

  try {
    const result = db.runSync(query, [
      tanggal,
      no_slip,
      id_anggota,
      nama,
      wajib,
      manasuka_in,
      manasuka_out,
      pokok_in,
      pokok_out,
      cicilan,
      ke,
      margin,
      total,
    ]);
    return true;
  } catch (error) {
    console.error("Gagal simpan:", error);
    return false;
  }
};

export const hapusTransaksi = (id) => {
  try {
    // Menghapus baris data di tabel 'transaksi' yang ID-nya cocok
    db.runSync("DELETE FROM transaksi WHERE id = ?", [id]);
    return true;
  } catch (error) {
    console.error("Gagal hapus data:", error);
    return false;
  }
};

// Opsional: Fungsi untuk menghapus SEMUA data (Reset)
export const hapusSemuaData = () => {
  try {
    db.runSync("DELETE FROM transaksi"); // Hati-hati, ini menghapus semuanya!
    return true;
  } catch (error) {
    console.error("Gagal reset data:", error);
    return false;
  }
};

export const updateTransaksi = (id, data) => {
  const {
    tanggal,
    no_slip,
    id_anggota,
    nama,
    wajib,
    manasuka_in,
    manasuka_out,
    pokok_in,
    pokok_out,
    cicilan,
    ke,
    margin,
    total,
  } = data;

  const query = `
    UPDATE transaksi SET 
      tanggal = ?, no_slip = ?, id_anggota = ?, nama_anggota = ?, 
      wajib = ?, manasuka_masuk = ?, manasuka_keluar = ?, 
      pokok_masuk = ?, pokok_keluar = ?, cicilan_pokok = ?, 
      cicilan_ke = ?, margin = ?, total = ?
    WHERE id = ?
  `;

  try {
    db.runSync(query, [
      tanggal,
      no_slip,
      id_anggota,
      nama,
      wajib,
      manasuka_in,
      manasuka_out,
      pokok_in,
      pokok_out,
      cicilan,
      ke,
      margin,
      total,
      id, // ID ditaruh paling akhir sesuai urutan query
    ]);
    return true;
  } catch (error) {
    console.error("Gagal update data:", error);
    return false;
  }
};

export const getLastSlip = () => {
  try {
    // Ambil 1 data saja yang paling baru (berdasarkan ID)
    const result = db.getAllSync(
      "SELECT no_slip FROM transaksi ORDER BY id DESC LIMIT 1"
    );
    if (result.length > 0) {
      return result[0].no_slip;
    }
    return null; // Belum ada data
  } catch (error) {
    console.error("Gagal ambil slip terakhir:", error);
    return null;
  }
};

export const getAllAnggota = async () => {
  return await db.getAllAsync("SELECT * FROM anggota ORDER BY nama ASC");
};

export const tambahAnggota = (id, nama) => {
  try {
    db.runSync("INSERT INTO anggota (id, nama) VALUES (?,?)", [id, nama]);
    return true;
  } catch (e) {
    console.error("Gagal menambahkan anggota", e);
    return false;
  }
};

export const updateAnggota = (id, nama) => {
  try {
    db.runSync("UPDATE anggota SET nama = ? WHERE id = ?", [nama, id]);
    return true;
  } catch (e) {
    console.error("Gagal update anggota:", e);
    return false;
  }
};

export const hapusAnggota = (id) => {
  try {
    db.runSync("DELETE FROM anggota WHERE id = ?", [id]);
    return true;
  } catch (e) {
    return false;
  }
};



export default db;
