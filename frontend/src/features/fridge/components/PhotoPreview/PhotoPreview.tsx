import { useEffect, useRef } from "react";

import { Camera, ScanLine } from "lucide-react";

import { Button } from "../../../../components/ui/Button";

import "./PhotoPreview.css";

interface PhotoPreviewProps {
  photo: File;
  onRetake: () => void;
  onManualEntry: () => void;
}

export function PhotoPreview({
  photo,
  onRetake,
  onManualEntry,
}: PhotoPreviewProps) {
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    const url = URL.createObjectURL(photo);

    if (image) {
      image.src = url;
    }

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [photo]);

  return (
    <section className="photo-preview">
      <h2>Ta photo</h2>

      <div className="photo-preview__media">
        <img ref={imageRef} alt="Photo des ingrédients sélectionnés" />
      </div>

      <p>Vérifie que les ingrédients sont suffisamment visibles.</p>

      <Button fullWidth leftIcon={<ScanLine size={20} />} disabled>
        Analyser la photo
      </Button>

      <p className="photo-preview__notice">
        Analyse automatique en attente de l'intégration IA.
      </p>

      <Button
        variant="secondary"
        fullWidth
        leftIcon={<Camera size={18} />}
        onClick={onRetake}
      >
        Choisir une autre photo
      </Button>

      <Button variant="secondary" fullWidth onClick={onManualEntry}>
        Saisir manuellement
      </Button>
    </section>
  );
}
