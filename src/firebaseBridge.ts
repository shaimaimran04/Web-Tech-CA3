import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  inMemoryPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
let authInstance: Auth;
try {
  authInstance = initializeAuth(app, {
    persistence: [
      indexedDBLocalPersistence,
      browserLocalPersistence,
      browserSessionPersistence,
      inMemoryPersistence,
    ],
    popupRedirectResolver: browserPopupRedirectResolver,
  });
} catch {
  authInstance = getAuth(app);
}
export const auth = authInstance;
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function isFormattedFirestoreError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  try {
    const parsed = JSON.parse(error.message) as Partial<FirestoreErrorInfo>;
    return (
      Boolean(parsed) &&
      typeof parsed === 'object' &&
      typeof parsed.error === 'string' &&
      typeof parsed.operationType === 'string' &&
      'authInfo' in parsed
    );
  } catch {
    return false;
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  if (isFormattedFirestoreError(error)) {
    throw error;
  }
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export interface SunseedUserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
}

type StateRecord = Record<string, unknown>;

const ALLOWED_STATE_KEYS = [
  'seeds',
  'pageTheme',
  'selectedFlowerId',
  'selectedPotColor',
  'selectedTaskColor',
  'selectedHabitColor',
  'selectedJournalColor',
  'selectedReminderColor',
  'calendarColor',
  'weather',
  'taskFilter',
  'lastHabitDate',
  'tasks',
  'gardenPots',
  'collectionBook',
  'habits',
  'journalEntries',
  'reminders',
  'expenseCurrency',
  'monthlyBudget',
  'monthlyBudgets',
  'monthlyExtras',
  'selectedExpenseColor',
  'expenseFilter',
  'expenseCategoryFilter',
  'expenses',
  'savingsGoal',
  'profile',
  'stats',
] as const;

const USER_DOC_ROOT_KEYS = new Set([
  'uid',
  'displayName',
  'photoURL',
  'stateData',
  'createdAt',
  'updatedAt',
]);

const SAFE_DATA_IMAGE_REGEX = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const utf8Encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

function truncateStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  let result = '';
  for (const ch of val) {
    const next = result + ch;
    if (next.length > maxLen) break;
    if (utf8Encoder && utf8Encoder.encode(next).length > maxLen) break;
    result = next;
  }
  return result;
}

