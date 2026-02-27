import { Stack } from "expo-router";
import { useEffect } from "react";
import { initDatabase } from "../database/db";

export default function RootLayout() {
  useEffect(() => {
    initDatabase();
  }, []);

  return (
    <Stack>
      {/* headerShown: false -> Menghilangkan bar putih di atas 
         agar desain header hijaumu langsung di paling atas 
      */}
      <Stack.Screen name="index" options={{ headerShown: false }} />

      {/* Kamu juga bisa mengatur judul untuk halaman lain jika mau */}
      <Stack.Screen name="Input" options={{ title: "Input Data" }} />
      <Stack.Screen name="Laporan" options={{ title: "Laporan Mutasi" }} />
      <Stack.Screen name="DaftarAnggota" options={{ title: "Data Anggota" }} />
    </Stack>
  );
}
