
import AsyncStorage from '@react-native-async-storage/async-storage';

const EXERCISE_NOTES_KEY = '@exercise_plan_notes';
const WORKOUT_SESSION_NOTES_KEY = '@workout_session_notes';

// ============================================================
// PLAN NOTES (Long-term notes for exercises in the planner)
// ============================================================

export interface ExercisePlanNote {
  workoutDayId: string;
  exerciseTemplateId: string;
  planNote: string;
}

export async function savePlanNote(
  workoutDayId: string,
  exerciseTemplateId: string,
  planNote: string
): Promise<void> {
  try {
    const existingNotes = await loadAllPlanNotes();
    const noteIndex = existingNotes.findIndex(
      n => n.workoutDayId === workoutDayId && n.exerciseTemplateId === exerciseTemplateId
    );

    if (planNote.trim() === '') {
      // Remove note if empty
      if (noteIndex >= 0) {
        existingNotes.splice(noteIndex, 1);
      }
    } else {
      // Add or update note
      if (noteIndex >= 0) {
        existingNotes[noteIndex].planNote = planNote;
      } else {
        existingNotes.push({ workoutDayId, exerciseTemplateId, planNote });
      }
    }

    await AsyncStorage.setItem(EXERCISE_NOTES_KEY, JSON.stringify(existingNotes));
  } catch (error) {
    console.error('Error saving plan note:', error);
  }
}

export async function loadAllPlanNotes(): Promise<ExercisePlanNote[]> {
  try {
    const data = await AsyncStorage.getItem(EXERCISE_NOTES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading plan notes:', error);
    return [];
  }
}

export async function getPlanNote(
  workoutDayId: string,
  exerciseTemplateId: string
): Promise<string> {
  const notes = await loadAllPlanNotes();
  const note = notes.find(
    n => n.workoutDayId === workoutDayId && n.exerciseTemplateId === exerciseTemplateId
  );
  return note?.planNote || '';
}

// ============================================================
// SESSION NOTES (Per-workout and per-exercise notes during execution)
// ============================================================

export interface WorkoutSessionNotes {
  workoutDayId: string;
  completedAt: Date;
  sessionNote?: string; // Overall workout note
  exerciseNotes: {
    exerciseTemplateId: string;
    note: string;
  }[];
}

export async function saveWorkoutSessionNotes(
  workoutDayId: string,
  sessionNote: string,
  exerciseNotes: { exerciseTemplateId: string; note: string }[]
): Promise<void> {
  try {
    const existingNotes = await loadAllSessionNotes();
    
    // Find existing session or create new
    const sessionIndex = existingNotes.findIndex(
      s => s.workoutDayId === workoutDayId
    );

    const sessionData: WorkoutSessionNotes = {
      workoutDayId,
      completedAt: new Date(),
      sessionNote: sessionNote.trim() || undefined,
      exerciseNotes: exerciseNotes.filter(en => en.note.trim() !== ''),
    };

    if (sessionIndex >= 0) {
      existingNotes[sessionIndex] = sessionData;
    } else {
      existingNotes.push(sessionData);
    }

    await AsyncStorage.setItem(WORKOUT_SESSION_NOTES_KEY, JSON.stringify(existingNotes));
  } catch (error) {
    console.error('Error saving workout session notes:', error);
  }
}

export async function loadAllSessionNotes(): Promise<WorkoutSessionNotes[]> {
  try {
    const data = await AsyncStorage.getItem(WORKOUT_SESSION_NOTES_KEY);
    if (!data) return [];
    
    const parsed = JSON.parse(data);
    return parsed.map((s: any) => ({
      ...s,
      completedAt: new Date(s.completedAt),
    }));
  } catch (error) {
    console.error('Error loading session notes:', error);
    return [];
  }
}

export async function getWorkoutSessionNotes(
  workoutDayId: string
): Promise<WorkoutSessionNotes | undefined> {
  const notes = await loadAllSessionNotes();
  return notes.find(n => n.workoutDayId === workoutDayId);
}
