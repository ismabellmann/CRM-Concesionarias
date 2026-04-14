"use client";

import { useState } from "react";
import { CarModal } from "./CarModal";
import { ContactModal } from "./ContactModal";
import { NoteModal } from "./NoteModal";
import { Car, Contact, Note } from "@/types";

interface ModalsProps {
  isOpen: boolean;
  onClose: () => void;
  type: "car" | "contact" | "note";
  data?: Car | Contact | Note | null;
  preselectedCarId?: string;
  preselectedContactId?: string;
}

export function Modals({
  isOpen,
  onClose,
  type,
  data,
  preselectedCarId,
  preselectedContactId,
}: ModalsProps) {
  if (type === "car") {
    return (
      <CarModal isOpen={isOpen} onClose={onClose} car={data as Car | null} />
    );
  }
  if (type === "contact") {
    return (
      <ContactModal
        isOpen={isOpen}
        onClose={onClose}
        contact={data as Contact | null}
      />
    );
  }
  if (type === "note") {
    return (
      <NoteModal
        isOpen={isOpen}
        onClose={onClose}
        note={data as Note | null}
        preselectedCarId={preselectedCarId}
        preselectedContactId={preselectedContactId}
      />
    );
  }
  return null;
}

export function useModals() {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: "car" | "contact" | "note" | null;
    data?: Car | Contact | Note | null;
    preselectedCarId?: string;
    preselectedContactId?: string;
  }>({
    isOpen: false,
    type: null,
    data: null,
  });

  const [carModalState, setCarModalState] = useState<{
    isOpen: boolean;
    car?: Car | null;
    initialData?: { fechaRecibido?: string };
  }>({
    isOpen: false,
    car: null,
  });

  const openCarModal = (
    car?: Car | null,
    initialData?: { fechaRecibido?: string },
  ) => {
    setCarModalState({ isOpen: true, car: car || null, initialData });
  };

  const openContactModal = (contact?: Contact | null) => {
    setModalState({ isOpen: true, type: "contact", data: contact || null });
  };

  const openNoteModal = (
    note?: Note | null,
    preselectedCarId?: string,
    preselectedContactId?: string,
  ) => {
    setModalState({
      isOpen: true,
      type: "note",
      data: note || null,
      preselectedCarId,
      preselectedContactId,
    });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, type: null, data: null });
  };

  const closeCarModal = () => {
    setCarModalState({ isOpen: false, car: null });
  };

  return {
    modalState,
    carModalState,
    openCarModal,
    openContactModal,
    openNoteModal,
    closeModal,
    closeCarModal,
  };
}
