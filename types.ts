
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { Video } from '@google/genai';

export type TaskPriority = 
  | 'urgent-important' 
  | 'urgent-not-important' 
  | 'not-urgent-important' 
  | 'not-urgent-not-important';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: TaskPriority;
  deadline?: string;
}

export interface DashboardItem {
  id: string;
  label: string;
  url: string;
  logo: string; // Base64 or URL
}

export interface DashboardCategory {
  id: string;
  name: string;
  items: DashboardItem[];
}

export interface CountdownEvent {
  name: string;
  targetDate: string; // ISO string
}

// Added missing exports for Video Generation

/**
 * Aspect ratio options for video generation models.
 */
export enum AspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16',
}

/**
 * Resolution options for video generation.
 */
export enum Resolution {
  P720 = '720p',
  P1080 = '1080p',
}

/**
 * Available Veo models for video generation.
 */
export enum VeoModel {
  VEO = 'veo-3.1-generate-preview',
  VEO_FAST = 'veo-3.1-fast-generate-preview',
}

/**
 * Different modes of video generation supported by the UI.
 */
export enum GenerationMode {
  TEXT_TO_VIDEO = 'Text to Video',
  FRAMES_TO_VIDEO = 'Frames to Video',
  REFERENCES_TO_VIDEO = 'Reference Images',
  EXTEND_VIDEO = 'Extend Video',
}

/**
 * Represents an image file with its base64 data for API requests.
 */
export interface ImageFile {
  file: File;
  base64: string;
}

/**
 * Represents a video file with its base64 data for API requests.
 */
export interface VideoFile {
  file: File;
  base64: string;
}

/**
 * Parameters for calling the video generation service.
 */
export interface GenerateVideoParams {
  prompt?: string;
  model: VeoModel;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  mode: GenerationMode;
  startFrame?: ImageFile | null;
  endFrame?: ImageFile | null;
  referenceImages?: ImageFile[];
  styleImage?: ImageFile | null;
  inputVideo?: VideoFile | null;
  inputVideoObject?: Video | null;
  isLooping?: boolean;
}
