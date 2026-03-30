'use client';

import { useState, useEffect, useCallback } from 'react';
import { Integration, ExportSchedule, ExportHistoryItem, ShareLink } from '@/types';
import {
  loadIntegrations, saveIntegrations,
  loadHistory, saveHistory,
  loadSchedules, saveSchedules,
  loadShareLinks, saveShareLinks,
  generateId, generateShareUrl, nextRunLabel,
} from '@/utils/cloudStorage';

export function useExportHub() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [history, setHistory] = useState<ExportHistoryItem[]>([]);
  const [schedules, setSchedules] = useState<ExportSchedule[]>([]);
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  useEffect(() => {
    setIntegrations(loadIntegrations());
    setHistory(loadHistory());
    setSchedules(loadSchedules());
    setShareLinks(loadShareLinks());
    setIsLoaded(true);
  }, []);

  useEffect(() => { if (isLoaded) saveIntegrations(integrations); }, [integrations, isLoaded]);
  useEffect(() => { if (isLoaded) saveHistory(history); }, [history, isLoaded]);
  useEffect(() => { if (isLoaded) saveSchedules(schedules); }, [schedules, isLoaded]);
  useEffect(() => { if (isLoaded) saveShareLinks(shareLinks); }, [shareLinks, isLoaded]);

  const connectIntegration = useCallback(async (id: string) => {
    setConnectingId(id);
    await new Promise(r => setTimeout(r, 1800));
    setIntegrations(prev => prev.map(i =>
      i.id === id
        ? { ...i, connected: true, lastSync: new Date().toISOString(), syncedRecords: 0 }
        : i
    ));
    setConnectingId(null);
  }, []);

  const disconnectIntegration = useCallback((id: string) => {
    setIntegrations(prev => prev.map(i =>
      i.id === id ? { ...i, connected: false, lastSync: undefined, syncedRecords: undefined } : i
    ));
  }, []);

  const syncIntegration = useCallback(async (id: string, recordCount: number) => {
    setSyncingId(id);
    await new Promise(r => setTimeout(r, 1200));
    setIntegrations(prev => prev.map(i =>
      i.id === id ? { ...i, lastSync: new Date().toISOString(), syncedRecords: recordCount } : i
    ));
    setSyncingId(null);
  }, []);

  const addHistoryItem = useCallback((item: Omit<ExportHistoryItem, 'id'>) => {
    const newItem: ExportHistoryItem = { ...item, id: generateId() };
    setHistory(prev => [newItem, ...prev].slice(0, 50));
    return newItem;
  }, []);

  const addSchedule = useCallback((schedule: Omit<ExportSchedule, 'id' | 'createdAt' | 'runCount' | 'nextRun'>) => {
    const newSchedule: ExportSchedule = {
      ...schedule,
      id: generateId(),
      createdAt: new Date().toISOString(),
      runCount: 0,
      nextRun: nextRunLabel(schedule.frequency),
    };
    setSchedules(prev => [newSchedule, ...prev]);
  }, []);

  const toggleSchedule = useCallback((id: string) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s));
  }, []);

  const deleteSchedule = useCallback((id: string) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
  }, []);

  const createShareLink = useCallback((label: string, expiryDays: number | null): ShareLink => {
    const link: ShareLink = {
      id: generateId(),
      url: generateShareUrl(),
      label,
      createdAt: new Date().toISOString(),
      expiresAt: expiryDays
        ? new Date(Date.now() + expiryDays * 86400000).toISOString()
        : null,
      views: 0,
    };
    setShareLinks(prev => [link, ...prev]);
    return link;
  }, []);

  const deleteShareLink = useCallback((id: string) => {
    setShareLinks(prev => prev.filter(l => l.id !== id));
  }, []);

  const connectedCount = integrations.filter(i => i.connected).length;

  return {
    integrations, history, schedules, shareLinks,
    isLoaded, connectingId, syncingId,
    connectedCount,
    connectIntegration, disconnectIntegration, syncIntegration,
    addHistoryItem, addSchedule, toggleSchedule, deleteSchedule,
    createShareLink, deleteShareLink,
  };
}