function isPlainObject(val: unknown): val is StateRecord {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

function isFirestoreTimestamp(val: unknown): boolean {
  return val instanceof Timestamp || (isPlainObject(val) && typeof val.toMillis === 'function');
}

function isValidRootDocSchema(docData: unknown, uid: string): boolean {
  if (!isPlainObject(docData)) return false;
  const keys = Object.keys(docData);
  for (const key of keys) {
    if (!USER_DOC_ROOT_KEYS.has(key)) return false;
  }
  return (
    docData.uid === uid &&
    typeof docData.displayName === 'string' &&
    Array.from(docData.displayName).length <= 120 &&
    typeof docData.photoURL === 'string' &&
    Array.from(docData.photoURL).length <= 500 &&
    isFirestoreTimestamp(docData.createdAt) &&
    isFirestoreTimestamp(docData.updatedAt) &&
    isPlainObject(docData.stateData)
  );
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeIsoDateStr(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(trimmed) ? trimmed : fallback;
}

function sanitizeStateForFirestore(raw: StateRecord): StateRecord {
  const cleaned: StateRecord = {};
  for (const key of ALLOWED_STATE_KEYS) {
    if (raw[key] !== undefined) {
      cleaned[key] = raw[key];
    }
  }

  const todayIso = getTodayIso();

  const rawSeeds =
    typeof cleaned.seeds === 'number' && Number.isFinite(cleaned.seeds) ? cleaned.seeds : 10;
  cleaned.seeds = Math.min(1000000, Math.max(0, Math.round(rawSeeds)));
  cleaned.pageTheme = truncateStr(cleaned.pageTheme, 32, 'cream') || 'cream';
  cleaned.selectedFlowerId = truncateStr(cleaned.selectedFlowerId, 32, 'daisy') || 'daisy';
  cleaned.selectedPotColor = truncateStr(cleaned.selectedPotColor, 24, 'terracotta') || 'terracotta';
  cleaned.selectedTaskColor = truncateStr(cleaned.selectedTaskColor, 16, 'theme') || 'theme';
  cleaned.selectedHabitColor = truncateStr(cleaned.selectedHabitColor, 16, 'theme') || 'theme';
  cleaned.selectedJournalColor = truncateStr(cleaned.selectedJournalColor, 16, 'theme') || 'theme';
  cleaned.selectedReminderColor = truncateStr(cleaned.selectedReminderColor, 16, 'theme') || 'theme';
  cleaned.calendarColor = truncateStr(cleaned.calendarColor, 16, 'theme') || 'theme';

  const rawWeather = isPlainObject(cleaned.weather) ? cleaned.weather : {};
  cleaned.weather = {
    condition: truncateStr(rawWeather.condition, 32, 'sunny') || 'sunny',
    tempC:
      typeof rawWeather.tempC === 'number' && Number.isFinite(rawWeather.tempC)
        ? Math.round(rawWeather.tempC)
        : null,
    unit: rawWeather.unit === 'F' ? 'F' : 'C',
    location: truncateStr(rawWeather.location, 120, 'Local Weather') || 'Local Weather',
    lastUpdated:
      typeof rawWeather.lastUpdated === 'number' &&
      Number.isFinite(rawWeather.lastUpdated) &&
      rawWeather.lastUpdated >= 0
        ? Math.round(rawWeather.lastUpdated)
        : 0,
  };

  const rawTaskFilter = truncateStr(cleaned.taskFilter, 16, 'all');
  cleaned.taskFilter = ['all', 'pending', 'completed'].includes(rawTaskFilter) ? rawTaskFilter : 'all';
  cleaned.lastHabitDate = sanitizeIsoDateStr(cleaned.lastHabitDate, todayIso);

  cleaned.expenseCurrency = truncateStr(cleaned.expenseCurrency, 16, '$') || '$';
  const rawBudget =
    typeof cleaned.monthlyBudget === 'number' && Number.isFinite(cleaned.monthlyBudget)
      ? cleaned.monthlyBudget
      : 500;
  cleaned.monthlyBudget = Math.min(1000000000, Math.max(0, rawBudget));

  const rawMonthlyBudgets = isPlainObject(cleaned.monthlyBudgets) ? cleaned.monthlyBudgets : {};
  const sanitizedBudgets: Record<string, number> = {};
  for (const [monthKey, val] of Object.entries(rawMonthlyBudgets)) {
    if (Object.keys(sanitizedBudgets).length >= 60) break;
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey) && typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      sanitizedBudgets[monthKey] = Math.min(1000000000, val);
    }
  }
  cleaned.monthlyBudgets = sanitizedBudgets;

  const rawMonthlyExtras = isPlainObject(cleaned.monthlyExtras) ? cleaned.monthlyExtras : {};
  const sanitizedExtras: Record<string, number> = {};
  for (const [monthKey, val] of Object.entries(rawMonthlyExtras)) {
    if (Object.keys(sanitizedExtras).length >= 60) break;
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey) && typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      sanitizedExtras[monthKey] = Math.min(1000000000, val);
    }
  }
  cleaned.monthlyExtras = sanitizedExtras;

  cleaned.selectedExpenseColor = truncateStr(cleaned.selectedExpenseColor, 16, 'butter') || 'butter';
  const rawExpFilter = truncateStr(cleaned.expenseFilter, 16, 'all');
  cleaned.expenseFilter = ['all', 'today', 'month'].includes(rawExpFilter) ? rawExpFilter : 'all';
  cleaned.expenseCategoryFilter = truncateStr(cleaned.expenseCategoryFilter, 32, 'all') || 'all';

  const filterPlainObjects = (arr: unknown, maxLen: number): StateRecord[] =>
    Array.isArray(arr) ? arr.filter(isPlainObject).slice(0, maxLen) : [];

  cleaned.tasks = filterPlainObjects(cleaned.tasks, 300).map((t, idx) => ({
    id: truncateStr(t.id, 64, `task-${idx}`) || `task-${idx}`,
    title: truncateStr(t.title, 120, 'Untitled Task') || 'Untitled Task',
    category: truncateStr(t.category, 32, 'Personal') || 'Personal',
    dueDate: sanitizeIsoDateStr(t.dueDate, todayIso),
    color: truncateStr(t.color, 16, 'theme') || 'theme',
    customEmoji: truncateStr(t.customEmoji, 16, ''),
    completed: Boolean(t.completed),
    rewarded: Boolean(t.rewarded),
  }));

  cleaned.gardenPots = filterPlainObjects(cleaned.gardenPots, 60).map((pot, idx) => {
    const rawStage = typeof pot.stage === 'number' && Number.isFinite(pot.stage) ? Math.round(pot.stage) : 0;
    const flowerId = typeof pot.flowerId === 'string' && pot.flowerId ? truncateStr(pot.flowerId, 32, '') : null;
    const safeStage = flowerId ? Math.min(3, Math.max(1, rawStage || 1)) : 0;
    return {
      potIndex: idx,
      flowerId,
      stage: safeStage,
      potColor: truncateStr(pot.potColor, 24, 'terracotta') || 'terracotta',
      potStyle: truncateStr(pot.potStyle, 24, 'classic') || 'classic',
      savedToBook: Boolean(pot.savedToBook),
    };
  });

  cleaned.collectionBook = filterPlainObjects(cleaned.collectionBook, 300).map((entry, idx) => ({
    id: truncateStr(entry.id, 64, `flower-${idx}`) || `flower-${idx}`,
    flowerId: truncateStr(entry.flowerId, 32, 'daisy') || 'daisy',
    speciesName: truncateStr(entry.speciesName, 40, 'Flower') || 'Flower',
    name: truncateStr(entry.name, 40, 'Flower') || 'Flower',
    note: truncateStr(entry.note, 80, ''),
    potColor: truncateStr(entry.potColor, 24, 'terracotta') || 'terracotta',
    potStyle: truncateStr(entry.potStyle, 24, 'classic') || 'classic',
    collectedAt: sanitizeIsoDateStr(entry.collectedAt, todayIso),
  }));

  cleaned.habits = filterPlainObjects(cleaned.habits, 100).map((h, idx) => {
    const rawTotalDays =
      typeof h.totalDays === 'number' && Number.isFinite(h.totalDays) ? Math.round(h.totalDays) : 0;
    return {
      id: truncateStr(h.id, 64, `habit-${idx}`) || `habit-${idx}`,
      name: truncateStr(h.name, 80, 'Daily Habit') || 'Daily Habit',
      icon: truncateStr(h.icon, 24, 'star') || 'star',
      customEmoji: truncateStr(h.customEmoji, 16, ''),
      color: truncateStr(h.color, 16, 'theme') || 'theme',
      doneToday: Boolean(h.doneToday),
      totalDays: Math.min(100000, Math.max(0, rawTotalDays)),
    };
  });

  cleaned.journalEntries = filterPlainObjects(cleaned.journalEntries, 300).map((entry, idx) => ({
    id: truncateStr(entry.id, 64, `journal-${idx}`) || `journal-${idx}`,
    title: truncateStr(entry.title, 120, ''),
    date: sanitizeIsoDateStr(entry.date, todayIso),
    mood: truncateStr(entry.mood, 32, '☀️ Sunny') || '☀️ Sunny',
    color: truncateStr(entry.color, 16, 'theme') || 'theme',
    body: truncateStr(entry.body, 2000, ''),
  }));

  cleaned.reminders = filterPlainObjects(cleaned.reminders, 300).map((rem, idx) => ({
    id: truncateStr(rem.id, 64, `rem-${idx}`) || `rem-${idx}`,
    title: truncateStr(rem.title, 100, 'Reminder') || 'Reminder',
    date: sanitizeIsoDateStr(rem.date, todayIso),
    category: truncateStr(rem.category, 32, 'Reminder') || 'Reminder',
    emoji: truncateStr(rem.emoji, 16, ''),
    color: truncateStr(rem.color, 16, 'theme') || 'theme',
    isSpecial: Boolean(rem.isSpecial),
  }));

  cleaned.expenses = filterPlainObjects(cleaned.expenses, 500).map((exp, idx) => {
    const rawAmt = typeof exp.amount === 'number' && Number.isFinite(exp.amount) ? exp.amount : 0;
    return {
      id: truncateStr(exp.id, 64, `exp-${idx}`) || `exp-${idx}`,
      title: truncateStr(exp.title, 120, 'Expense') || 'Expense',
      amount: Math.min(1000000000, Math.max(0, Math.round(rawAmt * 100) / 100)),
      category: truncateStr(exp.category, 32, 'Other') || 'Other',
      date: sanitizeIsoDateStr(exp.date, todayIso),
      color: truncateStr(exp.color, 16, 'butter') || 'butter',
    };
  });

  const goal = isPlainObject(cleaned.savingsGoal) ? cleaned.savingsGoal : {};
  const rawGoalName = truncateStr(goal.name, 80, '').trim();
  const goalName = rawGoalName || 'Savings Goal';
  const goalTarget =
    typeof goal.target === 'number' && Number.isFinite(goal.target) && goal.target > 0
      ? Math.min(1000000000, goal.target)
      : 500;
  const goalCurrent =
    typeof goal.current === 'number' && Number.isFinite(goal.current) && goal.current >= 0
      ? Math.min(1000000000, goal.current)
      : 0;
  const goalHistory = filterPlainObjects(goal.history, 200).map((entry, idx) => {
    const rawAmt = typeof entry.amount === 'number' && Number.isFinite(entry.amount) ? entry.amount : 0;
    return {
      id: truncateStr(entry.id, 64, `sav-${idx}`) || `sav-${idx}`,
      amount: Math.max(-1000000000, Math.min(1000000000, Math.round(rawAmt * 100) / 100)),
      note: truncateStr(entry.note, 80, ''),
      date: sanitizeIsoDateStr(entry.date, todayIso),
    };
  });

  cleaned.savingsGoal = {
    name: goalName,
    target: goalTarget,
    current: goalCurrent,
    history: goalHistory,
  };

  const prof = isPlainObject(cleaned.profile) ? cleaned.profile : {};
  const rawCustomImage = typeof prof.customImage === 'string' ? prof.customImage : '';
  const safeCustomImage =
    rawCustomImage.length <= 40000 && SAFE_DATA_IMAGE_REGEX.test(rawCustomImage) ? rawCustomImage : '';
  const rawAvatarMode = truncateStr(prof.avatarMode, 16, 'google') || 'google';
  const safeAvatarMode = ['google', 'pixel', 'emoji', 'upload'].includes(rawAvatarMode)
    ? rawAvatarMode
    : 'google';

  cleaned.profile = {
    nickname: truncateStr(prof.nickname, 40, ''),
    tagline: truncateStr(prof.tagline, 40, ''),
    bio: truncateStr(prof.bio, 100, ''),
    avatarMode: safeAvatarMode,
    pixelAvatarId: truncateStr(prof.pixelAvatarId, 32, 'sunflower') || 'sunflower',
    customEmoji: truncateStr(prof.customEmoji, 16, '🌻') || '🌻',
    customImage: safeCustomImage,
    accentColor: truncateStr(prof.accentColor, 16, 'pink') || 'pink',
    selectedTitleId: truncateStr(prof.selectedTitleId, 40, ''),
  };

  const rawStats = isPlainObject(cleaned.stats) ? cleaned.stats : {};
  const clampStat = (val: unknown): number =>
    typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.min(1000000, Math.round(val)) : 0;
  const rawFlowerCounts = isPlainObject(rawStats.flowerCounts) ? rawStats.flowerCounts : {};
  const safeFlowerCounts: Record<string, number> = {};
  for (const [fId, countVal] of Object.entries(rawFlowerCounts)) {
    if (Object.keys(safeFlowerCounts).length >= 30) break;
    if (/^[a-z0-9_-]{1,32}$/i.test(fId)) {
      safeFlowerCounts[fId] = clampStat(countVal);
    }
  }
  cleaned.stats = {
    seedsPlanted: clampStat(rawStats.seedsPlanted),
    flowersBloomed: clampStat(rawStats.flowersBloomed),
    plantsWatered: clampStat(rawStats.plantsWatered),
    tasksCompleted: clampStat(rawStats.tasksCompleted),
    flowerCounts: safeFlowerCounts,
  };

  return JSON.parse(JSON.stringify(cleaned)) as StateRecord;
}

