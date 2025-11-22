
export enum AppMode {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  PREVIEW = 'PREVIEW',
}

export enum MediaType {
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO',
}

export interface RecordingData {
  blob: Blob;
  url: string;
  type: MediaType;
}

export interface AudioProcessResult {
  reversedBlob: Blob;
  reversedUrl: string;
}

export interface TranslationResult {
  text: string;
  isFunny: boolean;
}

export type ShareVersion = 'original' | 'reversed';
