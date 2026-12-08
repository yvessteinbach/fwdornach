import { PageHeader } from "@/components/page-header";
import UebungCreator from "@/components/uebung/uebung-creator";

export default function UebungErstellenPage() {
  return (
    <div className="w-full max-w-5xl">
      <PageHeader
        title="Übung erstellen"
        description="Titel, Datum und Foto wählen und als Bild exportieren."
      />
      <UebungCreator />
    </div>
  );
}
