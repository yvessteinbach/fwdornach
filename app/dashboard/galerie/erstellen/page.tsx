import { GalleryCreator } from "@/components/galerie/gallery-creator";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";

export default async function GalerieErstellenPage() {
  await requireUser();

  return (
    <div className="w-full max-w-5xl">
      <PageHeader
        title="Galerie erstellen"
        description="Mehrere Fotos wählen, Logo platzieren und alle Bilder exportieren."
      />
      <GalleryCreator />
    </div>
  );
}
