import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import db from "../database/db";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // --- STATE FILTER BULAN & TAHUN ---
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showFilterModal, setShowFilterModal] = useState(false);

  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  // State untuk menyimpan total
  const [summary, setSummary] = useState({
    pemasukan: 0,
    pengeluaran: 0,
    saldo: 0,
    totalTransaksi: 0,
  });

  // --- FUNGSI AMBIL DATA & HITUNG TOTAL ---
  const fetchSummary = async () => {
    setLoading(true);
    try {
      // Buat filter tanggal: YYYY-MM
      const monthStr = selectedMonth.toString().padStart(2, "0");
      const filterString = `${selectedYear}-${monthStr}`;

      // Query hanya data bulan yang dipilih
      const result: any[] = await db.getAllAsync(
        `SELECT * FROM transaksi WHERE tanggal LIKE '${filterString}%'`,
      );

      if (!result) {
        setSummary({
          pemasukan: 0,
          pengeluaran: 0,
          saldo: 0,
          totalTransaksi: 0,
        });
        setLoading(false);
        return;
      }

      let totalMasuk = 0;
      let totalKeluar = 0;

      result.forEach((item) => {
        // Hitung Pemasukan
        totalMasuk += item.wajib || 0;
        totalMasuk += item.manasuka_masuk || 0;
        totalMasuk += item.pokok_masuk || 0;
        totalMasuk += item.cicilan_pokok || 0;
        totalMasuk += item.margin || 0;

        // Hitung Pengeluaran (Penarikan)
        totalKeluar += item.manasuka_keluar || 0;
        totalKeluar += item.pokok_keluar || 0;
      });

      setSummary({
        pemasukan: totalMasuk,
        pengeluaran: totalKeluar,
        saldo: totalMasuk - totalKeluar, // Sisa Kas Bulan Ini
        totalTransaksi: result.length,
      });
    } catch (error) {
      console.error("Gagal hitung summary:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Refresh saat layar fokus atau saat bulan/tahun berubah
  useFocusEffect(
    useCallback(() => {
      fetchSummary();
    }, [selectedMonth, selectedYear]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchSummary();
  };

  const formatRupiah = (angka: number) => {
    return "Rp " + angka.toLocaleString("id-ID");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#27ae60" />

      {/* HEADER HIJAU */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View>
          <Text style={styles.greeting}>Halo, Admin</Text>
          {/* Tombol Ganti Bulan di Header */}
          <TouchableOpacity
            style={styles.dateSelector}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons name="calendar-outline" size={14} color="white" />
            <Text style={styles.dateSelectorText}>
              {months[selectedMonth - 1]} {selectedYear}
            </Text>
            <Ionicons name="chevron-down" size={14} color="white" />
          </TouchableOpacity>
        </View>
        <View style={styles.avatar}>
          <Ionicons name="person" size={24} color="#27ae60" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>
            Sisa Kas ({months[selectedMonth - 1]})
          </Text>
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.balanceValue}>
              {formatRupiah(summary.saldo)}
            </Text>
          )}
          <Text style={styles.balanceNote}>
            {summary.totalTransaksi} Transaksi bulan ini
          </Text>
        </View>

        {/* --- KARTU RINGKASAN MASUK/KELUAR --- */}
        <View style={styles.statsContainer}>
          {/* Kartu Pemasukan */}
          <View style={[styles.statCard, { marginRight: 10 }]}>
            <View style={[styles.iconCircle, { backgroundColor: "#e8f5e9" }]}>
              <Ionicons name="arrow-down" size={24} color="#27ae60" />
            </View>
            <Text style={styles.statLabel}>Pemasukan</Text>
            <Text style={[styles.statValue, { color: "#27ae60" }]}>
              {loading ? "..." : formatRupiah(summary.pemasukan)}
            </Text>
          </View>

          {/* Kartu Pengeluaran */}
          <View style={[styles.statCard, { marginLeft: 10 }]}>
            <View style={[styles.iconCircle, { backgroundColor: "#ffebee" }]}>
              <Ionicons name="arrow-up" size={24} color="#e74c3c" />
            </View>
            <Text style={styles.statLabel}>Penarikan</Text>
            <Text style={[styles.statValue, { color: "#e74c3c" }]}>
              {loading ? "..." : formatRupiah(summary.pengeluaran)}
            </Text>
          </View>
        </View>

        {/* --- MENU UTAMA --- */}
        <Text style={styles.menuTitle}>Menu Utama</Text>

        <View style={styles.menuGrid}>
          {/* Tombol Input */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/Input")}
          >
            <View style={[styles.menuIconBox, { backgroundColor: "#e3f2fd" }]}>
              <Ionicons name="add-circle" size={32} color="#2980b9" />
            </View>
            <Text style={styles.menuText}>Input Baru</Text>
          </TouchableOpacity>

          {/* Tombol Laporan */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              router.push({
                pathname: "/Laporan",
                params: {
                  month: selectedMonth,
                  year: selectedYear,
                },
              })
            }
          >
            <View style={[styles.menuIconBox, { backgroundColor: "#fff3e0" }]}>
              <Ionicons name="document-text" size={32} color="#e67e22" />
            </View>
            <Text style={styles.menuText}>Laporan</Text>
          </TouchableOpacity>

          {/* Tombol Anggota */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/DaftarAnggota")}
          >
            <View style={[styles.menuIconBox, { backgroundColor: "#f3e5f5" }]}>
              <Ionicons name="people" size={32} color="#8e44ad" />
            </View>
            <Text style={styles.menuText}>Anggota</Text>
          </TouchableOpacity>

          {/* Tombol Refresh Manual */}
          <TouchableOpacity style={styles.menuItem} onPress={onRefresh}>
            <View style={[styles.menuIconBox, { backgroundColor: "#e0f2f1" }]}>
              <Ionicons name="refresh" size={32} color="#009688" />
            </View>
            <Text style={styles.menuText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* --- MODAL PILIH BULAN & TAHUN --- */}
      <Modal visible={showFilterModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Pilih Periode Kas</Text>

            {/* Tahun Selector */}
            <View style={styles.yearSelector}>
              <TouchableOpacity
                onPress={() => setSelectedYear(selectedYear - 1)}
              >
                <Ionicons name="chevron-back" size={24} color="#27ae60" />
              </TouchableOpacity>
              <Text
                style={{ fontSize: 18, fontWeight: "bold", color: "#2c3e50" }}
              >
                {selectedYear}
              </Text>
              <TouchableOpacity
                onPress={() => setSelectedYear(selectedYear + 1)}
              >
                <Ionicons name="chevron-forward" size={24} color="#27ae60" />
              </TouchableOpacity>
            </View>

            {/* Bulan Selector Grid */}
            <View style={styles.monthGrid}>
              {months.map((m, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.monthItem,
                    selectedMonth === index + 1 && styles.activeMonth,
                  ]}
                  onPress={() => {
                    setSelectedMonth(index + 1);
                    setShowFilterModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.monthText,
                      selectedMonth === index + 1 && styles.activeMonthText,
                    ]}
                  >
                    {m.substring(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.btnClose}
              onPress={() => setShowFilterModal(false)}
            >
              <Text style={{ color: "white", fontWeight: "bold" }}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },

  // Header
  header: {
    backgroundColor: "#27ae60",
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  greeting: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    marginBottom: 5,
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    gap: 5,
  },
  dateSelectorText: { color: "white", fontSize: 12, fontWeight: "bold" },
  avatar: {
    width: 40,
    height: 40,
    backgroundColor: "white",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  scrollContent: { paddingHorizontal: 20, paddingBottom: 30 },

  // Balance Card (Sisa Kas)
  balanceCard: {
    backgroundColor: "#2c3e50",
    borderRadius: 20,
    marginTop: 15,
    padding: 20,
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  balanceLabel: {
    color: "#bdc3c7",
    fontSize: 12,
    marginBottom: 5,
    width: "100%",
    textAlign: "center",
  },
  balanceValue: {
    color: "white",
    fontSize: 32,
    fontWeight: "bold",
    marginVertical: 5,
  },
  balanceNote: { color: "#95a5a6", fontSize: 12 },

  // Stats Container
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 15,
    padding: 15,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 12,
    color: "#7f8c8d",
    marginBottom: 2,
    width: "100%",
    textAlign: "center",
  },
  statValue: { fontSize: 16, fontWeight: "bold" },

  // Menu Grid
  menuTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    marginTop: 25,
    marginBottom: 15,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  menuItem: {
    width: "48%", // 2 kolom
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
    marginBottom: 15,
    elevation: 2,
  },
  menuIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  menuText: { fontSize: 14, fontWeight: "600", color: "#34495e" },

  // MODAL STYLES
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "80%",
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    color: "#2c3e50",
  },
  yearSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "#f4f4f4",
    padding: 10,
    borderRadius: 10,
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  monthItem: {
    width: "30%",
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
    marginBottom: 10,
  },
  activeMonth: { backgroundColor: "#27ae60", borderColor: "#27ae60" },
  monthText: {
    color: "#555",
    width: "100%",
    textAlign: "center",
  },
  activeMonthText: { color: "white", fontWeight: "bold" },
  btnClose: {
    marginTop: 10,
    backgroundColor: "#e74c3c",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
});
