import CustomAlert from "@/components/CustomAlert";
import CustomPrompt from "@/components/CustomPrompt";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";

import { Ionicons } from "@expo/vector-icons"; // Tambah Icon
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import db, { hapusTransaksi } from "@/database/db";

export default function LaporanScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [dataTransaksi, setDataTransaksi] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // --- STATE FILTER BULAN ---
  const [selectedMonth, setSelectedMonth] = useState(
    params.month ? parseInt(params.month as string) : new Date().getMonth() + 1,
  );
  const [selectedYear, setSelectedYear] = useState(
    params.year ? parseInt(params.year as string) : new Date().getFullYear(),
  );
  const [showFilterModal, setShowFilterModal] = useState(false);

  // --- STATE ALERT & PROMPT ---
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({
    title: "",
    message: "",
    showCancelButton: true,
    confirmText: "Ya",
    cancelText: "Batal",
    confirmButtonColor: "#27ae60",
    onConfirm: () => {},
  });

  const [showPrompt, setShowPrompt] = useState(false);
  const [pdfNameDefault, setPdfNameDefault] = useState("");

  // --- LIST BULAN ---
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

  // --- HELPER ALERT ---
  const showConfirmAlert = (
    title: string,
    message: string,
    onConfirm: () => void,
    isDelete = false,
  ) => {
    setAlertConfig({
      title,
      message,
      showCancelButton: true,
      confirmText: isDelete ? "Hapus" : "Ya",
      cancelText: "Batal",
      confirmButtonColor: isDelete ? "#e74c3c" : "#27ae60",
      onConfirm: () => {
        setShowAlert(false);
        onConfirm();
      },
    });
    setShowAlert(true);
  };

  const showSuccessAlert = (message: string) => {
    setAlertConfig({
      title: "Sukses!",
      message,
      showCancelButton: false,
      confirmText: "OK",
      cancelText: "",
      confirmButtonColor: "#27ae60",
      onConfirm: () => setShowAlert(false),
    });
    setShowAlert(true);
  };

  // --- AMBIL DATA DENGAN FILTER ---
  const fetchData = async () => {
    setLoading(true);
    try {
      // Format filter: YYYY-MM (Misal: 2025-12)
      const monthStr = selectedMonth.toString().padStart(2, "0");
      const filterString = `${selectedYear}-${monthStr}`;

      // Query SQL pakai LIKE '2025-12%'
      const result = await db.getAllAsync(
        `SELECT * FROM transaksi WHERE tanggal LIKE '${filterString}%' ORDER BY tanggal ASC, id ASC`,
      );

      setDataTransaksi(result || []);
    } catch (error) {
      console.error("Gagal ambil data:", error);
      setDataTransaksi([]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [selectedMonth, selectedYear]), // Refresh saat bulan/tahun berubah
  );

  // --- FORMATTERS ---
  const formatTanggal = (dateString: any) => {
    if (!dateString) return "-";
    const parts = dateString.split("-");
    if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
    return dateString;
  };
  const formatSlip = (slip: any) =>
    slip ? slip.toString().padStart(6, "0") : "-";
  const formatIdAnggota = (id: any) =>
    id ? id.toString().trim().padStart(3, "0") : "-";
  const formatRupiah = (angka: any) => {
    if (!angka || angka === 0) return "-";
    return "Rp " + parseInt(angka).toLocaleString("id-ID");
  };

  const formatRupiahPDF = (angka: any) => {
    if (!angka || angka === 0) return "Rp. 0";
    return "Rp. " + parseInt(angka).toLocaleString("id-ID");
  };
  const formatRupiahPDFBlank = (angka: any) => {
    if (!angka || angka === 0) return "";
    return "Rp. " + parseInt(angka).toLocaleString("id-ID");
  };

  // --- EXPORT PDF ---
  const initiateExportPDF = () => {
    if (!dataTransaksi || dataTransaksi.length === 0) {
      showSuccessAlert("Tidak ada data bulan ini untuk diexport.");
      return;
    }
    const namaBulan = months[selectedMonth - 1];
    setPdfNameDefault(`Laporan_${namaBulan}_${selectedYear}`);
    setShowPrompt(true);
  };

  const executeExportPDF = async (fileName: string) => {
    setShowPrompt(false);
    let cleanName = fileName.replace(/[^a-zA-Z0-9 _-]/g, "").trim();
    if (!cleanName) cleanName = `Laporan_Mutasi`;

    // ... (LOGIKA HITUNG TOTAL SAMA SEPERTI SEBELUMNYA) ...
    const totalWajib = dataTransaksi.reduce(
      (sum, item) => sum + (item.wajib || 0),
      0,
    );
    const totalManasukaMasuk = dataTransaksi.reduce(
      (sum, item) => sum + (item.manasuka_masuk || 0),
      0,
    );
    const totalManasukaKeluar = dataTransaksi.reduce(
      (sum, item) => sum + (item.manasuka_keluar || 0),
      0,
    );
    const totalPokokMasuk = dataTransaksi.reduce(
      (sum, item) => sum + (item.pokok_masuk || 0),
      0,
    );
    const totalPokokKeluar = dataTransaksi.reduce(
      (sum, item) => sum + (item.pokok_keluar || 0),
      0,
    );
    const totalCicilan = dataTransaksi.reduce(
      (sum, item) => sum + (item.cicilan_pokok || 0),
      0,
    );
    const totalMargin = dataTransaksi.reduce(
      (sum, item) => sum + (item.margin || 0),
      0,
    );
    const grandTotalTabel = dataTransaksi.reduce(
      (sum, item) => sum + (item.total || 0),
      0,
    );

    const jumlahPenerimaan =
      totalWajib +
      totalManasukaMasuk +
      totalPokokMasuk +
      totalCicilan +
      totalMargin;
    const jumlahPenarikan = totalManasukaKeluar + totalPokokKeluar;
    const biayaTransport = 20000;
    const sisaKas = jumlahPenerimaan - jumlahPenarikan - biayaTransport;
    const showMinus = (val: number) =>
      val > 0 ? `- ${formatRupiahPDF(val)}` : "";

    // Generate Rows
    let tableRows = dataTransaksi
      .map(
        (item) => `
      <tr>
        <td>${formatTanggal(item.tanggal)}</td><td>${formatSlip(
          item.no_slip,
        )}</td><td>${formatIdAnggota(item.id_anggota)}</td><td>${
          item.nama_anggota
        }</td>
        <td>${formatRupiahPDFBlank(item.wajib)}</td><td>${formatRupiahPDFBlank(
          item.manasuka_masuk,
        )}</td><td style="color: red;">${formatRupiahPDFBlank(
          item.manasuka_keluar,
        )}</td>
        <td>${formatRupiahPDFBlank(
          item.pokok_masuk,
        )}</td><td>${formatRupiahPDFBlank(
          item.pokok_keluar,
        )}</td><td>${formatRupiahPDFBlank(item.cicilan_pokok)}</td>
        <td>${item.cicilan_ke || "-"}</td><td>${formatRupiahPDFBlank(
          item.margin,
        )}</td><td style="font-weight: bold; color: ${
          item.total < 0 ? "red" : "black"
        }">${formatRupiahPDFBlank(item.total)}</td>
      </tr>
    `,
      )
      .join("");

    const MIN_ROWS = 36;
    if (dataTransaksi.length < MIN_ROWS) {
      for (let i = 0; i < MIN_ROWS - dataTransaksi.length; i++) {
        tableRows += `<tr>${"<td>&nbsp;</td>".repeat(13)}</tr>`;
      }
    }

    const htmlContent = `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; font-size: 10px; }
            h2 { text-align: center; margin-bottom: 5px; font-size: 14px; }
            p.header-info { text-align: left; margin-top: 0; color: #000000ff; font-size: 12px; font-weight: bold; }
            table.main-table { width: 100%; border-collapse: collapse; margin-top: 10px; table-layout: fixed; }
            table.main-table th, table.main-table td { border: 1px solid #000; padding: 2px; text-align: center; vertical-align: middle; word-wrap: break-word; font-size: 9px; height: 18px; } 
            table.main-table th { background-color: #f2f2f2; font-weight: bold; }
            .col-wrap { width: 40px; word-wrap: break-word; white-space: normal; line-height: 1.1; }
            .sub-header th { font-size: 8px; }
            table.summary-table { width: 60%; margin-top: 20px; border-collapse: collapse; font-size: 10px; }
            table.summary-table td { border: none; padding: 2px 5px; text-align: left; }
            .val-col { text-align: right !important; width: 100px; }
            .border-top { border-top: 1px solid #000 !important; }
            .border-bottom { border-bottom: 1px solid #000 !important; }
            .red-text { color: red; }
            .bold-text { font-weight: bold; }
            .signature-box { margin-top: 30px; width: 100%; }
            table.sig-table { width: 100%; border: none; font-size: 9px; }
            table.sig-table td { text-align: center; vertical-align: top; padding: 0 5px; }
            .sig-space { height: 60px; }
            .sig-name { font-weight: bold; text-decoration: underline; display: block; }
          </style>
        </head>
        <body>
          <h2>MUTASI HARIAN ANGGOTA<br>KOPERASI AL-ITTIHAD SUKABUMI</h2>
          <p class="header-info">Bulan: ${
            months[selectedMonth - 1]
          } ${selectedYear}</p>
          
          <table class="main-table">
            <colgroup>
               <col style="width: 6%;"> <col style="width: 6%;"> <col style="width: 6%;"> <col style="width: 9%;"> 
               <col style="width: 8.75%;"> <col style="width: 8.75%;"> <col style="width: 8.75%;"> <col style="width: 8.75%;"> 
               <col style="width: 8.75%;"> <col style="width: 8.75%;"> <col style="width: 2.75%;"> <col style="width: 8.75%;"> <col style="width: 9%;">
            </colgroup>
            <thead>
              <tr>
                <th rowspan="2">Tanggal</th> <th rowspan="2">No.Slip</th> <th rowspan="2" class="col-wrap">Nomor Anggota</th> <th rowspan="2">Nama Anggota</th>
                <th class="col-wrap">Simpanan Wajib</th>
                <th colspan="2">Simpanan Manasuka</th> <th colspan="2">Simpanan Pokok</th>
                <th rowspan="2">Cicilan</th> <th rowspan="2">Ke</th> <th rowspan="2">Margin</th> <th rowspan="2">Total</th>
              </tr>
              <tr class="sub-header">
                <th>Penerimaan</th> <th>Penerimaan</th> <th>Penarikan</th> <th>Penerimaan</th> <th>Penarikan</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
            <tfoot>
              <tr style="background-color: #eee; font-weight:bold">
                <td colspan="4">JUMLAH</td>
                <td>${formatRupiahPDF(totalWajib)}</td>
                <td>${formatRupiahPDF(totalManasukaMasuk)}</td>
                <td class="red-text">${formatRupiahPDF(
                  totalManasukaKeluar,
                )}</td>
                <td>${formatRupiahPDF(totalPokokMasuk)}</td>
                <td class="red-text">${formatRupiahPDF(totalPokokKeluar)}</td>
                <td>${formatRupiahPDF(totalCicilan)}</td>
                <td>-</td>
                <td>${formatRupiahPDF(totalMargin)}</td>
                <td>${formatRupiahPDF(grandTotalTabel)}</td>
              </tr>
            </tfoot>
          </table>

          <table class="summary-table">
            <tr><td colspan="4" class="bold-text">A. PENERIMAAN</td></tr>
            <tr><td>Simpanan Wajib: </td><td class="val-col">${formatRupiahPDF(
              totalWajib,
            )}</td><td style="padding-left: 20px;">Simpanan Pokok: </td><td class="val-col">${formatRupiahPDF(
              totalPokokMasuk,
            )}</td></tr>
            <tr><td>Simpanan Manasuka: </td><td class="val-col">${formatRupiahPDF(
              totalManasukaMasuk,
            )}</td><td colspan="2"></td></tr>
            <tr><td>Cicilan Pembayaran: </td><td class="val-col">${formatRupiahPDF(
              totalCicilan,
            )}</td><td colspan="2"></td></tr>
            <tr><td>Margin: </td><td class="val-col border-bottom">${formatRupiahPDF(
              totalMargin,
            )}</td><td colspan="2"></td></tr>
            <tr><td class="bold-text">Jumlah (A)</td><td class="val-col bold-text border-bottom" style="border-top: 1px solid #000;">${formatRupiahPDF(
              jumlahPenerimaan,
            )}</td><td colspan="2"></td></tr>
            
            <tr><td class="bold-text">Penarikan: </td><td class="val-col bold-text red-text border-bottom">${showMinus(
              jumlahPenarikan,
            )}</td><td colspan="2"></td></tr>
            <tr><td class="bold-text">Transportasi: </td><td class="val-col bold-text red-text border-bottom">${showMinus(
              biayaTransport,
            )}</td><td colspan="2"></td></tr>
            <tr><td></td><td class="val-col bold-text" style="border-bottom: 2px double #000;">${formatRupiahPDF(
              sisaKas,
            )}</td><td colspan="2"></td></tr>
          </table>

          <div class="signature-box">
             <div style="margin-bottom: 10px;">Sukabumi, ${new Date().toLocaleDateString(
               "id-ID",
               { day: "numeric", month: "long", year: "numeric" },
             )}</div>
             <table class="sig-table">
                <tr>
                    <td width="25%">Penanggungjawab Wilayah<div class="sig-space"></div><span class="sig-name">( Sukinem )</span></td>
                    <td width="25%">Kepala Unit Simpin<div class="sig-space"></div><span class="sig-name">( Hj. Wati Kusmiati )</span></td>
                    <td width="25%">Bendahara<div class="sig-space"></div><span class="sig-name">( Muhammad Luthfi Khiyari )</span></td>
                    <td width="25%">Ketua Koperasi Al-Ittihad Sukabumi<div class="sig-space"></div><span class="sig-name">( Ir. H. M. Abduh Nurhidayat, M. Si )</span></td>
                </tr>
             </table>
          </div>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        width: 595,
        height: 842,
      });
      const newFileName = `${cleanName}.pdf`;
      const newPath = `${(FileSystem as any).documentDirectory}${newFileName}`;
      await FileSystem.moveAsync({ from: uri, to: newPath });
      await Sharing.shareAsync(newPath, {
        UTI: ".pdf",
        mimeType: "application/pdf",
      });
    } catch (error) {
      showSuccessAlert("Gagal export PDF");
      console.error(error);
    }
  };

  const handleHapus = (id: number) => {
    showConfirmAlert(
      "Hapus Data?",
      "Yakin ingin menghapus data ini?",
      () => {
        const sukses = hapusTransaksi(id);
        if (sukses) {
          fetchData();
          setTimeout(() => showSuccessAlert("Data berhasil dihapus."), 300);
        }
      },
      true,
    );
  };

  const TableHeader = () => (
    <View style={styles.headerRow}>
      <View style={[styles.cellHeader, styles.wDate, styles.centerFlex]}>
        <Text style={styles.textHeader}>Tgl</Text>
      </View>
      <View style={[styles.cellHeader, styles.wSlip, styles.centerFlex]}>
        <Text style={styles.textHeader}>Slip</Text>
      </View>
      <View style={[styles.cellHeader, styles.wNo, styles.centerFlex]}>
        <Text style={styles.textHeaderSmall}>No Anggota</Text>
      </View>
      <View style={[styles.cellHeader, styles.wNama, styles.centerFlex]}>
        <Text style={styles.textHeader}>Nama Anggota</Text>
      </View>
      <View style={[styles.wWajib, styles.colGroup]}>
        <View style={styles.headerTop}>
          <Text style={styles.textHeaderSmall}>Wajib</Text>
        </View>
        <View style={styles.headerBottom}>
          <Text style={styles.textHeaderSub}>Penerimaan</Text>
        </View>
      </View>
      <View style={[styles.wManasuka, styles.colGroup]}>
        <View style={styles.headerTop}>
          <Text style={styles.textHeaderSmall}>Manasuka</Text>
        </View>
        <View style={(styles.headerBottom, { flexDirection: "row" })}>
          <Text style={[styles.textHeaderSub, styles.halfCol]}>Penerimaan</Text>
          <Text
            style={[
              styles.textHeaderSub,
              styles.halfCol,
              { borderLeftWidth: 1 },
            ]}
          >
            Penarikan
          </Text>
        </View>
      </View>
      <View style={[styles.wPokok, styles.colGroup]}>
        <View style={styles.headerTop}>
          <Text style={styles.textHeaderSmall}>Pokok</Text>
        </View>
        <View style={(styles.headerBottom, { flexDirection: "row" })}>
          <Text style={[styles.textHeaderSub, styles.halfCol]}>Penerimaan</Text>
          <Text
            style={[
              styles.textHeaderSub,
              styles.halfCol,
              { borderLeftWidth: 1 },
            ]}
          >
            Penarikan
          </Text>
        </View>
      </View>
      <View style={[styles.cellHeader, styles.wCicil, styles.centerFlex]}>
        <Text style={styles.textHeader}>Cicil</Text>
      </View>
      <View style={[styles.cellHeader, styles.wKe, styles.centerFlex]}>
        <Text style={styles.textHeader}>Ke</Text>
      </View>
      <View style={[styles.cellHeader, styles.wMargin, styles.centerFlex]}>
        <Text style={styles.textHeader}>Margin</Text>
      </View>
      <View style={[styles.cellHeader, styles.wJumlah, styles.centerFlex]}>
        <Text style={styles.textHeader}>Total</Text>
      </View>
      <View style={[styles.cellHeader, styles.wAksi, styles.centerFlex]}>
        <Text style={styles.textHeader}>Aksi</Text>
      </View>
    </View>
  );

  const renderItem = ({ item }: any) => (
    <View style={styles.row}>
      <Text style={[styles.cell, styles.wDate]}>
        {formatTanggal(item.tanggal)}
      </Text>
      <Text style={[styles.cell, styles.wSlip]}>
        {formatSlip(item.no_slip)}
      </Text>
      <Text style={[styles.cell, styles.wNo]}>
        {formatIdAnggota(item.id_anggota)}
      </Text>
      <Text style={[styles.cell, styles.wNama]}>{item.nama_anggota}</Text>
      <Text style={[styles.cell, styles.wWajib]}>
        {formatRupiah(item.wajib)}
      </Text>
      <Text style={[styles.cell, { width: 90 }]}>
        {formatRupiah(item.manasuka_masuk)}
      </Text>
      <Text style={[styles.cell, { width: 90 }]}>
        {formatRupiah(item.manasuka_keluar)}
      </Text>
      <Text style={[styles.cell, { width: 90 }]}>
        {formatRupiah(item.pokok_masuk)}
      </Text>
      <Text style={[styles.cell, { width: 90 }]}>
        {formatRupiah(item.pokok_keluar)}
      </Text>
      <Text style={[styles.cell, styles.wCicil]}>
        {formatRupiah(item.cicilan_pokok)}
      </Text>
      <Text style={[styles.cell, styles.wKe]}>{item.cicilan_ke || "-"}</Text>
      <Text style={[styles.cell, styles.wMargin]}>
        {formatRupiah(item.margin)}
      </Text>
      <Text
        style={[
          styles.cell,
          styles.wJumlah,
          styles.textBold,
          { color: item.total < 0 ? "#e74c3c" : "#27ae60" },
        ]}
      >
        {formatRupiah(item.total)}
      </Text>
      <View
        style={[
          styles.cell,
          styles.wAksi,
          { flexDirection: "column", gap: 5, padding: 3 },
        ]}
      >
        <TouchableOpacity
          style={{
            backgroundColor: "#08be3fff",
            padding: 3,
            borderRadius: 3,
            alignItems: "center",
          }}
          onPress={() =>
            router.push({ pathname: "/Input", params: { ...item } })
          }
        >
          <Text style={{ color: "white", fontSize: 10, fontWeight: "bold" }}>
            EDIT
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            backgroundColor: "#e74c3c",
            padding: 3,
            borderRadius: 3,
            alignItems: "center",
          }}
          onPress={() => handleHapus(item.id)}
        >
          <Text style={{ color: "white", fontSize: 10, fontWeight: "bold" }}>
            HPS
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Text style={styles.title}>Laporan</Text>
          {/* BUTTON PILIH BULAN */}
          <TouchableOpacity
            style={styles.btnFilter}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons name="calendar" size={16} color="white" />
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 12 }}>
              {months[selectedMonth - 1]} {selectedYear}
            </Text>
            <Ionicons name="chevron-down" size={14} color="white" />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", gap: 5 }}>
          {/* Tombol Export */}
          <TouchableOpacity
            style={[styles.btnReload, { backgroundColor: "#e67e22" }]}
            onPress={initiateExportPDF}
          >
            <Ionicons name="print" size={18} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#27ae60"
          style={{ marginTop: 20 }}
        />
      ) : (
        <ScrollView horizontal style={styles.scrollContainer}>
          <View>
            <TableHeader />
            <FlatList
              data={dataTransaksi}
              renderItem={renderItem}
              keyExtractor={(item: any) => item.id.toString()}
            />
            {dataTransaksi.length === 0 && (
              <Text
                style={{
                  padding: 20,
                  fontStyle: "italic",
                  textAlign: "center",
                }}
              >
                Tidak ada data untuk bulan {months[selectedMonth - 1]}{" "}
                {selectedYear}.
              </Text>
            )}
          </View>
        </ScrollView>
      )}

      {/* MODAL PILIH BULAN & TAHUN */}
      <Modal visible={showFilterModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Pilih Periode Laporan</Text>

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

      <CustomAlert
        visible={showAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        showCancelButton={alertConfig.showCancelButton}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        confirmButtonColor={alertConfig.confirmButtonColor}
        onConfirm={alertConfig.onConfirm}
        onCancel={() => setShowAlert(false)}
      />

      <CustomPrompt
        visible={showPrompt}
        title="Simpan Sebagai PDF"
        message="Masukkan nama file (tanpa .pdf)"
        defaultValue={pdfNameDefault}
        onCancel={() => setShowPrompt(false)}
        onSubmit={executeExportPDF}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 10 },
  topBar: {
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },
  title: { fontSize: 18, fontWeight: "bold", color: "#2c3e50" },
  btnReload: {
    backgroundColor: "#2980b9",
    padding: 8,
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  btnFilter: {
    backgroundColor: "#27ae60",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 5,
  },
  scrollContainer: { margin: 10 },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#eee",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#000",
    height: 60,
  },
  cellHeader: { borderRightWidth: 1, borderColor: "#000", height: "100%" },
  centerFlex: { justifyContent: "center", alignItems: "center", padding: 2 },
  colGroup: {
    flexDirection: "column",
    borderRightWidth: 1,
    borderColor: "#000",
    height: "100%",
  },
  headerTop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#000",
    backgroundColor: "#e0e0e0",
  },
  headerBottom: { flex: 1, justifyContent: "center", alignItems: "center" },
  halfCol: {
    flex: 1,
    textAlign: "center",
    height: "100%",
    textAlignVertical: "center",
    paddingTop: 8,
  },
  textHeader: { fontWeight: "bold", fontSize: 12, textAlign: "center" },
  textHeaderSmall: { fontWeight: "bold", fontSize: 11, textAlign: "center" },
  textHeaderSub: { fontSize: 10, textAlign: "center", fontWeight: "bold" },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    height: 50,
    alignItems: "center",
  },
  cell: {
    textAlign: "center",
    padding: 5,
    borderRightWidth: 1,
    borderColor: "#ddd",
    fontSize: 12,
  },
  textBold: { fontWeight: "bold", color: "green" },
  wDate: { width: 60 },
  wSlip: { width: 60 },
  wNo: { width: 60 },
  wNama: { width: 110 },
  wWajib: { width: 80 },
  wManasuka: { width: 180 },
  wPokok: { width: 180 },
  wCicil: { width: 90 },
  wKe: { width: 40 },
  wMargin: { width: 80 },
  wJumlah: { width: 100 },
  wAksi: { width: 60 },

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
  monthText: { color: "#555" },
  activeMonthText: { color: "white", fontWeight: "bold" },
  btnClose: {
    marginTop: 10,
    backgroundColor: "#e74c3c",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
});
