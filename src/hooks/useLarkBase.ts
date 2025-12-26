/**
 * @file useLarkBase.ts
 * @author CK
 * @date 2025-07-13
 * @version 2.0.0
 * @description Lark Base hook for email assistant
 */

import { useCallback, useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { larkBaseService } from "@/services/larkBase";
import type { EmailFieldInfo } from "@/services/larkBase";

// Email selection state type
interface EmailSelectionState {
  recordId?: string;
  emailInfo: EmailFieldInfo | null;
  candidateName: string | null;
}

export const useLarkBase = () => {
  const { t } = useTranslation();
  const [selection, setSelection] = useState<EmailSelectionState>({
    recordId: undefined,
    emailInfo: null,
    candidateName: null,
  });
  const [recordIds, setRecordIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Use ref to store latest recordIds to avoid dependency issues
  const recordIdsRef = useRef<string[]>([]);
  recordIdsRef.current = recordIds;

  // Get record list
  const getRecordIds = useCallback(async () => {
    try {
      setLoading(true);
      const ids = await larkBaseService.getRecordIds();
      setRecordIds(ids);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error(t("errors.getRecordIds"))
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  // Get record info (name and email)
  const getRecordInfo = useCallback(
    async (recordId: string) => {
      try {
        return await larkBaseService.getRecordInfo(recordId);
      } catch (err) {
        console.error(t("errors.getEmailField"), err);
        return { recordId, name: null, emailInfo: null };
      }
    },
    [t]
  );

  // Handle selection change - only care about recordId now
  const handleSelectionChange = useCallback(
    async (event: {
      data: { fieldId: string | null; recordId: string | null };
    }) => {
      const { recordId } = event.data;
      if (!recordId) return;

      // Skip if same record is already selected
      if (recordId === selection.recordId) return;

      try {
        setLoading(true);

        // Get record info (name and email)
        const recordInfo = await getRecordInfo(recordId);

        // Update selection state
        setSelection({
          recordId,
          emailInfo: recordInfo.emailInfo,
          candidateName: recordInfo.name,
        });

        // Update current index
        const index = recordIdsRef.current.indexOf(recordId);
        setCurrentIndex(Math.max(index, -1));

        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err : new Error(t("errors.getRowData"))
        );
      } finally {
        setLoading(false);
      }
    },
    [selection.recordId, getRecordInfo, t]
  );

  // Navigate between records
  const switchRecord = useCallback(
    async (direction: "prev" | "next") => {
      if (recordIdsRef.current.length === 0) return;

      const currentIdx = recordIdsRef.current.indexOf(selection.recordId || "");
      let newIndex: number;

      if (currentIdx === -1) {
        // If no current selection, start from first or last
        newIndex = direction === "prev" ? recordIdsRef.current.length - 1 : 0;
      } else if (direction === "prev") {
        newIndex =
          currentIdx > 0 ? currentIdx - 1 : recordIdsRef.current.length - 1;
      } else {
        newIndex =
          currentIdx < recordIdsRef.current.length - 1 ? currentIdx + 1 : 0;
      }

      const recordId = recordIdsRef.current[newIndex];
      if (!recordId) return;

      try {
        setLoading(true);

        // Get record info (name and email)
        const recordInfo = await getRecordInfo(recordId);

        // Update selection state
        setSelection({
          recordId,
          emailInfo: recordInfo.emailInfo,
          candidateName: recordInfo.name,
        });
        setCurrentIndex(newIndex);

        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err : new Error(t("errors.getRowData"))
        );
      } finally {
        setLoading(false);
      }
    },
    [selection.recordId, getRecordInfo, t]
  );

  // Initialize and event listening
  useEffect(() => {
    // Get record list
    getRecordIds();

    // Listen to selection change
    const unsubscribe = larkBaseService.onSelectionChange(
      handleSelectionChange
    );

    return () => {
      unsubscribe();
    };
  }, [getRecordIds, handleSelectionChange]);

  return {
    // State
    selection,
    recordIds,
    currentIndex,
    loading,
    error,

    // Methods
    switchRecord,
    getRecordInfo,
    getRecordIds,
  };
};
