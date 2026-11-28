import React, { createContext, useContext, useState, useEffect } from 'react';
import { downloadCsv } from '../utils/exportCsv';

const ResearchContext = createContext();

const LOGS_STORAGE_KEY = 'slotbite_research_logs';
const OBS_STORAGE_KEY = 'slotbite_research_observations';
const TEST_MODE_KEY = 'slotbite_test_mode_active';

export function ResearchProvider({ children }) {
  const [testModeActive, setTestModeActive] = useState(() => {
    return localStorage.getItem(TEST_MODE_KEY) === 'true';
  });

  const [eventLogs, setEventLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(LOGS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [observations, setObservations] = useState(() => {
    try {
      const saved = localStorage.getItem(OBS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [
        {
          id: 'obs-1',
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          breakName: 'Morning Recess (Baseline Before SlotBite)',
          queueLength: 28,
          servedPerMin: 1.8,
          avgWaitMinutes: 11.5,
          notes: 'High congestion, 6 students walked away without food due to bell ringing.'
        },
        {
          id: 'obs-2',
          timestamp: new Date().toISOString(),
          breakName: 'Morning Recess (Trial with SlotBite)',
          queueLength: 4,
          servedPerMin: 4.6,
          avgWaitMinutes: 1.2,
          notes: 'Token pickup desk separate from walk-ins. Zero shouting. 98% collected on time.'
        }
      ];
    } catch (e) {
      return [];
    }
  });

  // Track task start times for calculating time-on-task
  const [taskTimers, setTaskTimers] = useState({});

  useEffect(() => {
    localStorage.setItem(TEST_MODE_KEY, String(testModeActive));
  }, [testModeActive]);

  useEffect(() => {
    try {
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(eventLogs));
    } catch (e) {}
  }, [eventLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(OBS_STORAGE_KEY, JSON.stringify(observations));
    } catch (e) {}
  }, [observations]);

  const startTaskTimer = (taskName) => {
    setTaskTimers(prev => ({ ...prev, [taskName]: Date.now() }));
  };

  const logEvent = (eventType, details = {}) => {
    const now = Date.now();
    let timeOnTaskMs = null;

    if (details.taskName && taskTimers[details.taskName]) {
      timeOnTaskMs = now - taskTimers[details.taskName];
    }

    const logEntry = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date(now).toISOString(),
      eventType,
      role: details.role || 'system',
      orderId: details.orderId || null,
      tokenNumber: details.tokenNumber || null,
      timeOnTaskSeconds: timeOnTaskMs ? (timeOnTaskMs / 1000).toFixed(1) : null,
      description: details.description || '',
      metadata: details.metadata ? JSON.stringify(details.metadata) : ''
    };

    setEventLogs(prev => [logEntry, ...prev]);
    return logEntry;
  };

  const addObservation = (obs) => {
    const newObs = {
      id: `obs-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...obs
    };
    setObservations(prev => [newObs, ...prev]);
    logEvent('OBSERVATION_RECORDED', {
      role: 'researcher',
      description: `Logged observation for ${obs.breakName}: Queue=${obs.queueLength}, Rate=${obs.servedPerMin}/min`
    });
  };

  const deleteObservation = (id) => {
    setObservations(prev => prev.filter(o => o.id !== id));
  };

  const clearLogs = () => {
    setEventLogs([]);
    localStorage.removeItem(LOGS_STORAGE_KEY);
  };

  const exportLogsCsv = () => {
    if (!eventLogs.length) {
      alert('No event logs to export yet.');
      return;
    }
    downloadCsv(`slotbite_research_logs_${new Date().toISOString().slice(0, 10)}.csv`, eventLogs);
  };

  const exportObservationsCsv = () => {
    if (!observations.length) {
      alert('No observations recorded yet.');
      return;
    }
    downloadCsv(`slotbite_field_observations_${new Date().toISOString().slice(0, 10)}.csv`, observations);
  };

  return (
    <ResearchContext.Provider
      value={{
        testModeActive,
        setTestModeActive,
        eventLogs,
        observations,
        logEvent,
        startTaskTimer,
        addObservation,
        deleteObservation,
        clearLogs,
        exportLogsCsv,
        exportObservationsCsv
      }}
    >
      {children}
    </ResearchContext.Provider>
  );
}

export const useResearch = () => useContext(ResearchContext);

