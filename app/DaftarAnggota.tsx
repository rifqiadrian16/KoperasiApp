// import CustomAlert from "@/components/CustomAlert";
// import {
//   getAllAnggota,
//   hapusAnggota,
//   tambahAnggota,
//   updateAnggota,
// } from "@/database/db";
// import { Ionicons } from "@expo/vector-icons"; // [PERBAIKAN] Tambah ini
// import { useFocusEffect, useRouter } from "expo-router";
// import React, { useCallback, useState } from "react";
// import {
//   FlatList,
//   Modal,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";

// export default function DaftarAnggotaScreen() {
//   const router = useRouter();

//   const [listAnggota, setListAnggota] = useState<any[]>([]); // Data dari DB
//   const [filteredData, setFilteredData] = useState<any[]>([]);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [isEditing, setIsEditing] = useState(false);

//   const [formId, setFormId] = useState("");
//   const [formNama, setFormNama] = useState("");
//   const [searchText, setSearchText] = useState("");

//   const [showAlert, setShowAlert] = useState(false);
//   const [alertConfig, setAlertConfig] = useState({
//     title: "",
//     message: "",
//     showCancelButton: false,
//     confirmButtonColor: "#27ae60",
//     confirmText: "OK",
//     cancelText: "Batal",
//     onConfirm: () => {},
//   });

//   useFocusEffect(
//     useCallback(() => {
//       loadData();
//     }, [])
//   );

//   const loadData = async () => {
//     const data = await getAllAnggota();
//     setListAnggota(data);

//     // [PERBAIKAN] Jika sedang mencari, filter ulang. Jika tidak, tampilkan semua.
//     if (searchText) {
//       handleSearch(searchText, data);
//     } else {
//       setFilteredData(data);
//     }
//   };

//   // Fungsi Pencarian (Filter)
//   // Perbaikan: Tambahkan parameter kedua 'sourceData' dengan default value 'listAnggota'
//   const handleSearch = (text: string, sourceData = listAnggota) => {
//     setSearchText(text);
//     if (text) {
//       // Filter dari sourceData yang dikirim (agar data realtime dari database)
//       const newData = sourceData.filter((item: any) => {
//         const itemData = item.nama ? item.nama.toUpperCase() : "".toUpperCase();
//         const itemId = item.id ? item.id.toString() : "";
//         const textData = text.toUpperCase();

//         // Cari berdasarkan Nama ATAU ID
//         return itemData.indexOf(textData) > -1 || itemId.indexOf(textData) > -1;
//       });
//       setFilteredData(newData);
//     } else {
//       // Jika kolom pencarian kosong, kembalikan ke data asli
//       setFilteredData(sourceData);
//     }
//   };

//   const showSuccessAlert = (message: string) => {
//     setAlertConfig({
//       title: "Berhasil!",
//       message: message,
//       showCancelButton: false,
//       confirmButtonColor: "#27ae60",
//       confirmText: "OK",
//       cancelText: "",
//       onConfirm: () => setShowAlert(false),
//     });
//     setShowAlert(true);
//   };

//   const showErrorAlert = (message: string) => {
//     setAlertConfig({
//       title: "Gagal!",
//       message: message,
//       showCancelButton: false,
//       confirmButtonColor: "#e74c3c",
//       confirmText: "Coba Lagi",
//       cancelText: "",
//       onConfirm: () => setShowAlert(false),
//     });
//     setShowAlert(true);
//   };

//   const showConfirmDelete = (id: string) => {
//     setAlertConfig({
//       title: "Hapus Anggota?",
//       message: "Yakin ingin menghapus anggota ini?",
//       showCancelButton: true,
//       confirmButtonColor: "#e74c3c", // Merah
//       confirmText: "Hapus",
//       cancelText: "Batal",
//       onConfirm: () => {
//         setShowAlert(false);
//         const success = hapusAnggota(id);
//         if (success) {
//           loadData();
//           setTimeout(() => showSuccessAlert("Anggota berhasil dihapus."), 300);
//         } else {
//           setTimeout(() => showErrorAlert("Gagal menghapus anggota."), 300);
//         }
//       },
//     });
//     setShowAlert(true);
//   };

