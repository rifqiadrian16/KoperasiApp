import React, { useEffect, useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface CustomPromptProps {
  visible: boolean;
  title: string;
  message?: string;
  defaultValue?: string;
  cancelText?: string;
  confirmText?: string;
  onCancel: () => void;
  onSubmit: (text: string) => void;
}

export default function CustomPrompt({
  visible,
  title,
  message,
  defaultValue = "",
  cancelText = "Batal",
  confirmText = "Simpan",
  onCancel,
  onSubmit,
}: CustomPromptProps) {
  const [textValue, setTextValue] = useState(defaultValue);

  // Reset text saat modal muncul
  useEffect(() => {
    if (visible) {
      setTextValue(defaultValue);
    }
  }, [visible, defaultValue]);

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.alertBox}>
          <Text style={styles.title}>{title}</Text>
          {message && <Text style={styles.message}>{message}</Text>}

          {/* INPUT FIELD */}
          <TextInput
            style={styles.input}
            value={textValue}
            onChangeText={setTextValue}
            placeholder="Masukkan nama file..."
            autoFocus={true}
            selectTextOnFocus={true} // Blok teks otomatis biar gampang diganti
          />

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.btn,
                { backgroundColor: "#95a5a6", marginRight: 10 },
              ]}
              onPress={onCancel}
            >
              <Text style={styles.btnText}>{cancelText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, { backgroundColor: "#2980b9" }]} // Warna Biru
              onPress={() => onSubmit(textValue)}
            >
              <Text style={styles.btnText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  alertBox: {
    width: "85%",
    backgroundColor: "white",
    borderRadius: 15,
    padding: 25,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    color: "#333",
  },
  message: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    marginBottom: 20,
    width: "100%",
    backgroundColor: "#f9f9f9",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    width: "100%",
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  btnText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
});