function toProfile(user: User): SunseedUserProfile {
  return {
    uid: user.uid,
    displayName: truncateStr(user.displayName || user.email?.split('@')[0] || 'Friend', 120, 'Friend'),
    email: user.email || '',
    photoURL: truncateStr(user.photoURL || '', 500, ''),
  };
}

export interface SunseedFirebaseBridge {
  getCurrentUser: () => SunseedUserProfile | null;
  signInWithGoogle: () => Promise<SunseedUserProfile | null>;
  signOutUser: () => Promise<void>;
  saveCloudState: (state: StateRecord) => Promise<void>;
  initAuthSync: (callbacks: {
    getLocalState: () => StateRecord;
    onUserChanged: (profile: SunseedUserProfile | null) => void;
    onCloudState: (state: StateRecord) => void;
    onCloudReady?: () => void;
    onAuthError?: (message: string) => void;
    onSyncError?: (message: string) => void;
  }) => void;
}

declare global {
  interface Window {
    sunseedFirebase?: SunseedFirebaseBridge;
  }
}

interface BridgeCallbacks {
  getLocalState: () => StateRecord;
  onUserChanged: (profile: SunseedUserProfile | null) => void;
  onCloudState: (state: StateRecord) => void;
  onCloudReady?: () => void;
  onAuthError?: (message: string) => void;
  onSyncError?: (message: string) => void;
}

