
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BFRProfile,
  BFRSetLog,
  BFRSessionLog,
  BFRIntegrationPreference,
  BFRIntegrationMode,
  BFRExperienceLevel,
  BFRLimbUsed,
} from '@/types/bfr';

// Storage keys for new BFR collections
const BFR_PROFILE_KEY = '@bfr_profile';
const BFR_SESSION_LOGS_KEY = '@bfr_session_logs';
const BFR_SET_LOGS_KEY = '@bfr_set_logs';
const BFR_INTEGRATION_PREFERENCE_KEY = '@bfr_integration_preference';

const DEFAULT_USER_ID = 'default_user';

// Default empty profile
const DEFAULT_PROFILE: BFRProfile = {
  user_id: DEFAULT_USER_ID,
  experience_level: 'NONE' as any,
  lop_percentage: 0,
  safety_acknowledged: false,
  medical_clearance_confirmed: false,
  created_at: new Date(),
  updated_at: new Date(),
};

export function useBFRStorage() {
  const [bfrProfile, setBfrProfile] = useState<BFRProfile>(DEFAULT_PROFILE);
  const [bfrSessionLogs, setBfrSessionLogs] = useState<BFRSessionLog[]>([]);
  const [bfrSetLogs, setBfrSetLogs] = useState<BFRSetLog[]>([]);
  const [bfrIntegrationPreference, setBfrIntegrationPreference] = useState<BFRIntegrationPreference>({
    user_id: DEFAULT_USER_ID,
    mode: 'OFF',
    enableIPC: false,
    enablePEIC: false,
    updated_at: new Date(),
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBFRData();
  }, []);

  const loadBFRData = async () => {
    try {
      console.log('Loading BFR data...');
      const [profileData, sessionLogsData, setLogsData, integrationData] = await Promise.all([
        AsyncStorage.getItem(BFR_PROFILE_KEY),
        AsyncStorage.getItem(BFR_SESSION_LOGS_KEY),
        AsyncStorage.getItem(BFR_SET_LOGS_KEY),
        AsyncStorage.getItem(BFR_INTEGRATION_PREFERENCE_KEY),
      ]);

      if (profileData) {
        try {
          const parsed = JSON.parse(profileData);
          setBfrProfile({
            ...parsed,
            created_at: new Date(parsed.created_at),
            updated_at: new Date(parsed.updated_at),
          });
          console.log('BFR profile loaded:', parsed.experience_level);
        } catch (error) {
          console.error('Error parsing BFR profile:', error);
          setBfrProfile(DEFAULT_PROFILE);
        }
      } else {
        console.log('No BFR profile found, using default');
        setBfrProfile(DEFAULT_PROFILE);
      }

      if (sessionLogsData) {
        try {
          const parsed = JSON.parse(sessionLogsData);
          const logsWithDates = parsed.map((log: any) => ({
            ...log,
            started_at: new Date(log.started_at),
            completed_at: log.completed_at ? new Date(log.completed_at) : undefined,
          }));
          setBfrSessionLogs(logsWithDates);
          console.log('BFR session logs loaded:', logsWithDates.length);
        } catch (error) {
          console.error('Error parsing BFR session logs:', error);
          setBfrSessionLogs([]);
        }
      }

      if (setLogsData) {
        try {
          const parsed = JSON.parse(setLogsData);
          const logsWithDates = parsed.map((log: any) => ({
            ...log,
            logged_at: new Date(log.logged_at),
          }));
          setBfrSetLogs(logsWithDates);
          console.log('BFR set logs loaded:', logsWithDates.length);
        } catch (error) {
          console.error('Error parsing BFR set logs:', error);
          setBfrSetLogs([]);
        }
      }

      if (integrationData) {
        try {
          const parsed = JSON.parse(integrationData);
          // Migrate old RECOMMEND_ONLY to COMPLEMENT
          if (parsed.mode === 'RECOMMEND_ONLY') {
            parsed.mode = 'COMPLEMENT';
          }
          setBfrIntegrationPreference({
            ...parsed,
            enableIPC: parsed.enableIPC || false,
            enablePEIC: parsed.enablePEIC || false,
            updated_at: new Date(parsed.updated_at),
          });
          console.log('BFR integration preference loaded:', parsed.mode);
        } catch (error) {
          console.error('Error parsing BFR integration preference:', error);
        }
      }
    } catch (error) {
      console.error('Error loading BFR data:', error);
      setBfrProfile(DEFAULT_PROFILE);
    } finally {
      setLoading(false);
      console.log('BFR data loading complete');
    }
  };

  // ============================================
  // BFRProfile operations
  // ============================================
  const saveBFRProfile = async (
    experienceLevel: BFRExperienceLevel,
    safetyAcknowledged: boolean,
    medicalClearanceConfirmed: boolean,
    lopPercentage: number,
    preferredUpperLimbNotes?: string,
    preferredLowerLimbNotes?: string
  ) => {
    try {
      console.log('Saving BFR profile...');
      const profile: BFRProfile = {
        user_id: DEFAULT_USER_ID,
        experience_level: experienceLevel,
        lop_percentage: lopPercentage,
        safety_acknowledged: safetyAcknowledged,
        medical_clearance_confirmed: medicalClearanceConfirmed,
        preferred_upper_limb_notes: preferredUpperLimbNotes,
        preferred_lower_limb_notes: preferredLowerLimbNotes,
        created_at: bfrProfile?.created_at || new Date(),
        updated_at: new Date(),
      };

      await AsyncStorage.setItem(BFR_PROFILE_KEY, JSON.stringify(profile));
      setBfrProfile(profile);
      console.log('BFR profile saved successfully');
      return profile;
    } catch (error) {
      console.error('Error saving BFR profile:', error);
      return null;
    }
  };

  // ============================================
  // BFRSessionLog operations
  // ============================================
  const createBFRSessionLog = async (
    bfrSessionTemplateId: string,
    limbUsed: BFRLimbUsed,
    lopPercentageUsed: number
  ): Promise<BFRSessionLog | null> => {
    try {
      console.log('Creating BFR session log...');
      const sessionLog: BFRSessionLog = {
        id: `bfr_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: DEFAULT_USER_ID,
        bfr_session_template_id: bfrSessionTemplateId,
        started_at: new Date(),
        limb_used: limbUsed,
        lop_percentage_used: lopPercentageUsed,
        overall_difficulty_rating: 0,
        completed: false,
      };

      const updatedLogs = [...bfrSessionLogs, sessionLog];
      await AsyncStorage.setItem(BFR_SESSION_LOGS_KEY, JSON.stringify(updatedLogs));
      setBfrSessionLogs(updatedLogs);
      console.log('BFR session log created:', sessionLog.id);

      return sessionLog;
    } catch (error) {
      console.error('Error creating BFR session log:', error);
      return null;
    }
  };

  const saveBFRSessionLog = async (sessionLog: Omit<BFRSessionLog, 'user_id'>) => {
    try {
      console.log('Saving BFR session log...');
      const fullSessionLog: BFRSessionLog = {
        ...sessionLog,
        user_id: DEFAULT_USER_ID,
      };

      const existingIndex = bfrSessionLogs.findIndex(log => log.id === sessionLog.id);
      let updatedLogs: BFRSessionLog[];
      
      if (existingIndex >= 0) {
        updatedLogs = [...bfrSessionLogs];
        updatedLogs[existingIndex] = fullSessionLog;
      } else {
        updatedLogs = [...bfrSessionLogs, fullSessionLog];
      }

      await AsyncStorage.setItem(BFR_SESSION_LOGS_KEY, JSON.stringify(updatedLogs));
      setBfrSessionLogs(updatedLogs);
      console.log('BFR session log saved');
      return fullSessionLog;
    } catch (error) {
      console.error('Error saving BFR session log:', error);
      return null;
    }
  };

  const completeBFRSessionLog = async (
    sessionLogId: string,
    lopPercentageUsed: number,
    overallDifficultyRating: number,
    notes?: string
  ) => {
    try {
      console.log('Completing BFR session log:', sessionLogId);
      const updatedLogs = bfrSessionLogs.map(log => {
        if (log.id === sessionLogId) {
          return {
            ...log,
            completed_at: new Date(),
            lop_percentage_used: lopPercentageUsed,
            overall_difficulty_rating: overallDifficultyRating,
            notes,
            completed: true,
          };
        }
        return log;
      });

      await AsyncStorage.setItem(BFR_SESSION_LOGS_KEY, JSON.stringify(updatedLogs));
      setBfrSessionLogs(updatedLogs);
      console.log('BFR session log completed');
    } catch (error) {
      console.error('Error completing BFR session log:', error);
    }
  };

  // ============================================
  // BFRSetLog operations
  // ============================================
  const saveBFRSetLog = async (setLog: Omit<BFRSetLog, 'user_id' | 'logged_at'>) => {
    try {
      console.log('Saving BFR set log...');
      const fullSetLog: BFRSetLog = {
        ...setLog,
        user_id: DEFAULT_USER_ID,
        logged_at: new Date(),
      };

      const updatedLogs = [...bfrSetLogs, fullSetLog];
      await AsyncStorage.setItem(BFR_SET_LOGS_KEY, JSON.stringify(updatedLogs));
      setBfrSetLogs(updatedLogs);
      console.log('BFR set log saved');

      return fullSetLog;
    } catch (error) {
      console.error('Error saving BFR set log:', error);
      return null;
    }
  };

  const getBFRSetLogsForSession = (sessionLogId: string): BFRSetLog[] => {
    return bfrSetLogs.filter(log => log.bfr_session_log_id === sessionLogId);
  };

  const getBFRSetLogsForExercise = (sessionLogId: string, exerciseTemplateId: string): BFRSetLog[] => {
    return bfrSetLogs
      .filter(log => 
        log.bfr_session_log_id === sessionLogId && 
        log.exercise_template_id === exerciseTemplateId
      )
      .sort((a, b) => a.set_index - b.set_index);
  };

  // ============================================
  // BFRIntegrationPreference operations
  // ============================================
  const updateBFRIntegrationMode = async (mode: BFRIntegrationMode) => {
    try {
      console.log('Updating BFR integration mode:', mode);
      const preference: BFRIntegrationPreference = {
        ...bfrIntegrationPreference,
        user_id: DEFAULT_USER_ID,
        mode,
        updated_at: new Date(),
      };

      await AsyncStorage.setItem(BFR_INTEGRATION_PREFERENCE_KEY, JSON.stringify(preference));
      setBfrIntegrationPreference(preference);
      console.log('BFR integration mode updated');
    } catch (error) {
      console.error('Error updating BFR integration mode:', error);
    }
  };

  const updateIPCPreference = async (enableIPC: boolean) => {
    try {
      console.log('Updating IPC preference:', enableIPC);
      const preference: BFRIntegrationPreference = {
        ...bfrIntegrationPreference,
        enableIPC,
        updated_at: new Date(),
      };

      await AsyncStorage.setItem(BFR_INTEGRATION_PREFERENCE_KEY, JSON.stringify(preference));
      setBfrIntegrationPreference(preference);
      console.log('IPC preference updated');
    } catch (error) {
      console.error('Error updating IPC preference:', error);
    }
  };

  const updatePEICPreference = async (enablePEIC: boolean) => {
    try {
      console.log('Updating PEIC preference:', enablePEIC);
      const preference: BFRIntegrationPreference = {
        ...bfrIntegrationPreference,
        enablePEIC,
        updated_at: new Date(),
      };

      await AsyncStorage.setItem(BFR_INTEGRATION_PREFERENCE_KEY, JSON.stringify(preference));
      setBfrIntegrationPreference(preference);
      console.log('PEIC preference updated');
    } catch (error) {
      console.error('Error updating PEIC preference:', error);
    }
  };

  // ============================================
  // Query helpers
  // ============================================
  const getCompletedBFRSessions = (): BFRSessionLog[] => {
    return bfrSessionLogs.filter(log => log.completed);
  };

  const getBFRSessionLogById = (sessionLogId: string): BFRSessionLog | undefined => {
    return bfrSessionLogs.find(log => log.id === sessionLogId);
  };

  const canStartBFRSession = (): boolean => {
    return bfrProfile !== null && bfrProfile.safety_acknowledged === true;
  };

  // ============================================
  // Clear data
  // ============================================
  const clearBFRData = async () => {
    try {
      console.log('Clearing BFR data...');
      await AsyncStorage.multiRemove([
        BFR_PROFILE_KEY,
        BFR_SESSION_LOGS_KEY,
        BFR_SET_LOGS_KEY,
        BFR_INTEGRATION_PREFERENCE_KEY,
      ]);
      setBfrProfile(DEFAULT_PROFILE);
      setBfrSessionLogs([]);
      setBfrSetLogs([]);
      setBfrIntegrationPreference({
        user_id: DEFAULT_USER_ID,
        mode: 'OFF',
        enableIPC: false,
        enablePEIC: false,
        updated_at: new Date(),
      });
      console.log('BFR data cleared');
    } catch (error) {
      console.error('Error clearing BFR data:', error);
    }
  };

  return {
    // State
    bfrProfile,
    bfrSessionLogs,
    bfrSetLogs,
    bfrIntegrationPreference,
    loading,
    
    // Profile operations
    saveBFRProfile,
    
    // Session log operations
    createBFRSessionLog,
    saveBFRSessionLog,
    completeBFRSessionLog,
    getBFRSessionLogById,
    
    // Set log operations
    saveBFRSetLog,
    getBFRSetLogsForSession,
    getBFRSetLogsForExercise,
    
    // Integration preference
    updateBFRIntegrationMode,
    updateIPCPreference,
    updatePEICPreference,
    
    // Query helpers
    getCompletedBFRSessions,
    canStartBFRSession,
    
    // Clear data
    clearBFRData,
  };
}