//   const handleSimpan = () => {
//     // Validasi Input: Pastikan ID dan Nama tidak kosong
//     if (!formId.trim() || !formNama.trim()) {
//       showErrorAlert("Mohon isi Nomor dan Nama Anggota dengan lengkap!");
//       return;
//     }

//     let success = false;
//     try {
//       if (isEditing) {
//         // Mode Edit: Update data yang sudah ada
//         success = updateAnggota(formId, formNama);
//       } else {
//         // Mode Tambah: Tambah data baru
//         success = tambahAnggota(formId, formNama);
//       }

//       if (success) {
//         setModalVisible(false);
//         loadData(); // Refresh list data dari database
//         // Reset Form setelah berhasil
//         setFormId("");
//         setFormNama("");
//         setIsEditing(false);
//         setTimeout(() => {
//           showSuccessAlert(
//             isEditing
//               ? "Data anggota berhasil diperbarui!"
//               : "Anggota baru berhasil ditambahkan!"
//           );
//         }, 300);
//       } else {
//         showErrorAlert(
//           "Gagal menyimpan data. Kemungkinan Nomor Anggota sudah digunakan."
//         );
//       }
//     } catch (error) {
//       console.error("Error saving data:", error);
//       showErrorAlert("Terjadi kesalahan saat menyimpan data.");
//     }
//   };

//   const renderItem = ({ item }: any) => (
//     <View style={styles.row}>
//       <Text style={[styles.cell, styles.colId]}>{item.id}</Text>
//       <Text style={[styles.cell, styles.colNama]}>{item.nama}</Text>

//       {/* Tombol Aksi */}
//       <View style={{ flexDirection: "row", gap: 15, paddingRight: 10 }}>
//         <TouchableOpacity
//           onPress={() => {
//             setFormId(item.id.toString());
//             setFormNama(item.nama);
//             setIsEditing(true);
//             setModalVisible(true);
//           }}
//         >
//           <Ionicons name="create-outline" size={22} color="#e67e22" />
//         </TouchableOpacity>

//         <TouchableOpacity onPress={() => showConfirmDelete(item.id)}>
//           <Ionicons name="trash-outline" size={22} color="#e74c3c" />
//         </TouchableOpacity>
//       </View>
//     </View>
//   );

//   return (
//     <View style={styles.container}>
//       {/* Header & Search */}
//       <View style={styles.headerContainer}>
//         <Text style={styles.title}>Daftar Anggota</Text>
//         <TextInput
//           style={styles.searchBar}
//           placeholder="Cari Nama atau Nomor Anggota..."
//           value={searchText}
//           onChangeText={(text) => handleSearch(text)}
//         />
//       </View>

//       {/* Tabel Header */}
//       <View style={styles.tableHeader}>
//         <Text style={[styles.headerText, styles.colId]}>No</Text>
//         <Text style={[styles.headerText, styles.colNama]}>Nama Anggota</Text>
//         <Text style={[styles.headerText, { width: 60, textAlign: "center" }]}>
//           Aksi
//         </Text>
//       </View>

//       {/* List Data */}
//       <FlatList
//         data={filteredData}
//         keyExtractor={(item) => item.id.toString()}
//         renderItem={renderItem}
//         contentContainerStyle={{ paddingBottom: 80 }} // Ruang untuk FAB
//       />

//       {/* Tombol Kembali */}
//       <TouchableOpacity style={styles.btnBack} onPress={() => router.back()}>
//         <Text style={{ color: "white", fontWeight: "bold" }}>Kembali</Text>
//       </TouchableOpacity>

//       {/* Tombol Tambah (FAB) */}
//       <TouchableOpacity
//         style={styles.fab}
//         onPress={() => {
//           setIsEditing(false);
//           setFormId("");
//           setFormNama("");
//           setModalVisible(true);
//         }}
//       >
//         <Ionicons name="add" size={30} color="white" />
//       </TouchableOpacity>

