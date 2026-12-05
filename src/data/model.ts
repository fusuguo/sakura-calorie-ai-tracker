/** What the app keeps: meals, the profile with its goals, and the coach's conversation. */
import type { Lang } from "./i18n";

export const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export const MEAL_TYPE_LABELS: Record<MealType, Record<Lang, string>> = {
  breakfast: { zh: "早餐", en: "Breakfast" },
  lunch: { zh: "午餐", en: "Lunch" },
  dinner: { zh: "晚餐", en: "Dinner" },
  snack: { zh: "加餐", en: "Snack" },
};
export function mealTypeLabel(type: MealType, lang: Lang): string {
  return MEAL_TYPE_LABELS[type][lang];
}

export interface Nutrients {
  kcal: number;
  /** Grams. */
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem extends Nutrients {
  name: string;
  /** As the model or the user wrote it: "2 eggs", "150 g". */
  quantity: string;
}

export type EntrySource = "text" | "photo" | "voice" | "manual";
export type Confidence = "low" | "medium" | "high";

export interface Entry {
  id: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  /** Epoch ms, for ordering within the day. */
  time: number;
  mealType: MealType;
  title: string;
  items: FoodItem[];
  source: EntrySource;
  /** What the user typed or said. */
  input?: string;
  confidence?: Confidence;
  notes?: string;
  /** A small JPEG of the photo, when there was one. */
  photo?: Blob;
  /**
   * A hand-picked icon override (category ids from `foodIcons`), shown instead
   * of the photo / auto collage. Absent means "let the app choose".
   */
  icons?: string[];
  /** Epoch ms of the last edit, so the latest one wins when syncing. */
  updated?: number;
}

export const SEXES = ["female", "male"] as const;
export type Sex = (typeof SEXES)[number];

const ACTIVITY_DATA = {
  sedentary: {
    label: { zh: "久坐", en: "Sedentary" },
    hint: { zh: "办公室工作，很少运动", en: "Desk job, little exercise" },
    factor: 1.2,
  },
  light: {
    label: { zh: "轻度活动", en: "Lightly active" },
    hint: { zh: "每周运动 1–3 天", en: "Exercise 1–3 days a week" },
    factor: 1.375,
  },
  moderate: {
    label: { zh: "中度活动", en: "Moderately active" },
    hint: { zh: "每周运动 3–5 天", en: "Exercise 3–5 days a week" },
    factor: 1.55,
  },
  active: {
    label: { zh: "高强度活动", en: "Very active" },
    hint: { zh: "每周 6–7 天高强度运动", en: "Hard exercise 6–7 days a week" },
    factor: 1.725,
  },
  "very-active": {
    label: { zh: "极高活动量", en: "Extra active" },
    hint: { zh: "体力劳动或每天锻炼两次", en: "Physical labour or training twice a day" },
    factor: 1.9,
  },
} as const;
export type Activity = keyof typeof ACTIVITY_DATA;
export const ACTIVITY_KEYS = Object.keys(ACTIVITY_DATA) as Activity[];

/** Activity info with the text fields localized; `factor` stays numeric. */
export function activityInfo(a: Activity, lang: Lang): { label: string; hint: string; factor: number } {
  const d = ACTIVITY_DATA[a];
  return { label: d.label[lang], hint: d.hint[lang], factor: d.factor };
}

const OBJECTIVE_DATA = {
  lose: { zh: "减重", en: "Lose weight" },
  maintain: { zh: "保持体重", en: "Maintain weight" },
  gain: { zh: "增重", en: "Gain weight" },
} as const;
export type Objective = keyof typeof OBJECTIVE_DATA;
export const OBJECTIVE_KEYS = Object.keys(OBJECTIVE_DATA) as Objective[];
export function objectiveLabel(o: Objective, lang: Lang): string {
  return OBJECTIVE_DATA[o][lang];
}

export interface Profile {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  objective: Objective;
  /** Free text for the AI: training, diet, constraints. */
  notes: string;
}

export interface Goals extends Nutrients {
  /** Why these numbers, when the AI proposed them. */
  rationale?: string;
}

/**
 * One set of tape-measure readings, in cm (weight in kg). Zero means "not
 * measured yet": the goals page shows those fields empty.
 */
export interface BodyMeasures {
  weightKg: number;
  shoulderCm: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  bellyCm: number;
  thighCm: number;
  calfCm: number;
}

/**
 * A diary line for one day — the little stone dropped in the journal. Kept
 * per date, ordered by write time, and synced like meals.
 */
export interface Note {
  id: string;
  date: string;
  text: string;
  /** Epoch ms of the write, for ordering and sync. */
  time: number;
  updated?: number;
}

/** What the tape says now, and the long-term shape it is heading for. */
export interface BodyState {
  current: BodyMeasures;
  target: BodyMeasures;
}

/** The fields both the current and the long-term target rows collect. */
export const MEASURE_FIELDS: readonly {
  key: keyof BodyMeasures;
  label: Record<Lang, string>;
  unit: string;
}[] = [
  { key: "weightKg", label: { zh: "体重", en: "Weight" }, unit: "kg" },
  { key: "shoulderCm", label: { zh: "肩围", en: "Shoulders" }, unit: "cm" },
  { key: "chestCm", label: { zh: "胸围", en: "Chest" }, unit: "cm" },
  { key: "waistCm", label: { zh: "腰围", en: "Waist" }, unit: "cm" },
  { key: "hipCm", label: { zh: "臀围", en: "Hips" }, unit: "cm" },
  { key: "bellyCm", label: { zh: "肚围", en: "Belly" }, unit: "cm" },
  { key: "thighCm", label: { zh: "大腿", en: "Thigh" }, unit: "cm" },
  { key: "calfCm", label: { zh: "小腿", en: "Calf" }, unit: "cm" },
];

export const EMPTY_MEASURES: BodyMeasures = {
  weightKg: 0,
  shoulderCm: 0,
  chestCm: 0,
  waistCm: 0,
  hipCm: 0,
  bellyCm: 0,
  thighCm: 0,
  calfCm: 0,
};

export const DEFAULT_BODY: BodyState = {
  current: { ...EMPTY_MEASURES },
  target: { ...EMPTY_MEASURES },
};

/** How an answer ended when it did not end on its own: stopped, cut at the length limit… */
export type AnswerEnd = "stopped" | "length" | "truncated" | "refusal" | "content-filter";

/** A web page the coach read to answer. */
export interface Source {
  url: string;
  title?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: number;
  end?: AnswerEnd;
  /** The pages a web search brought, when the coach searched. */
  sources?: Source[];
}

export const DEFAULT_PROFILE: Profile = {
  sex: "female",
  age: 30,
  heightCm: 168,
  weightKg: 65,
  activity: "light",
  objective: "maintain",
  notes: "",
};

export const DEFAULT_GOALS: Goals = { kcal: 2000, protein: 110, carbs: 230, fat: 70 };

export function newId(): string {
  return crypto.randomUUID();
}
