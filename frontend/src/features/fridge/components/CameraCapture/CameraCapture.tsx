import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { Camera, ImagePlus, Pencil, Info } from "lucide-react";

import { Button } from "../../../../components/ui/Button";
import { useCamera } from "../../hooks/useCamera";

import scanDoodle from "../../../../assets/fridge/scan-doodle.jpg";

import "./CameraCapture.css";

interface CameraCaptureProps {
  onPhotoCaptured: (photo: File) => void;
  onManualEntry: () => void;
}

export function CameraCapture({
  onPhotoCaptured,
  onManualEntry,
}: CameraCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [captureError, setCaptureError] = useState("");
  const [isCapturing, setIsCapturing] = useState(false);

  const { videoRef, status, error, startCamera, stopCamera, capturePhoto } =
    useCamera();

  const handleCapture = async () => {
    setCaptureError("");
    setIsCapturing(true);

    try {
      const photo = await capturePhoto();

      stopCamera();
      onPhotoCaptured(photo);
    } catch (error) {
      setCaptureError(
        error instanceof Error ? error.message : "La capture a échoué.",
      );
    } finally {
      setIsCapturing(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setCaptureError("Veuillez sélectionner une image valide.");
      return;
    }

    setCaptureError("");

    stopCamera();
    onPhotoCaptured(file);
  };

  const handleCameraAction = () => {
    if (status === "active") {
      void handleCapture();
    } else {
      setCaptureError("");
      void startCamera();
    }
  };

  return (
    <div className="camera-capture">
      <div className="camera-capture__viewport">
        <div className="camera-capture__frame">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="camera-capture__video"
            hidden={status !== "active"}
          />

          {status !== "active" && (
            <div className="camera-capture__placeholder">
              <img
                src={scanDoodle}
                alt=""
                className="camera-capture__illustration"
              />

              <h2>Cadre tes ingrédients</h2>

              <p>
                {status === "requesting"
                  ? "Ouverture de la caméra..."
                  : "Dans ton frigo ou sur une table."}
              </p>

              <span>Bien éclairés, étiquettes visibles.</span>
            </div>
          )}
        </div>
      </div>

      {(error || captureError) && (
        <p className="camera-capture__error" role="alert">
          {captureError || error}
        </p>
      )}

      <div className="camera-capture__info">
        <Info size={18} aria-hidden="true" />

        <p>
          Tu pourras vérifier et corriger les ingrédients avant de continuer.
        </p>
      </div>

      <div className="camera-capture__actions">
        <Button
          fullWidth
          leftIcon={<Camera size={20} />}
          disabled={status === "requesting" || isCapturing}
          onClick={handleCameraAction}
        >
          {status === "error" ? "Réessayer" : "Prendre une photo"}
        </Button>

        <div className="camera-capture__secondary-actions">
          <Button
            variant="secondary"
            fullWidth
            leftIcon={<ImagePlus size={18} />}
            onClick={() => fileInputRef.current?.click()}
          >
            Galerie
          </Button>

          <Button
            variant="secondary"
            fullWidth
            leftIcon={<Pencil size={18} />}
            onClick={onManualEntry}
          >
            Saisir
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
