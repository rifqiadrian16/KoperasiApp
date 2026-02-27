import React from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  showCancelButton?: boolean;
  showConfirmButton?: boolean;
  cancelText?: string;
  confirmText?: string;
  confirmButtonColor?: string;
  cancelButtonColor?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
}

export default function CustomAlert({
  visible,
  title,
  message,
  showCancelButton = false,
  showConfirmButton = true,
  cancelText = "Batal",
  confirmText = "OK",
  confirmButtonColor = "#27ae60",
  cancelButtonColor = "#95a5a6",
  onCancel,
  onConfirm,
}: CustomAlertProps) {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.alertBox}>
          {/* Title */}
          {title ? <Text style={styles.title}>{title}</Text> : null}

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            {showCancelButton && (
              <TouchableOpacity
                style={[
                  styles.btn,
                  { backgroundColor: cancelButtonColor, marginRight: 10 },
                ]}
                onPress={onCancel}
              >
                <Text style={styles.btnText}>{cancelText}</Text>
              </TouchableOpacity>
            )}

            {showConfirmButton && (
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: confirmButtonColor }]}
                onPress={onConfirm}
              >
                <Text style={styles.btnText}>{confirmText}</Text>
              </TouchableOpacity>
            )}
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
    width: "80%",
    backgroundColor: "white",
    borderRadius: 15,
    padding: 25, // Padding lebih besar biar lega
    alignItems: "center",
    elevation: 5,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    color: "#333",
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    color: "#666",
    marginBottom: 25,
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
  },
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  btnText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
