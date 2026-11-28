import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { 
  extractTextFromImage, 
  extractTextFromImageWithFallback, 
  terminateWorker, 
  preloadWorker,
  isWorkerReady,
} from '../imageReader';

vi.mock('tesseract.js', () => ({
  createWorker: vi.fn().mockResolvedValue({
    loadLanguage: vi.fn().mockResolvedValue(undefined),
    initialize: vi.fn().mockResolvedValue(undefined),
    setParameters: vi.fn().mockResolvedValue(undefined),
    recognize: vi.fn().mockResolvedValue({
      data: { text: 'Texte extrait', confidence: 85 },
    }),
    terminate: vi.fn().mockResolvedValue(undefined),
    on: vi.fn(),
  }),
}));

describe('imageReader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(async () => {
    await terminateWorker();
  });

  it('should extract text from image', async () => {
    const mockImage = new Image();
    const result = await extractTextFromImage(mockImage);
    expect(result.text).toBe('Texte extrait');
    expect(result.confidence).toBe(85);
    expect(result.language).toBe('fra');
    expect(result.processingTimeMs).toBeGreaterThanOrEqual(0);
    expect(result.error).toBeUndefined();
  });

  it('should handle empty text result', async () => {
    const { createWorker } = await import('tesseract.js');
    const mockWorker = {
      loadLanguage: vi.fn().mockResolvedValue(undefined),
      initialize: vi.fn().mockResolvedValue(undefined),
      setParameters: vi.fn().mockResolvedValue(undefined),
      recognize: vi.fn().mockResolvedValue({ data: { text: '', confidence: 0 } }),
      terminate: vi.fn().mockResolvedValue(undefined),
      on: vi.fn(),
    };
    vi.mocked(createWorker).mockResolvedValueOnce(mockWorker as any);

    const mockImage = new Image();
    const result = await extractTextFromImage(mockImage);
    expect(result.text).toBe('');
    expect(result.confidence).toBe(0);
    expect(result.error).toContain('trop court');
  });

  it('should handle OCR errors', async () => {
    const { createWorker } = await import('tesseract.js');
    const mockWorker = {
      loadLanguage: vi.fn().mockResolvedValue(undefined),
      initialize: vi.fn().mockRejectedValue(new Error('Worker init failed')),
      setParameters: vi.fn().mockResolvedValue(undefined),
      recognize: vi.fn().mockResolvedValue({ data: { text: 'test', confidence: 80 } }),
      terminate: vi.fn().mockResolvedValue(undefined),
      on: vi.fn(),
    };
    vi.mocked(createWorker).mockResolvedValueOnce(mockWorker as any);

    const mockImage = new Image();
    const result = await extractTextFromImage(mockImage);
    expect(result.error).toContain('Échec de l\'extraction');
  });

  it('should try fallback language on low confidence', async () => {
    const { createWorker } = await import('tesseract.js');
    let callCount = 0;
    const mockWorker = {
      loadLanguage: vi.fn().mockResolvedValue(undefined),
      initialize: vi.fn().mockResolvedValue(undefined),
      setParameters: vi.fn().mockResolvedValue(undefined),
      recognize: vi.fn().mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          return Promise.resolve({ data: { text: 'Texte peu clair', confidence: 20 } });
        }
        return Promise.resolve({ data: { text: 'Texte clair en anglais', confidence: 90 } });
      }),
      terminate: vi.fn().mockResolvedValue(undefined),
      on: vi.fn(),
    };
    vi.mocked(createWorker).mockResolvedValue(mockWorker as any);

    const mockImage = new Image();
    const result = await extractTextFromImageWithFallback(mockImage);
    expect(result.confidence).toBe(90);
    expect(result.language).toBe('eng+fra');
  });

  it('should track worker readiness', async () => {
    expect(isWorkerReady()).toBe(false);
    await preloadWorker();
    expect(isWorkerReady()).toBe(true);
  });

  it('should terminate worker', async () => {
    await preloadWorker();
    expect(isWorkerReady()).toBe(true);
    await terminateWorker();
    expect(isWorkerReady()).toBe(false);
  });

  it('should report progress', async () => {
    const progressCallback = vi.fn();
    const { createWorker } = await import('tesseract.js');
    const mockWorker = {
      loadLanguage: vi.fn().mockResolvedValue(undefined),
      initialize: vi.fn().mockResolvedValue(undefined),
      setParameters: vi.fn().mockResolvedValue(undefined),
      recognize: vi.fn().mockResolvedValue({ data: { text: 'Test', confidence: 80 } }),
      terminate: vi.fn().mockResolvedValue(undefined),
      on: vi.fn((event, cb) => {
        if (event === 'progress') {
          cb({ status: 'recognizing', progress: 0.5 });
        }
      }),
    };
    vi.mocked(createWorker).mockResolvedValueOnce(mockWorker as any);

    const mockImage = new Image();
    await extractTextFromImage(mockImage, { onProgress: progressCallback });
    expect(progressCallback).toHaveBeenCalledWith({ status: 'recognizing', progress: 50 });
  });
});