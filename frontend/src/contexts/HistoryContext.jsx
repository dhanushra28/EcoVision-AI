import { createContext, useCallback, useContext, useState } from "react";
import {
  estimateHistoryStorageBytes,
  loadPredictionHistory,
  savePredictionHistory,
} from "../services/storage";

const HistoryContext = createContext(null);

export function HistoryProvider({ children }) {
  const [history, setHistory] = useState(() => loadPredictionHistory());
  const [storageBytes, setStorageBytes] = useState(() =>
    estimateHistoryStorageBytes()
  );

  const persist = useCallback((nextRecords) => {
    const result = savePredictionHistory(nextRecords);
    const refreshed = loadPredictionHistory();
    setHistory(refreshed);
    setStorageBytes(estimateHistoryStorageBytes());
    return result;
  }, []);

  const addRecord = useCallback(
    (record) => {
      const next = [record, ...history];
      return persist(next);
    },
    [history, persist]
  );

  const addBatchRecords = useCallback(
    (newRecords) => {
      const next = [...newRecords, ...history];
      return persist(next);
    },
    [history, persist]
  );

  const updateFeedback = useCallback(
    (recordId, feedback) => {
      const next = history.map((item) =>
        item.id === recordId
          ? {
              ...item,
              feedback: {
                ...feedback,
                updatedAt: new Date().toISOString(),
              },
            }
          : item
      );
      return persist(next);
    },
    [history, persist]
  );

  const deleteRecord = useCallback(
    (recordId) => {
      const next = history.filter((item) => item.id !== recordId);
      return persist(next);
    },
    [history, persist]
  );

  const clearHistory = useCallback(() => {
    return persist([]);
  }, [persist]);

  return (
    <HistoryContext.Provider
      value={{
        history,
        storageBytes,
        addRecord,
        addBatchRecords,
        updateFeedback,
        deleteRecord,
        clearHistory,
      }}
    >
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error("useHistory must be used inside HistoryProvider");
  return ctx;
}
