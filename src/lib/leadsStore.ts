import { useEffect, useState } from "react";
import { LEADS, type Lead } from "@/data/sample";

const STORAGE_KEY = "vorldx_admin_leads_v1";
const LEGACY_BACKUP_KEY = "vorldx_admin_leads_pre_api_backup_v1";

export function readLegacyLeadBackup(): Lead[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(LEGACY_BACKUP_KEY) || "null");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Lead => item && typeof item === "object" && typeof item.id === "string" && typeof item.name === "string" && typeof item.company === "string").slice(0, 1000);
  } catch (err) { console.error("Could not read the saved browser lead backup", err); return []; }
}

export function getStoredLeads(): Lead[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("Failed to read leads from localStorage", err);
  }
  return LEADS;
}

export function saveStoredLeads(leads: Lead[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
    window.dispatchEvent(new Event("vorldx_leads_updated"));
  } catch (err) {
    console.error("Failed to save leads to localStorage", err);
  }
}

export function useRealtimeLeads() {
  const [leads, setLeads] = useState<Lead[]>(() => getStoredLeads());

  useEffect(() => {
    const handleUpdate = () => {
      setLeads(getStoredLeads());
    };

    window.addEventListener("vorldx_leads_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("vorldx_leads_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const addLead = (lead: Omit<Lead, "id"> & { id?: string }) => {
    const newId = lead.id || `VX-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullLead: Lead = {
      ...lead,
      id: newId,
    };
    const updated = [fullLead, ...leads];
    saveStoredLeads(updated);
    setLeads(updated);
    return fullLead;
  };

  const updateLead = (id: string, updates: Partial<Lead>) => {
    const updated = leads.map((l) => (l.id === id ? { ...l, ...updates } : l));
    saveStoredLeads(updated);
    setLeads(updated);
  };

  const deleteLead = (id: string) => {
    const updated = leads.filter((l) => l.id !== id);
    saveStoredLeads(updated);
    setLeads(updated);
  };

  const resetToSample = () => {
    saveStoredLeads(LEADS);
    setLeads(LEADS);
  };

  const replaceLeads = (next: Lead[]) => {
    saveStoredLeads(next);
    setLeads(next);
  };
  const clearView = () => {
    try {
      const previous = localStorage.getItem(STORAGE_KEY);
      if (previous && !localStorage.getItem(LEGACY_BACKUP_KEY)) localStorage.setItem(LEGACY_BACKUP_KEY, previous);
    } catch (err) { console.error("Could not preserve pre-API lead data", err); }
    setLeads([]);
  };

  return {
    leads,
    addLead,
    updateLead,
    deleteLead,
    resetToSample,
    replaceLeads,
    clearView,
  };
}
