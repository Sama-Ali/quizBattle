export type TeamColor = "blue" | "green" | "white";

export interface Cell {
  id: number; // 1-25
  owner: TeamColor;
  isAnimating: boolean;
}

export interface Question {
  id: number;
  text: string;
  answer: string;
  category: string;
}

export type GamePhase =
  | "idle"          // waiting for team to pick a cell
  | "question_hidden" // cell selected, waiting to reveal question
  | "question_shown"  // question visible, timer running
  | "timeout"       // time ran out, passing to other team
  | "coloring";     // time to color the cell

export interface GameState {
  cells: Cell[];
  currentTeam: "blue" | "green";
  phase: GamePhase;
  selectedCellId: number | null;
  timerDuration: number; // seconds
  questions: Question[];
}
