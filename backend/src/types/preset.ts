export interface NewPreset {
  name: string;
  fight_duration: number;
  rest_duration: number;
  total_rounds: number;
}

export interface Preset extends NewPreset {
  id: string;
}