let activeSnapshotUnsub: Unsubscribe | null = null;
let saveDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let pendingStateToSave: StateRecord | null = null;
let hasInitializedDoc = false;
let localDirtyBeforeInit = false;
let isSavingInFlight = false;
let consecutiveSaveFailures = 0;
let hasNotifiedSyncErrorForBatch = false;
let lastConfirmedCloudJson: string | null = null;
let activeCallbacks: BridgeCallbacks | null = null;
let unloadHandlersBound = false;
let authSessionToken = 0;

const MAX_TRANSIENT_RETRIES = 2;

function isNotFoundFirestoreError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'code' in error && (error as { code?: unknown }).code === 'not-found') {
    return true;
  }
  const msg = error instanceof Error ? error.message : String(error);
  return msg.includes('No document to update');
}

function isPermissionDeniedError(error: unknown): boolean {
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    (error as { code?: unknown }).code === 'permission-denied'
  ) {
    return true;
  }
  const msg = error instanceof Error ? error.message : String(error);
  return msg.includes('Missing or insufficient permissions');
}

function isNonRetryableFirestoreError(error: unknown): boolean {
  if (isPermissionDeniedError(error)) return true;
  const code =
    error && typeof error === 'object' && 'code' in error ? String((error as { code?: unknown }).code) : '';
  if (['invalid-argument', 'resource-exhausted', 'unauthenticated', 'failed-precondition'].includes(code)) {
    return true;
  }
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('quota exceeded') ||
    msg.includes('invalid-argument') ||
    msg.includes('permission') ||
    msg.includes('unauthenticated')
  );
}