//       {/* MODAL INPUT */}
//       <Modal visible={modalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalBox}>
//             <Text style={styles.modalTitle}>
//               {isEditing ? "Edit Anggota" : "Tambah Anggota"}
//             </Text>

//             <Text style={styles.label}>Nomor Anggota</Text>
//             <TextInput
//               placeholder="Contoh: 123"
//               value={formId}
//               onChangeText={setFormId}
//               editable={!isEditing} // ID tidak boleh diganti saat edit
//               keyboardType="numeric"
//               style={[styles.input, isEditing && { backgroundColor: "#eee" }]}
//             />

//             <Text style={styles.label}>Nama Anggota</Text>
//             <TextInput
//               placeholder="Nama Lengkap"
//               value={formNama}
//               onChangeText={setFormNama}
//               style={styles.input}
//             />

//             <View style={styles.modalButtons}>
//               <TouchableOpacity
//                 onPress={() => setModalVisible(false)}
//                 style={styles.btnBatal}
//               >
//                 <Text style={{ color: "#555", fontWeight: "bold" }}>Batal</Text>
//               </TouchableOpacity>
//               <TouchableOpacity onPress={handleSimpan} style={styles.btnSimpan}>
//                 <Text style={{ color: "white", fontWeight: "bold" }}>
//                   Simpan
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       <CustomAlert
//         visible={showAlert}
//         title={alertConfig.title}
//         message={alertConfig.message}
//         showCancelButton={alertConfig.showCancelButton}
//         confirmText={alertConfig.confirmText}
//         cancelText={alertConfig.cancelText}
//         confirmButtonColor={alertConfig.confirmButtonColor}
//         onConfirm={alertConfig.onConfirm}
//         onCancel={() => setShowAlert(false)}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff", padding: 20 },
//   headerContainer: { marginBottom: 15 },
//   title: {
//     fontSize: 22,
//     fontWeight: "bold",
//     marginBottom: 10,
//     color: "#2c3e50",
//   },
//   searchBar: {
//     height: 45,
//     borderColor: "#ccc",
//     borderWidth: 1,
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     backgroundColor: "#f9f9f9",
//   },

//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#27ae60",
//     padding: 10,
//     borderRadius: 5,
//     marginBottom: 5,
//     alignItems: "center",
//   },
//   headerText: { color: "white", fontWeight: "bold", fontSize: 16 },

//   row: {
//     flexDirection: "row",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#eee",
//     alignItems: "center",
//   },
//   cell: { fontSize: 16, color: "#333" },
//   colId: { width: "20%", fontWeight: "bold", textAlign: "center" },
//   colNama: { flex: 1, paddingLeft: 10 },

//   btnBack: {
//     backgroundColor: "#95a5a6",
//     padding: 15,
//     borderRadius: 10,
//     alignItems: "center",
//     marginTop: 10,
//     width: "80%",
//   },

