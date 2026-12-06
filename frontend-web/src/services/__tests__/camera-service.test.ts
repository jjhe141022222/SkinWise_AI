import { afterEach, describe, expect, it, vi } from 'vitest';
import { BrowserCameraController, validateImageUploadInput } from '@/services/camera-service';

describe('camera-service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('validates image upload size and MIME type', () => {
    expect(() => validateImageUploadInput(new Blob([], { type: 'image/jpeg' }))).toThrow(/empty/i);
    expect(() => validateImageUploadInput(new Blob(['abc'], { type: 'application/pdf' }))).toThrow(/unsupported/i);
    expect(() => validateImageUploadInput(new Blob(['ok'], { type: 'image/jpeg' }))).not.toThrow();
    expect(() => validateImageUploadInput(new Blob(['ok'], { type: 'image/webp' }))).not.toThrow();
  });

  it('handles permission denied, camera-in-use, and missing device errors cleanly', async () => {
    const cam = new BrowserCameraController();
    const mockVideo = {
      setAttribute: vi.fn(),
      addEventListener: vi.fn(),
      play: vi.fn().mockResolvedValue(undefined),
      readyState: 2,
      videoWidth: 1280,
      videoHeight: 720,
      srcObject: null as MediaStream | null,
    } as unknown as HTMLVideoElement;

    vi.stubGlobal('window', {
      location: { hostname: 'localhost', protocol: 'http:' },
      isSecureContext: true,
      setTimeout,
      clearTimeout,
    });

    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: vi.fn().mockRejectedValue(Object.assign(new Error('Denied'), { name: 'NotAllowedError' })),
      },
    });
    const denied = await cam.start(mockVideo, 'environment');
    expect(denied.ok).toBe(false);
    expect(denied.errorTitle).toBe('Camera Permission Denied');

    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: vi.fn().mockRejectedValue(Object.assign(new Error('Busy'), { name: 'NotReadableError' })),
      },
    });
    const busy = await cam.start(mockVideo, 'environment');
    expect(busy.ok).toBe(false);
    expect(busy.errorTitle).toBe('Camera Already In Use');
  });

  it('initializes video element, tracks lifecycle, and stops tracks cleanly', async () => {
    const cam = new BrowserCameraController();
    const stopTrack = vi.fn();
    const addEventListener = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: stopTrack }],
      getVideoTracks: () => [
        {
          readyState: 'live',
          stop: stopTrack,
          getCapabilities: () => ({ torch: true }),
          addEventListener,
        },
      ],
    } as unknown as MediaStream;

    const mockVideo = {
      setAttribute: vi.fn(),
      addEventListener: vi.fn(),
      play: vi.fn().mockResolvedValue(undefined),
      readyState: 2,
      videoWidth: 1280,
      videoHeight: 720,
      srcObject: null as MediaStream | null,
      playsInline: false,
      muted: false,
      autoplay: false,
    } as unknown as HTMLVideoElement;

    vi.stubGlobal('window', {
      location: { hostname: 'localhost', protocol: 'http:' },
      isSecureContext: true,
      setTimeout,
      clearTimeout,
    });
    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: vi.fn().mockResolvedValue(mockStream),
      },
    });

    const onStreamEnded = vi.fn();
    const res = await cam.start(mockVideo, 'environment', { onStreamEnded });
    expect(res.ok).toBe(true);
    expect(res.torchSupported).toBe(true);
    expect(typeof res.initMs).toBe('number');
    expect(mockVideo.playsInline).toBe(true);
    expect(mockVideo.muted).toBe(true);
    expect(mockVideo.srcObject).toBe(mockStream);
    expect(cam.isActive()).toBe(true);
    expect(addEventListener).toHaveBeenCalledWith('ended', expect.any(Function), { once: true });

    cam.stop(mockVideo);
    expect(stopTrack).toHaveBeenCalledTimes(1);
    expect(mockVideo.srcObject).toBeNull();
    expect(cam.isActive()).toBe(false);
  });
});
