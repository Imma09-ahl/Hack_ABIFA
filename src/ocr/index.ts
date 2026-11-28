export { 
  extractTextFromImage, 
  extractTextFromImageWithFallback, 
  terminateWorker, 
  preloadWorker,
  isWorkerReady,
} from './imageReader';
export type { OCRResult, OCRProgress } from './imageReader';