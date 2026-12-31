/**
 * Optional, privacy-first WebRTC selfie camera controller.
 * - Never activates without explicit user click.
 * - Never uploads or transmits the video feed.
 * - Stops every MediaStream track on close or when leaving the camera screen.
 * - Zero AR effects, zero face tracking, zero stickers.
 */
export class CameraController {
  constructor({ videoEl, canvasEl, onStatusChange, onPhotoChange }) {
    this.videoEl = videoEl;
    this.canvasEl = canvasEl;
    this.onStatusChange = onStatusChange || (() => {});
    this.onPhotoChange = onPhotoChange || (() => {});
    this.stream = null;
    this.facingMode = 'user';
    this.capturedDataUrl = null;
    this.isActive = false;
    this.canSwitchCamera = false;
  }

  async detectMultipleCameras() {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return false;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === 'videoinput');
      this.canSwitchCamera = videoInputs.length > 1;
      return this.canSwitchCamera;
    } catch {
      return false;
    }
  }

  async open(facingMode = this.facingMode) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.onStatusChange({
        state: 'unsupported',
        message: 'Your browser does not support camera access. You can still complete the full 12 Wishes ritual without a camera.',
      });
      return false;
    }

    // Stop any previous stream before opening a new one
    this.stopStreamOnly();
    this.facingMode = facingMode;
    this.onStatusChange({ state: 'requesting', message: 'Requesting camera permission…' });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });

      this.stream = stream;
      this.isActive = true;
      if (this.videoEl) {
        this.videoEl.srcObject = stream;
        await this.videoEl.play().catch(() => {});
      }

      await this.detectMultipleCameras();
      this.onStatusChange({
        state: 'active',
        facingMode: this.facingMode,
        canSwitch: this.canSwitchCamera,
        message: '',
      });
      return true;
    } catch (err) {
      this.isActive = false;
      const denied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';
      this.onStatusChange({
        state: denied ? 'denied' : 'error',
        message: denied
          ? 'Camera permission was declined. That is completely okay — your 12 Wishes ritual and Wish Card continue working normally without it.'
          : 'Unable to access your camera right now. Please check if another app is using it, or continue without the camera.',
      });
      return false;
    }
  }

  async switchCamera() {
    if (!this.isActive) return;
    const next = this.facingMode === 'user' ? 'environment' : 'user';
    await this.open(next);
  }

  capturePhoto() {
    if (!this.isActive || !this.videoEl || !this.canvasEl) return null;
    const vw = this.videoEl.videoWidth || 1280;
    const vh = this.videoEl.videoHeight || 960;

    this.canvasEl.width = vw;
    this.canvasEl.height = vh;
    const ctx = this.canvasEl.getContext('2d');
    if (!ctx) return null;

    ctx.save();
    // Mirror front camera capture so it feels natural like a selfie preview
    if (this.facingMode === 'user') {
      ctx.translate(vw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(this.videoEl, 0, 0, vw, vh);
    ctx.restore();

    const dataUrl = this.canvasEl.toDataURL('image/jpeg', 0.9);
    this.capturedDataUrl = dataUrl;
    this.onPhotoChange(dataUrl);
    this.onStatusChange({
      state: 'captured',
      facingMode: this.facingMode,
      canSwitch: this.canSwitchCamera,
      message: '',
    });
    return dataUrl;
  }

  retake() {
    this.capturedDataUrl = null;
    this.onPhotoChange(null);
    if (this.stream && this.isActive) {
      this.onStatusChange({
        state: 'active',
        facingMode: this.facingMode,
        canSwitch: this.canSwitchCamera,
        message: '',
      });
    } else {
      this.open(this.facingMode);
    }
  }

  stopStreamOnly() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore
        }
      });
      this.stream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
    }
    this.isActive = false;
  }

  close({ clearPhoto = false } = {}) {
    this.stopStreamOnly();
    if (clearPhoto) {
      this.capturedDataUrl = null;
      this.onPhotoChange(null);
    }
    this.onStatusChange({
      state: this.capturedDataUrl ? 'captured' : 'idle',
      facingMode: this.facingMode,
      canSwitch: this.canSwitchCamera,
      message: '',
    });
  }

  getCapturedPhoto() {
    return this.capturedDataUrl;
  }
}
