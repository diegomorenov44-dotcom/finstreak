export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  xp: number;
  streak: number;
  last_activity_date: string | null;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  content: string;
  difficulty: "basico" | "intermedio" | "avanzado";
  category_id: string | null;
  xp_reward: number;
  scheduled_date: string | null;
  created_at: string;
  type: "quiz" | "habit";
  habit_target: number | null;
  habit_unit: string | null;
  habit_duration_days: number | null;
  categories?: Category;
}

export interface HabitLog {
  id: string;
  user_id: string;
  challenge_id: string;
  value: number;
  logged_at: string;
  notes: string | null;
}

export interface Question {
  id: string;
  challenge_id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: "a" | "b" | "c" | "d";
  explanation: string | null;
  order_num: number;
}

export interface UserChallenge {
  id: string;
  user_id: string;
  challenge_id: string;
  score: number;
  completed_at: string;
  challenges?: Challenge;
}

export interface Friendship {
  id: string;
  user_id: string;
  friend_id: string;
  status: "pending" | "accepted";
  created_at: string;
  profiles?: Profile;
}

export type DifficultyLabel = {
  basico: string;
  intermedio: string;
  avanzado: string;
};
