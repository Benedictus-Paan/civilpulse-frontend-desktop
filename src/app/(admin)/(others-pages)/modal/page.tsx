"use client";
import React, { useState } from "react";

// 1. IMPORT SEMUA FILE MODAL (Menggunakan asumsi export default)
import DefaultModal from "@/components/example/ModalExample/DefaultModal";
import FormInModal from "@/components/example/ModalExample/FormInModal";
import FullScreenModal from "@/components/example/ModalExample/FullScreenModal";
import ModalBasedAlerts from "@/components/example/ModalExample/ModalBasedAlerts";
import VerticallyCenteredModal from "@/components/example/ModalExample/VerticallyCenteredModal";


export default function ModalExamplePage() {
  // State contoh untuk mengontrol buka/tutup modal (jika komponennya membutuhkan)
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Daftar Contoh Modal TailAdmin</h1>

      {/* 2. PEMANGGILAN KOMPONEN (SEMUA DI-COMMENT) */}
         {/* Buka tanda komentar dan pada salah satu baris di bawah untuk mencobanya */}
      
      <DefaultModal isOpen={isOpen} setIsOpen={setIsOpen} />
      
      <FormInModal isOpen={isOpen} setIsOpen={setIsOpen} />
      
      <FullScreenModal isOpen={isOpen} setIsOpen={setIsOpen} />
      
      <ModalBasedAlerts isOpen={isOpen} setIsOpen={setIsOpen} />
      
      <VerticallyCenteredModal isOpen={isOpen} setIsOpen={setIsOpen} />

      <p className="text-gray-500 text-sm italic">
        (Aktifkan salah satu modal di atas dalam kode untuk menampilkannya)
      </p>
    </div>
  );
}
