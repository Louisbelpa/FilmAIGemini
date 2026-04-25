/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GameMode {
  SYNOPSIS = "SYNOPSIS",
  EMOJI = "EMOJI",
  CAST = "CAST"
}

export interface MovieQuestion {
  id: string;
  answer: string;
  clue: string;
  options: string[];
  explanation: string;
  hint: string;
}

export interface GameState {
  currentQuestion: MovieQuestion | null;
  score: number;
  questionsAnswered: number;
  isGameOver: boolean;
  loading: boolean;
  selectedAnswer: string | null;
  showFeedback: boolean;
  history: {
    question: string;
    answer: string;
    isCorrect: boolean;
  }[];
}
