import CustomAlert from "@/components/CustomAlert";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  getAllAnggota,
  getLastSlip,
  tambahTransaksi,
  updateTransaksi,
} from "../database/db";

const formatRupiah = (value: string) => {
  if (!value) return "";
  const clean = value.replace(/\D/g, ""); // Hapus selain angka
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, "."); // Tambah titik
};

// Fungsi untuk menghapus titik (Simpan ke Database)
const parseRupiah = (formatted: string) => {
  return formatted.replace(/\./g, "");
};

const InputDuit = ({ label, val, onChangeText, placeholder }: any) => {
  // Ubah angka database (misal 50000) jadi format tampilan (50.000)
  const displayValue = formatRupiah(val ? val.toString() : "");

  // Saat ngetik, hapus titik dulu sebelum dikirim ke State
  const handleChange = (text: string) => {
    const cleanVal = parseRupiah(text);
    onChangeText(cleanVal);
  };

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.labelSub}>{label}</Text>
      <TextInput
        style={styles.inputDuit}
        keyboardType="numeric"
        placeholder={placeholder}
        value={displayValue} // Gunakan nilai yang diformat
        onChangeText={handleChange} // Gunakan handler baru
      />
    </View>
  );
};

export default function InputScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEditing = !!params.id;

  // --- STATE ALERT ---
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState({
    title: "",
    message: "",
    showCancelButton: false,
    confirmButtonColor: "#27ae60",
    confirmText: "OK",
    cancelText: "Batal",
    onConfirm: () => {},
  });

  const [memberList, setMemberList] = useState<any[]>([]);
  const [isLunas, setIsLunas] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    tanggal: new Date().toISOString().split("T")[0],
    no_slip: "",
    id_anggota: "",
    nama: "",
    wajib: "",
    manasuka_in: "",
    manasuka_out: "",
    pokok_in: "",
    pokok_out: "",
    cicilan: "",
    cicilan_ke: "",
    margin: "",
  });

  const [showWajib, setShowWajib] = useState(false);
  const [showManasuka, setShowManasuka] = useState(false);
  const [showPokok, setShowPokok] = useState(false);
  const [showCicilan, setShowCicilan] = useState(false);

  useEffect(() => {
    const fetchMembers = async () => {
      const members = await getAllAnggota();
      setMemberList(members);
    };
    fetchMembers();
  }, []);

  useEffect(() => {
    if (isEditing) {
      const cicilanKeVal = params.cicilan_ke?.toString() || "";

      setForm({
        tanggal: (params.tanggal as string) || "",
        no_slip: (params.no_slip as string) || "",
        id_anggota: (params.id_anggota as string) || "",
        nama: (params.nama_anggota as string) || "",
        wajib: params.wajib?.toString() || "",
        manasuka_in: params.manasuka_masuk?.toString() || "",
        manasuka_out: params.manasuka_keluar?.toString() || "",
        pokok_in: params.pokok_masuk?.toString() || "",
        pokok_out: params.pokok_keluar?.toString() || "",
        cicilan: params.cicilan_pokok?.toString() || "",
        cicilan_ke: cicilanKeVal,
        margin: params.margin?.toString() || "",
      });

      if (cicilanKeVal === "✔") {
        setIsLunas(true);
      }

      if (Number(params.wajib) > 0) setShowWajib(true);
      if (
        Number(params.manasuka_masuk) > 0 ||
        Number(params.manasuka_keluar) > 0
      )
        setShowManasuka(true);
      if (Number(params.pokok_masuk) > 0 || Number(params.pokok_keluar) > 0)
        setShowPokok(true);
      if (Number(params.cicilan_pokok) > 0 || cicilanKeVal === "✔")
        setShowCicilan(true);
    } else {
      const fetchSlip = async () => {
        const lastSlip = await getLastSlip();
        if (lastSlip) {
          const nextSlipNumber = parseInt(lastSlip) + 1;
          const nextSlipString = nextSlipNumber.toString().padStart(5, "0");
          setForm((prev) => ({ ...prev, no_slip: nextSlipString }));
        } else {
          setForm((prev) => ({ ...prev, no_slip: "00001" }));
        }
      };
      fetchSlip();
    }
  }, [params.id]);

  const updateForm = (key: string, value: string) => {
    setForm((prev) => {
      const newData = { ...prev, [key]: value };
      if (key === "id_anggota") {
        const memberFound = memberList.find(
          (anggota) => anggota.id.toString() === value,
        );
        if (memberFound) {
          newData.nama = memberFound.nama;
        } else {
          newData.nama = "";
        }
      }
      return newData;
    });
  };

  const handleToggleLunas = () => {
    const newState = !isLunas;
    setIsLunas(newState);
    if (newState) {
      updateForm("cicilan_ke", "✔");
    } else {
      updateForm("cicilan_ke", "");
    }
  };

  const hitungTotal = () => {
    let total = 0;
    if (showWajib) total += parseInt(form.wajib || "0");
    if (showManasuka) {
      total += parseInt(form.manasuka_in || "0");
      total -= parseInt(form.manasuka_out || "0");
    }
    if (showPokok) {
      total += parseInt(form.pokok_in || "0");
      total -= parseInt(form.pokok_out || "0");
    }
    if (showCicilan) {
      total += parseInt(form.cicilan || "0");
      total += parseInt(form.margin || "0");
    }
    return total;
  };

  const totalSetoran = hitungTotal();

  const showSuccessAlert = (message: string, callback: () => void) => {
    setAlertConfig({
      title: "Berhasil!",
      message: message,
      showCancelButton: false,
      confirmButtonColor: "#27ae60",
      confirmText: "OK",
      cancelText: "",
      onConfirm: () => {
        setShowAlert(false);
        callback();
      },
    });
    setShowAlert(true);
  };

  const showErrorAlert = (message: string) => {
    setAlertConfig({
      title: "Gagal!",
      message: message,
      showCancelButton: false,
      confirmButtonColor: "#e74c3c",
      confirmText: "Coba Lagi",
      cancelText: "",
      onConfirm: () => setShowAlert(false),
    });
    setShowAlert(true);
  };

  const showConfirmUpdate = (callback: () => void) => {
    setAlertConfig({
      title: "Simpan Perubahan?",
      message: "Pastikan data yang Anda edit sudah benar.",
      showCancelButton: true,
      confirmButtonColor: "#e67e22",
      confirmText: "Ya, Simpan",
      cancelText: "Batal",
      onConfirm: () => {
        setShowAlert(false);
        callback();
      },
    });
    setShowAlert(true);
  };

  const handleSimpan = async () => {
    if (isSubmitting) return;

    if (!form.nama) {
      showErrorAlert("Nama Anggota wajib diisi!");
      return;
    }

    const dataSiapSimpan = {
      tanggal: form.tanggal,
      no_slip: form.no_slip,
      id_anggota: form.id_anggota,
      nama_anggota: form.nama,
      wajib: showWajib ? parseInt(form.wajib || "0") : 0,
      manasuka_masuk: showManasuka ? parseInt(form.manasuka_in || "0") : 0,
      manasuka_keluar: showManasuka ? parseInt(form.manasuka_out || "0") : 0,
      pokok_masuk: showPokok ? parseInt(form.pokok_in || "0") : 0,
      pokok_keluar: showPokok ? parseInt(form.pokok_out || "0") : 0,
      cicilan_pokok: showCicilan ? parseInt(form.cicilan || "0") : 0,
      cicilan_ke: isLunas ? "✔" : showCicilan ? form.cicilan_ke : 0,
      margin: showCicilan ? parseInt(form.margin || "0") : 0,
      total: totalSetoran,
    };

    if (isEditing) {
      showConfirmUpdate(async () => {
        setIsSubmitting(true);
        const idTransaksi = params.id;
        const berhasil = await updateTransaksi(idTransaksi, dataSiapSimpan);
        setIsSubmitting(false);
        if (berhasil) {
          setTimeout(() => {
            showSuccessAlert("Data berhasil diperbarui!", () => router.back());
          }, 300);
        } else {
          setTimeout(() => showErrorAlert("Gagal update data"), 300);
        }
      });
    } else {
      setIsSubmitting(true);
      const idBaru = await tambahTransaksi(dataSiapSimpan);
      setIsSubmitting(false);
      if (idBaru) {
        showSuccessAlert("Data berhasil disimpan!", () => router.back());
      } else {
        showErrorAlert("Gagal menyimpan data");
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        <Text style={styles.title}>
          {isEditing ? "Edit Transaksi" : "Input Slip Penyetoran"}
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Tanggal</Text>
          <TextInput
            style={styles.input}
            value={form.tanggal}
            onChangeText={(t) => updateForm("tanggal", t)}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>No. Slip</Text>
              <TextInput
                style={styles.input}
                value={form.no_slip}
                onChangeText={(t) => updateForm("no_slip", t)}
                placeholder="Otomatis"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>No. Anggota</Text>
              <TextInput
                style={styles.input}
                placeholder="No Anggota"
                value={form.id_anggota}
                onChangeText={(t) => updateForm("id_anggota", t)}
                keyboardType="numeric"
              />
            </View>
          </View>
          <Text style={styles.label}>Nama Anggota</Text>
          <TextInput
            style={[styles.input, { backgroundColor: "#e6f7ff" }]}
            placeholder="Otomatis muncul..."
            value={form.nama}
            onChangeText={(t) => updateForm("nama", t)}
            editable={false}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Rincian Transaksi</Text>

          <View style={styles.rowSwitch}>
            <Text style={styles.switchText}>Simpanan Wajib</Text>
            <Switch value={showWajib} onValueChange={setShowWajib} />
          </View>
          {showWajib && (
            <InputDuit
              label="Nominal Wajib"
              val={form.wajib}
              onChangeText={(t: any) => updateForm("wajib", t)}
              placeholder="0"
            />
          )}

          <View style={styles.rowSwitch}>
            <Text style={styles.switchText}>Simpanan Manasuka</Text>
            <Switch value={showManasuka} onValueChange={setShowManasuka} />
          </View>
          {showManasuka && (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <InputDuit
                  label="Masuk"
                  val={form.manasuka_in}
                  onChangeText={(t: any) => updateForm("manasuka_in", t)}
                  placeholder="0"
                />
              </View>
              <View style={{ flex: 1 }}>
                <InputDuit
                  label="Keluar"
                  val={form.manasuka_out}
                  onChangeText={(t: any) => updateForm("manasuka_out", t)}
                  placeholder="0"
                />
              </View>
            </View>
          )}

          <View style={styles.rowSwitch}>
            <Text style={styles.switchText}>Simpanan Pokok</Text>
            <Switch value={showPokok} onValueChange={setShowPokok} />
          </View>
          {showPokok && (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <InputDuit
                  label="Masuk"
                  val={form.pokok_in}
                  onChangeText={(t: any) => updateForm("pokok_in", t)}
                  placeholder="0"
                />
              </View>
              <View style={{ flex: 1 }}>
                <InputDuit
                  label="Keluar"
                  val={form.pokok_out}
                  onChangeText={(t: any) => updateForm("pokok_out", t)}
                  placeholder="0"
                />
              </View>
            </View>
          )}

          <View style={styles.rowSwitch}>
            <Text style={styles.switchText}>Cicilan & Margin</Text>
            <Switch value={showCicilan} onValueChange={setShowCicilan} />
          </View>
          {showCicilan && (
            <View>
              <InputDuit
                label="Pokok Cicilan"
                val={form.cicilan}
                onChangeText={(t: any) => updateForm("cicilan", t)}
                placeholder="0"
              />

              <View style={{ flexDirection: "row", gap: 10 }}>
                {/* --- BAGIAN KIRI: CICILAN KE --- */}
                <View style={{ flex: 1 }}>
                  <View style={styles.inputGroup}>
                    {/* Header: Label + Tombol Checkbox */}
                    {/* Kita beri tinggi tetap (height: 25) agar sejajar dengan kanan */}
                    <View
                      style={{
                        height: 25,
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 5,
                      }}
                    >
                      <Text style={styles.labelSub}>Cicilan Ke</Text>
                      <TouchableOpacity
                        style={{ flexDirection: "row", alignItems: "center" }}
                        onPress={handleToggleLunas}
                      >
                        <Ionicons
                          name={isLunas ? "checkbox" : "square-outline"}
                          size={18}
                          color={isLunas ? "#27ae60" : "#7f8c8d"}
                        />
                        <Text
                          style={{
                            marginLeft: 4,
                            fontSize: 11,
                            color: isLunas ? "#27ae60" : "#7f8c8d",
                            fontWeight: isLunas ? "bold" : "normal",
                          }}
                        >
                          Lunas
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Konten Input */}
                    {isLunas ? (
                      <View
                        style={[
                          styles.inputDuit,
                          {
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: "#e8f5e9",
                            borderColor: "#27ae60",
                            paddingVertical: 0,
                            height: 45, // Tinggi standar input
                          },
                        ]}
                      >
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="#27ae60"
                        />
                        <Text
                          style={{
                            color: "#27ae60",
                            fontWeight: "bold",
                            marginLeft: 5,
                          }}
                        >
                          LUNAS
                        </Text>
                      </View>
                    ) : (
                      <TextInput
                        style={styles.inputDuit}
                        keyboardType="numeric"
                        placeholder="1"
                        value={form.cicilan_ke}
                        onChangeText={(t) => updateForm("cicilan_ke", t)}
                      />
                    )}
                  </View>
                </View>

                <View style={{ flex: 1 }}>
                  <View style={styles.inputGroup}>
                    <View
                      style={{
                        height: 25,
                        justifyContent: "center",
                        marginBottom: 5,
                      }}
                    >
                      <Text style={styles.labelSub}>Margin (Jasa)</Text>
                    </View>
                    <TextInput
                      style={styles.inputDuit}
                      keyboardType="numeric"
                      placeholder="0"
                      value={formatRupiah(
                        form.margin ? form.margin.toString() : "",
                      )}
                      onChangeText={(t) => updateForm("margin", parseRupiah(t))}
                    />
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.totalLabel}>Total Setoran:</Text>
          <Text
            style={[
              styles.totalValue,
              { color: totalSetoran < 0 ? "#e74c3c" : "#27ae60" },
            ]}
          >
            Rp {totalSetoran.toLocaleString("id-ID")}
          </Text>
          <TouchableOpacity
            style={[
              styles.btnSimpan,
              isEditing && { backgroundColor: "#e67e22" },
              isSubmitting && { opacity: 0.7 },
            ]}
            onPress={handleSimpan}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.btnText}>
                {isEditing ? "UPDATE TRANSAKSI" : "SIMPAN TRANSAKSI"}
              </Text>
            )}
          </TouchableOpacity>
        </View>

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
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f4f4", padding: 16 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#2c3e50",
  },
  card: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
  },
  label: { fontSize: 14, color: "#555", marginBottom: 5, fontWeight: "bold" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#27ae60",
  },
  rowSwitch: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  switchText: {
    fontSize: 16,
    width: "80%",
    // textAlign: "center",
  },
  inputGroup: { marginBottom: 10 },
  labelSub: { fontSize: 12, color: "#777", marginBottom: 2 },
  inputDuit: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 8,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
    textAlign: "right",
    height: 45, // [FIX] Menetapkan tinggi pasti agar seragam
  },
  footer: {
    marginTop: 10,
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    alignItems: "center",
    borderTopWidth: 3,
    borderTopColor: "#27ae60",
  },
  totalLabel: { fontSize: 14, color: "#555" },
  totalValue: {
    fontSize: 28,
    fontWeight: "bold",
    marginVertical: 10,
  },
  btnSimpan: {
    backgroundColor: "#27ae60",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  btnText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