async function fetchUserDocFresh(userRef: ReturnType<typeof doc>) {
  try {
    return await getDocFromServer(userRef);
  } catch (error) {
    const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
    if (msg.includes('offline') || msg.includes('unavailable') || msg.includes('network')) {
      const cachedSnap = await getDoc(userRef);
      if (cachedSnap.exists()) {
        return cachedSnap;
      }
    }
    throw error;
  }
}

async function persistUserDoc(user: User, state: StateRecord, isCreate: boolean, allowCreateRecovery = true): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const profile = toProfile(user);
  const sanitizedState = sanitizeStateForFirestore(state);
  const serializedState = JSON.stringify(sanitizedState);

  if (isCreate) {
    try {
      await setDoc(userRef, {
        uid: profile.uid,
        displayName: profile.displayName,
        photoURL: profile.photoURL,
        stateData: sanitizedState,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      hasInitializedDoc = true;
      lastConfirmedCloudJson = serializedState;
    } catch (error) {
      if (allowCreateRecovery && isPermissionDeniedError(error)) {
        try {
          const serverSnap = await getDocFromServer(userRef);
          if (serverSnap.exists()) {
            const existingData = serverSnap.data();
            if (isValidRootDocSchema(existingData, user.uid)) {
              await persistUserDoc(user, state, false, false);
              return;
            }
            if (auth.currentUser?.uid === user.uid) {
              await deleteDoc(userRef);
              await persistUserDoc(user, state, true, false);
              return;
            }
          }
        } catch {
          // Fall through to structured Firestore error reporting below
        }
      }
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
    return;
  }

  try {
    await updateDoc(userRef, {
      displayName: profile.displayName,
      photoURL: profile.photoURL,
      stateData: sanitizedState,
      updatedAt: serverTimestamp(),
    });
    hasInitializedDoc = true;
    lastConfirmedCloudJson = serializedState;
  } catch (error) {
    if (isNotFoundFirestoreError(error)) {
      await persistUserDoc(user, state, true, false);
      return;
    }
    if (allowCreateRecovery && isPermissionDeniedError(error)) {
      let currentSnap;
      try {
        currentSnap = await fetchUserDocFresh(userRef);
      } catch (fetchErr) {
        if (isPermissionDeniedError(fetchErr)) {
          handleFirestoreError(fetchErr, OperationType.GET, userPath);
        }
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }

      if (!currentSnap.exists()) {
        await persistUserDoc(user, state, true, false);
        return;
      }

      // Repair incompatible or legacy owner record while keeping current sanitized state
      if (auth.currentUser?.uid === user.uid) {
        try {
          await deleteDoc(userRef);
        } catch (deleteErr) {
          handleFirestoreError(deleteErr, OperationType.DELETE, userPath);
        }
        await persistUserDoc(user, state, true, false);
        return;
      }
    }
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

function flushPendingSave(): void {
  if (saveDebounceTimer) {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
  }
  const targetUser = auth.currentUser;
  const latestState = pendingStateToSave;
  if (!targetUser || !latestState || !hasInitializedDoc) return;
  if (isSavingInFlight) {
    saveDebounceTimer = setTimeout(flushPendingSave, 200);
    return;
  }

  pendingStateToSave = null;
  isSavingInFlight = true;
  let shouldScheduleNext = false;
  let retryDelayMs = 300;

  void persistUserDoc(targetUser, latestState, false)
    .then(() => {
      consecutiveSaveFailures = 0;
      hasNotifiedSyncErrorForBatch = false;
      if (pendingStateToSave) {
        shouldScheduleNext = true;
      }
    })
    .catch((err) => {
      console.error('Failed to sync state to Firestore:', err);
      const nonRetryable = isNonRetryableFirestoreError(err);
      if (!nonRetryable && consecutiveSaveFailures < MAX_TRANSIENT_RETRIES) {
        consecutiveSaveFailures += 1;
        if (!pendingStateToSave) {
          pendingStateToSave = latestState;
        }
        shouldScheduleNext = true;
        retryDelayMs = 2000 * consecutiveSaveFailures;
      } else if (!hasNotifiedSyncErrorForBatch) {
        hasNotifiedSyncErrorForBatch = true;
        const msg = err instanceof Error ? err.message : 'Unable to save changes to cloud.';
        activeCallbacks?.onSyncError?.(msg);
      }
    })
    .finally(() => {
      isSavingInFlight = false;
      if (shouldScheduleNext && pendingStateToSave && !saveDebounceTimer && auth.currentUser && hasInitializedDoc) {
        saveDebounceTimer = setTimeout(flushPendingSave, retryDelayMs);
      }
    });
}

function ensureFlushListenersBound(): void {
  if (unloadHandlersBound || typeof window === 'undefined') return;
  unloadHandlersBound = true;
  window.addEventListener('pagehide', flushPendingSave);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushPendingSave();
    }
  });
}

let activeSignInPromise: Promise<SunseedUserProfile | null> | null = null;

const bridge: SunseedFirebaseBridge = {
  getCurrentUser() {
    return auth.currentUser ? toProfile(auth.currentUser) : null;
  },

  async signInWithGoogle() {
    if (activeSignInPromise) {
      return activeSignInPromise;
    }
    activeSignInPromise = (async () => {
      try {
        const credential = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
        return credential.user ? toProfile(credential.user) : null;
      } catch (err) {
        const code = err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
        if (code === 'auth/web-storage-unsupported' || code === 'auth/operation-not-supported-in-this-environment') {
          await setPersistence(auth, inMemoryPersistence);
          const retryCred = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
          return retryCred.user ? toProfile(retryCred.user) : null;
        }
        throw err;
      } finally {
        activeSignInPromise = null;
      }
    })();
    return activeSignInPromise;
  },

  async signOutUser() {
    authSessionToken += 1;
    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = null;
    }
    if (activeSnapshotUnsub) {
      activeSnapshotUnsub();
      activeSnapshotUnsub = null;
    }
    hasInitializedDoc = false;
    localDirtyBeforeInit = false;
    isSavingInFlight = false;
    consecutiveSaveFailures = 0;
    hasNotifiedSyncErrorForBatch = false;
    lastConfirmedCloudJson = null;
    pendingStateToSave = null;
    await signOut(auth);
  },

  async saveCloudState(state: StateRecord) {
    const user = auth.currentUser;
    if (!user) return;

    consecutiveSaveFailures = 0;
    hasNotifiedSyncErrorForBatch = false;
    pendingStateToSave = state;
    if (!hasInitializedDoc) {
      localDirtyBeforeInit = true;
      return;
    }

    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
    }

    saveDebounceTimer = setTimeout(() => {
      flushPendingSave();
    }, 300);
  },

  initAuthSync(callbacks) {
    activeCallbacks = callbacks;
    ensureFlushListenersBound();

    onAuthStateChanged(auth, async (user) => {
      const sessionToken = ++authSessionToken;
      if (activeSnapshotUnsub) {
        activeSnapshotUnsub();
        activeSnapshotUnsub = null;
      }
      if (saveDebounceTimer) {
        clearTimeout(saveDebounceTimer);
        saveDebounceTimer = null;
      }
      hasInitializedDoc = false;
      isSavingInFlight = false;
      consecutiveSaveFailures = 0;
      hasNotifiedSyncErrorForBatch = false;
      lastConfirmedCloudJson = null;

      if (!user) {
        localDirtyBeforeInit = false;
        pendingStateToSave = null;
        callbacks.onUserChanged(null);
        return;
      }

      const profile = toProfile(user);
      callbacks.onUserChanged(profile);

      const userPath = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);

      try {
        const snap = await fetchUserDocFresh(userRef);
        if (sessionToken !== authSessionToken) return;

        if (!snap.exists()) {
          const localState = pendingStateToSave ?? callbacks.getLocalState();
          pendingStateToSave = null;
          localDirtyBeforeInit = false;
          await persistUserDoc(user, localState, true);
          if (sessionToken !== authSessionToken) return;
        } else {
          const docData = snap.data();
          const hasCloudState = isPlainObject(docData?.stateData);

          if (!isValidRootDocSchema(docData, user.uid)) {
            const stateToMigrate = localDirtyBeforeInit
              ? pendingStateToSave ?? callbacks.getLocalState()
              : hasCloudState
                ? (docData.stateData as StateRecord)
                : callbacks.getLocalState();

            if (!localDirtyBeforeInit && hasCloudState) {
              callbacks.onCloudState(docData.stateData as StateRecord);
            }
            pendingStateToSave = null;
            localDirtyBeforeInit = false;
            try {
              await deleteDoc(userRef);
            } catch (deleteErr) {
              handleFirestoreError(deleteErr, OperationType.DELETE, userPath);
            }
            if (sessionToken !== authSessionToken) return;
            await persistUserDoc(user, stateToMigrate, true);
            if (sessionToken !== authSessionToken) return;
          } else {
            if (localDirtyBeforeInit) {
              const latestLocal = pendingStateToSave ?? callbacks.getLocalState();
              pendingStateToSave = null;
              localDirtyBeforeInit = false;
              await persistUserDoc(user, latestLocal, false);
              if (sessionToken !== authSessionToken) return;
            } else if (hasCloudState) {
              pendingStateToSave = null;
              lastConfirmedCloudJson = JSON.stringify(sanitizeStateForFirestore(docData.stateData as StateRecord));
              callbacks.onCloudState(docData.stateData as StateRecord);
              hasInitializedDoc = true;
            } else {
              const localState = pendingStateToSave ?? callbacks.getLocalState();
              pendingStateToSave = null;
              await persistUserDoc(user, localState, false);
              if (sessionToken !== authSessionToken) return;
            }
          }
        }

        if (sessionToken !== authSessionToken) return;
        hasInitializedDoc = true;
        callbacks.onCloudReady?.();
        if (pendingStateToSave && hasInitializedDoc && !saveDebounceTimer) {
          localDirtyBeforeInit = false;
          saveDebounceTimer = setTimeout(flushPendingSave, 300);
        }
      } catch (error) {
        if (sessionToken !== authSessionToken) return;
        let finalErrMsg = 'Unable to sync account data.';
        try {
          handleFirestoreError(error, OperationType.GET, userPath);
        } catch (wrappedError) {
          finalErrMsg = wrappedError instanceof Error ? wrappedError.message : finalErrMsg;
        }
        callbacks.onAuthError?.(finalErrMsg);
        return;
      }

      if (sessionToken !== authSessionToken) return;
      activeSnapshotUnsub = onSnapshot(
        userRef,
        (snapshot) => {
          if (
            sessionToken !== authSessionToken ||
            snapshot.metadata.hasPendingWrites ||
            !snapshot.exists() ||
            pendingStateToSave ||
            isSavingInFlight
          ) {
            return;
          }
          const data = snapshot.data();
          if (data && isPlainObject(data.stateData)) {
            const incomingJson = JSON.stringify(sanitizeStateForFirestore(data.stateData));
            if (incomingJson === lastConfirmedCloudJson) {
              return;
            }
            lastConfirmedCloudJson = incomingJson;
            callbacks.onCloudState(data.stateData);
          }
        },
        (error) => {
          if (sessionToken !== authSessionToken) return;
          try {
            handleFirestoreError(error, OperationType.GET, userPath);
          } catch (wrappedError) {
            const msg = wrappedError instanceof Error ? wrappedError.message : 'Unable to sync account data.';
            callbacks.onSyncError?.(msg);
          }
        }
      );
    });
  },
};

window.sunseedFirebase = bridge;
window.dispatchEvent(new CustomEvent('sunseed:firebase-ready'));
