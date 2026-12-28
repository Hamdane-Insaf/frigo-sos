
import { useCallback, useEffect, useRef, useState } from "react";

type CameraStatus =
  | "idle"
  | "requesting"
  | "active"
  | "error";

function getCameraError(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
        return "L'accès à la caméra a été refusé.";

      case "NotFoundError":
        return "Aucune caméra n'a été détectée.";

      case "NotReadableError":
        return "La caméra est indisponible ou déjà utilisée.";
    }
  }

  return "Impossible d'accéder à la caméra.";
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestId = useRef(0);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  // Request access to the device camera.

  const startCamera = useCallback(async () => {
    if (streamRef.current) return;

    setError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      setError(
        "La caméra nécessite un navigateur compatible et une connexion sécurisée.",
      );
      return;
    }

    const currentRequest = ++requestId.current;

    setStatus("requesting");

    try {
      const mediaStream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

      if (currentRequest !== requestId.current) {
        mediaStream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = mediaStream;

      setStream(mediaStream);
      setStatus("active");
    } catch (cameraError) {
      if (currentRequest !== requestId.current) return;

      setError(getCameraError(cameraError));
      setStatus("error");
    }
  }, []);

  // Release camera resources without updating React state.

  const releaseCamera = useCallback(() => {
    requestId.current++;

    streamRef.current
      ?.getTracks()
      .forEach((track) => track.stop());

    streamRef.current = null;
  }, []);

  // Stop the camera and reset the interface.

  const stopCamera = useCallback(() => {
    releaseCamera();

    setStream(null);
    setStatus("idle");
    setError(null);
  }, [releaseCamera]);

  // Capture a frame as a JPEG file.

  const capturePhoto = useCallback(async (): Promise<File> => {
    const video = videoRef.current;

    if (!video || !video.videoWidth || video.readyState < 2) {
      throw new Error("La caméra n'est pas encore prête.");
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Impossible de capturer la photo.");
    }

    context.drawImage(video, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.85);
    });

    if (!blob) {
      throw new Error("Impossible de créer la photo.");
    }

    return new File(
      [blob],
      `fridge-${Date.now()}.jpg`,
      { type: "image/jpeg" },
    );
  }, []);

  // Attach the camera stream to the video element.

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    video.srcObject = stream;

    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  // Release camera resources when leaving the interface.

  useEffect(() => {
    return releaseCamera;
  }, [releaseCamera]);

  return {
    videoRef,
    status,
    error,
    startCamera,
    stopCamera,
    capturePhoto,
  };
}