//   // [STYLE BARU YANG KAMU BUTUHKAN]
//   fab: {
//     position: "absolute",
//     bottom: 20,
//     right: 20,
//     width: 50,
//     height: 50,
//     backgroundColor: "#27ae60",
//     borderRadius: 30,
//     justifyContent: "center",
//     alignItems: "center",
//     elevation: 5,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 3,
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalBox: {
//     width: "85%",
//     backgroundColor: "white",
//     borderRadius: 15,
//     padding: 20,
//     elevation: 10,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     marginBottom: 15,
//     textAlign: "center",
//     color: "#2c3e50",
//   },
//   label: {
//     fontSize: 14,
//     color: "#555",
//     marginBottom: 5,
//     fontWeight: "bold",
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ddd",
//     borderRadius: 8,
//     padding: 10,
//     marginBottom: 15,
//     fontSize: 16,
//   },
//   modalButtons: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 10,
//   },
//   btnBatal: {
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 8,
//     backgroundColor: "#eee",
//   },
//   btnSimpan: {
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 8,
//     backgroundColor: "#27ae60",
//   },
// });

import CustomAlert from "@/components/CustomAlert";
import {
  getAllAnggota,
  hapusAnggota,
  tambahAnggota,
  updateAnggota,
} from "@/database/db";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
// [PENTING] Import ini untuk menangani area aman layar (Safe Area)
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DaftarAnggotaScreen() {
  const router = useRouter();

  // [PENTING] Hook untuk mendeteksi tinggi status bar & navigasi bawah
  const insets = useSafeAreaInsets();

  const [listAnggota, setListAnggota] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [formId, setFormId] = useState("");
  const [formNama, setFormNama] = useState("");
  const [searchText, setSearchText] = useState("");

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

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const data = await getAllAnggota();
    setListAnggota(data);

    if (searchText) {
      handleSearch(searchText, data);
    } else {
      setFilteredData(data);
    }
  };

  const handleSearch = (text: string, sourceData = listAnggota) => {
    setSearchText(text);
    if (text) {
      const newData = sourceData.filter((item: any) => {
        const itemData = item.nama ? item.nama.toUpperCase() : "".toUpperCase();
        const itemId = item.id ? item.id.toString() : "";
        const textData = text.toUpperCase();
        return itemData.indexOf(textData) > -1 || itemId.indexOf(textData) > -1;
      });
      setFilteredData(newData);
    } else {
      setFilteredData(sourceData);
    }
  };

  const showSuccessAlert = (message: string) => {
    setAlertConfig({
      title: "Berhasil!",
      message: message,
      showCancelButton: false,
      confirmButtonColor: "#27ae60",
      confirmText: "OK",
      cancelText: "",
      onConfirm: () => setShowAlert(false),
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

  const showConfirmDelete = (id: string) => {
    setAlertConfig({
      title: "Hapus Anggota?",
      message: "Yakin ingin menghapus anggota ini?",
      showCancelButton: true,
      confirmButtonColor: "#e74c3c",
      confirmText: "Hapus",
      cancelText: "Batal",
      onConfirm: () => {
        setShowAlert(false);
        const success = hapusAnggota(id);
        if (success) {
          loadData();
          setTimeout(() => showSuccessAlert("Anggota berhasil dihapus."), 300);
        } else {
          setTimeout(() => showErrorAlert("Gagal menghapus anggota."), 300);
        }
      },
    });
    setShowAlert(true);
  };

  const handleSimpan = () => {
    if (!formId.trim() || !formNama.trim()) {
      showErrorAlert("Mohon isi Nomor dan Nama Anggota dengan lengkap!");
      return;
    }

    let success = false;
    try {
      if (isEditing) {
        success = updateAnggota(formId, formNama);
      } else {
        success = tambahAnggota(formId, formNama);
      }

      if (success) {
        setModalVisible(false);
        loadData();
        setFormId("");
        setFormNama("");
        setIsEditing(false);
        setTimeout(() => {
          showSuccessAlert(
            isEditing
              ? "Data anggota berhasil diperbarui!"
              : "Anggota baru berhasil ditambahkan!"
          );
        }, 300);
      } else {
        showErrorAlert(
          "Gagal menyimpan data. Kemungkinan Nomor Anggota sudah digunakan."
        );
      }
    } catch (error) {
      console.error("Error saving data:", error);
      showErrorAlert("Terjadi kesalahan saat menyimpan data.");
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.row}>
      <Text style={[styles.cell, styles.colId]}>{item.id}</Text>
      <Text style={[styles.cell, styles.colNama]}>{item.nama}</Text>

      <View style={{ flexDirection: "row", gap: 15, paddingRight: 10 }}>
        <TouchableOpacity
          onPress={() => {
            setFormId(item.id.toString());
            setFormNama(item.nama);
            setIsEditing(true);
            setModalVisible(true);
          }}
        >
          <Ionicons name="create-outline" size={22} color="#e67e22" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => showConfirmDelete(item.id)}>
          <Ionicons name="trash-outline" size={22} color="#e74c3c" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        // [PERBAIKAN] Tambahkan padding bawah dinamis berdasarkan insets
        // Jika ada tombol navigasi (insets.bottom > 0), tambah padding 20 lagi
        { paddingBottom: insets.bottom > 0 ? insets.bottom + 20 : 20 },
      ]}
    >
      {/* Header & Search */}
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Daftar Anggota</Text>
        <TextInput
          style={styles.searchBar}
          placeholder="Cari Nama atau Nomor Anggota..."
          value={searchText}
          onChangeText={(text) => handleSearch(text)}
        />
      </View>

      {/* Tabel Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.headerText, styles.colId]}>No</Text>
        <Text style={[styles.headerText, styles.colNama]}>Nama Anggota</Text>
        <Text style={[styles.headerText, { width: 60, textAlign: "center" }]}>
          Aksi
        </Text>
      </View>

      {/* List Data */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        // [PERBAIKAN] Tambah ruang di bawah list agar tidak ketutup FAB
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* Tombol Kembali */}
      <TouchableOpacity style={styles.btnBack} onPress={() => router.back()}>
        <Text style={{ color: "white", fontWeight: "bold" }}>Kembali</Text>
      </TouchableOpacity>

      {/* Tombol Tambah (FAB) */}
      <TouchableOpacity
        style={[
          styles.fab,
          // [PERBAIKAN] Posisi FAB menyesuaikan tombol navigasi
          { bottom: 20 + (insets.bottom > 0 ? insets.bottom : 0) },
        ]}
        onPress={() => {
          setIsEditing(false);
          setFormId("");
          setFormNama("");
          setModalVisible(true);
        }}
      >
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      {/* MODAL INPUT */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {isEditing ? "Edit Anggota" : "Tambah Anggota"}
            </Text>

            <Text style={styles.label}>Nomor Anggota</Text>
            <TextInput
              placeholder="Contoh: 123"
              value={formId}
              onChangeText={setFormId}
              editable={!isEditing}
              keyboardType="numeric"
              style={[styles.input, isEditing && { backgroundColor: "#eee" }]}
            />

            <Text style={styles.label}>Nama Anggota</Text>
            <TextInput
              placeholder="Nama Lengkap"
              value={formNama}
              onChangeText={setFormNama}
              style={styles.input}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.btnBatal}
              >
                <Text style={{ color: "#555", fontWeight: "bold" }}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSimpan} style={styles.btnSimpan}>
                <Text style={{ color: "white", fontWeight: "bold" }}>
                  Simpan
                </Text>
              </TouchableOpacity>
            </View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  // [PERBAIKAN] Hapus padding: 20 statis, dipindah ke style inline di JSX
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  headerContainer: { marginBottom: 15 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#2c3e50",
  },
  searchBar: {
    height: 45,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#f9f9f9",
  },

  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#27ae60",
    padding: 10,
    borderRadius: 5,
    marginBottom: 5,
    alignItems: "center",
  },
  headerText: { color: "white", fontWeight: "bold", fontSize: 16 },

  row: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    alignItems: "center",
  },
  cell: { fontSize: 16, color: "#333" },
  colId: { width: "20%", fontWeight: "bold", textAlign: "center" },
  colNama: { flex: 1, paddingLeft: 10 },

  btnBack: {
    backgroundColor: "#95a5a6",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    width: "80%", // Opsional: Matikan width agar full atau biarkan sesuai selera
  },

  fab: {
    position: "absolute",
    // bottom: 20, // [DIHAPUS] Karena sekarang dihandle via inline style
    right: 20,
    width: 50,
    height: 50,
    backgroundColor: "#27ae60",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "85%",
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#2c3e50",
  },
  label: {
    fontSize: 14,
    color: "#555",
    marginBottom: 5,
    fontWeight: "bold",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 10,
  },
  btnBatal: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  btnSimpan: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "#27ae60",
  },
});
