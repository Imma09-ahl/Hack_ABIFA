import { createWorker, type Worker } from 'tesseract.js';

export interface OCRResult {
  text: string;
  confidence: number;
  language: string;
  processingTimeMs: number;
  error?: string;
}

export interface OCRProgress {
  status: string;
  progress: number;
}

type ProgressCallback = (progress: OCRProgress) => void;

let workerInstance: Worker | null = null;
let workerPromise: Promise<Worker> | null = null;

const SUPPORTED_LANGUAGES = ['fra', 'eng'] as const;
const DEFAULT_LANGUAGE = 'fra';

async function getWorker(): Promise<Worker> {
  if (workerInstance) return workerInstance;
  
  if (!workerPromise) {
    workerPromise = (async () => {
      const worker = await createWorker();
      await worker.loadLanguage(SUPPORTED_LANGUAGES.join('+'));
      await worker.initialize(SUPPORTED_LANGUAGES.join('+'));
      await worker.setParameters({
        tessedit_pageseg_mode: '6',
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?@#%&*()[]{}-+=/:;\'"\\|<>_~`^€$£¥₣₤₦₵₹₩₪₫₭₮₯₰₱₲₳₴₵₶₷₸₹₺₻₼₽₾℅ℓ№™℠℗©®℞℮∂∆∏∑−√∞∫≈≠≤≥',
      });
      workerInstance = worker;
      return worker;
    })();
  }
  
  return workerPromise;
}

export async function extractTextFromImage(
  imageSource: HTMLImageElement | HTMLCanvasElement | File | Blob | string,
  options: {
    language?: typeof SUPPORTED_LANGUAGES[number];
    onProgress?: ProgressCallback;
  } = {}
): Promise<OCRResult> {
  const startTime = Date.now();
  const language = options.language || DEFAULT_LANGUAGE;
  
  try {
    const worker = await getWorker();
    
    if (options.onProgress) {
      worker.on('progress', (p: { status: string; progress: number }) => {
        options.onProgress?.({
          status: p.status,
          progress: Math.round(p.progress * 100),
        });
      });
    }
    
    const { data } = await worker.recognize(imageSource, language);
    
    const processingTimeMs = Date.now() - startTime;
    
    if (!data.text || data.text.trim().length < 3) {
      return {
        text: '',
        confidence: 0,
        language,
        processingTimeMs,
        error: 'Texte extrait trop court ou vide. L\'image est peut-être illisible ou ne contient pas de texte.',
      };
    }
    
    return {
      text: data.text.trim(),
      confidence: Math.round(data.confidence),
      language,
      processingTimeMs,
    };
  } catch (error) {
    const processingTimeMs = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue lors de l\'OCR';
    
    return {
      text: '',
      confidence: 0,
      language,
      processingTimeMs,
      error: `Échec de l'extraction de texte : ${errorMessage}`,
    };
  }
}

export async function extractTextFromImageWithFallback(
  imageSource: HTMLImageElement | HTMLCanvasElement | File | Blob | string,
  onProgress?: ProgressCallback
): Promise<OCRResult> {
  const result = await extractTextFromImage(imageSource, { 
    language: 'fra', 
    onProgress 
  });
  
  if (result.confidence < 30 && !result.error) {
    const fallbackResult = await extractTextFromImage(imageSource, { 
      language: 'eng', 
      onProgress 
    });
    
    if (fallbackResult.confidence > result.confidence) {
      return { ...fallbackResult, language: 'eng+fra' };
    }
  }
  
  return result;
}

export async function terminateWorker(): Promise<void> {
  if (workerInstance) {
    await workerInstance.terminate();
    workerInstance = null;
    workerPromise = null;
  }
}

export function isWorkerReady(): boolean {
  return workerInstance !== null;
}

export async function preloadWorker(): Promise<void> {
  await getWorker();
}