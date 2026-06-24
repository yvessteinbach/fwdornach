'use client';

import React, {
  RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue as RadixSelectValue,
} from "@/components/ui/select";
const EINSATZARTEN = [
  "Gebäudebrand",
  "Fahrzeugbrand",
  "Wald- und Flurbrand",
  "Personenrettung",
  "Notfall- rettungsdienst",
  "Elementarereignis",
  "C-Ereignis",
  "BC-Ereignis",
  "A-Ereignis",
  "Ölspur",
  "Pioniereinsatz",
  "Technische Hilfeleistung",
  "Hilfeleistung Sanität",
  "Bienen/Wespen",
  "Brandmeldeanlage",
  "Falschalarm",
  "Diverse Einsätze",
  "Verkehrsregelung",
  "Saalwache",
] as const;

const EINSATZORTE = ["Dornach", "Hochwald", "Seewen", "Gempen"] as const;

const HINTERGRUENDE = [
  { label: "KOWA", value: "/kowa.png" },
  { label: "ADL", value: "/adl.png" },
  { label: "TLF", value: "/tlf.png" },
  { label: "RFZ", value: "/rfz.png" },
  { label: "VRF", value: "/vrf.png" },
  { label: "MTF", value: "/mtf.png" },
] as const;

const CustomSelectValue = React.forwardRef<
  React.ElementRef<typeof RadixSelectValue>,
  React.ComponentPropsWithoutRef<typeof RadixSelectValue>
>(({ children, ...props }, forwardedRef) => (
  <RadixSelectValue
    ref={forwardedRef}
    {...props}
    className="whitespace-normal overflow-wrap-break break-words"
    style={{ whiteSpace: "normal" }}
  >
    {children}
  </RadixSelectValue>
));
CustomSelectValue.displayName = "CustomSelectValue";

export default function EinsatzCreator() {
  const router = useRouter();
  const canvasRef: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);
  const [einsatznummer, setEinsatznummer] = useState("");
  const [einsatzart, setEinsatzart] = useState("");
  const [einsatzort, setEinsatzort] = useState("");
  const [datum, setDatum] = useState("");
  const [uhrzeit, setUhrzeit] = useState("");
  const [einsatztrupp, setEinsatztrupp] = useState("");
  const [refreshCanvas, setRefreshCanvas] = useState(false);
  const [background, setSelectedBg] = useState("/kowa.png");
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(
    null
  );
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
  const [einsatznummerBgImage, setEinsatznummerBgImage] =
    useState<HTMLImageElement | null>(null);

  const drawMultilineText = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      text: string,
      x: number,
      y: number,
      lineHeight: number
    ) => {
      text.split("\n").forEach((line, index) => {
        ctx.fillText(line, x, y + index * lineHeight);
      });
    },
    []
  );

  useEffect(() => {
    const logo = new Image();
    logo.src = "/Logo.png";
    logo.onload = () => setLogoImage(logo);
    logo.onerror = (event) => console.error("Error loading logo image:", event);

    const einsatznummerBg = new Image();
    einsatznummerBg.src = "/Einsatznummer_bg.png";
    einsatznummerBg.onload = () => setEinsatznummerBgImage(einsatznummerBg);
    einsatznummerBg.onerror = (event) =>
      console.error("Error loading einsatznummer background image:", event);

    let isCancelled = false;
    const bg = new Image();
    bg.src = background;
    bg.onload = () => {
      if (!isCancelled) {
        setBackgroundImage(bg);
      }
    };
    bg.onerror = (event) =>
      console.error("Error loading background image:", event);

    return () => {
      isCancelled = true;
    };
  }, [background]);

  const getFormattedDate = useCallback((rawDate: string): string => {
    if (!rawDate) return "";

    const [year, month, day] = rawDate.split("-").map(Number);
    if (!year || !month || !day) return "";

    const parsed = new Date(year, month - 1, day);
    if (Number.isNaN(parsed.getTime())) return "";

    return new Intl.DateTimeFormat("de-DE", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(parsed);
  }, []);

  const fillTextNoLigatures = useCallback(
    (ctx: CanvasRenderingContext2D, text: string, x: number, y: number) => {
      let currentX = x;
      for (const char of text) {
        ctx.fillText(char, currentX, y);
        currentX += ctx.measureText(char).width;
      }
    },
    []
  );

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#202020";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (backgroundImage) {
      ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
    }

    ctx.font = "150px StretchPro";
    ctx.fillStyle = "#FFF";
    drawMultilineText(ctx, "EIN- \nSATZ", 50, 160, 120);

    if (einsatznummerBgImage) {
      ctx.drawImage(einsatznummerBgImage, 850, 80, 180, 180);
    }

    ctx.font = "32px StretchPro";
    ctx.fillStyle = "#FFF";
    ctx.textAlign = "center";
    `Nr.\n${einsatznummer}`.split("\n").forEach((line, index) => {
      ctx.fillText(line, 940, 178 + index * 40);
    });
    ctx.textAlign = "left";

    ctx.font = "72px StretchPro";
    ctx.fillStyle = "#FFF";
    ctx.fontKerning = "none";

    const einsatzartMaxWidth = canvas.width - 100;
    const einsatzartWords = einsatzart.split(" ");
    const einsatzartLines: string[] = [];
    let einsatzartCurrentLine = "";
    const einsatzartLineHeight = 70;
    const einsatzartBottomY = 900;

    for (const word of einsatzartWords) {
      const testLine = einsatzartCurrentLine
        ? `${einsatzartCurrentLine} ${word}`
        : word;

      if (
        ctx.measureText(testLine).width > einsatzartMaxWidth &&
        einsatzartCurrentLine
      ) {
        einsatzartLines.push(einsatzartCurrentLine);
        einsatzartCurrentLine = word;
      } else {
        einsatzartCurrentLine = testLine;
      }
    }

    if (einsatzartCurrentLine) {
      einsatzartLines.push(einsatzartCurrentLine);
    }

    const einsatzartStartY =
      einsatzartBottomY - (einsatzartLines.length - 1) * einsatzartLineHeight;

    einsatzartLines.forEach((line, index) => {
      fillTextNoLigatures(
        ctx,
        line,
        50,
        einsatzartStartY + index * einsatzartLineHeight
      );
    });

    ctx.font = "bold 42px sans-serif";
    ctx.fillStyle = "#FFF";
    const formattedDate = getFormattedDate(datum);

    ctx.fillText(`\u{1F30D} ${einsatzort}`, 50, 980);
    ctx.fillText(`\u{1F4C5} ${formattedDate}`, 50, 1060);
    ctx.fillText(`\u{1F551} ${uhrzeit}`, 50, 1140);
    ctx.fillText(`\u{1F468}\u200D\u{1F692} ${einsatztrupp}`, 50, 1220);

    if (logoImage) {
      const logoWidth = 160;
      const logoHeight = 200;
      const x = canvas.width - logoWidth - 70;
      const y = canvas.height - logoHeight - 50;
      ctx.drawImage(logoImage, x, y, logoWidth, logoHeight);
    }
  }, [
    backgroundImage,
    datum,
    drawMultilineText,
    einsatzart,
    einsatznummer,
    einsatznummerBgImage,
    einsatzort,
    einsatztrupp,
    fillTextNoLigatures,
    getFormattedDate,
    logoImage,
    uhrzeit,
  ]);

  useEffect(() => {
    drawCanvas();
  }, [
    backgroundImage,
    datum,
    drawCanvas,
    einsatzart,
    einsatznummer,
    einsatznummerBgImage,
    einsatzort,
    einsatztrupp,
    logoImage,
    refreshCanvas,
    uhrzeit,
  ]);

  const handleDownloadAndSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataURL = canvas.toDataURL("image/png");

    try {
      const response = await fetch("/api/einsaetze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          einsatznummer,
          einsatzart,
          einsatzort,
          datum,
          uhrzeit,
          einsatztrupp,
          imageUrl: dataURL,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save einsatz");
      }

      console.log("Einsatz data saved locally!");
    } catch (error) {
      console.error("Error saving einsatz data locally:", error);
      return;
    }

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "einsatz_bericht.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    router.push("/dashboard/einsatz");
  };

  return (
    <div className="relative h-fit flex flex-col max-w-2xl mx-8">
      <form className="flex flex-col gap-4">
        <div className="w-full flex flex-col gap-2">
          <Label>Einsatznummer:</Label>
          <Input
            className="py-2 px-3 border rounded text-lg font-sans"
            type="text"
            placeholder="Einsatznummer"
            value={einsatznummer}
            onChange={(event) => setEinsatznummer(event.target.value)}
          />
        </div>

        <div className="w-full flex flex-col gap-2">
          <Label>Einsatzart:</Label>
          <Select value={einsatzart} onValueChange={setEinsatzart}>
            <SelectTrigger
              className="w-full py-2 px-3 border rounded text-lg font-sans flex-wrap"
              style={{ whiteSpace: "normal" }}
            >
              <CustomSelectValue placeholder="Einsatzart ausw\u00e4hlen" />
            </SelectTrigger>
            <SelectContent>
              {EINSATZARTEN.map((art) => (
                <SelectItem key={art} value={art}>
                  {art}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full flex flex-col gap-2">
          <Label>Einsatzort:</Label>
          <Select value={einsatzort} onValueChange={setEinsatzort}>
            <SelectTrigger className="w-full py-2 px-3 border rounded text-lg font-sans">
              <RadixSelectValue placeholder="Einsatzort ausw\u00e4hlen" />
            </SelectTrigger>
            <SelectContent>
              {EINSATZORTE.map((ort) => (
                <SelectItem key={ort} value={ort}>
                  {ort}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full flex flex-col gap-2">
          <Label>Datum:</Label>
          <Input
            className="py-2 px-3 border rounded text-lg font-sans"
            type="date"
            value={datum}
            onChange={(event) => setDatum(event.target.value)}
          />
        </div>

        <div className="w-full flex flex-col gap-2">
          <Label>Uhrzeit:</Label>
          <Input
            className="py-2 px-3 border rounded text-lg font-sans"
            type="time"
            value={uhrzeit}
            onChange={(event) => setUhrzeit(event.target.value)}
          />
        </div>

        <div className="w-full flex flex-col gap-2">
          <Label>Einsatztrupp:</Label>
          <Input
            className="py-2 px-3 border rounded text-lg font-sans"
            type="text"
            placeholder="Einsatztrupp"
            value={einsatztrupp}
            onChange={(event) => setEinsatztrupp(event.target.value)}
          />
        </div>

        <div className="w-full flex flex-col gap-2">
          <Label>Hintergrund ausw\u00e4hlen:</Label>
          <Select value={background} onValueChange={setSelectedBg}>
            <SelectTrigger className="w-full py-2 px-3 border rounded text-lg font-sans">
              <RadixSelectValue placeholder="Hintergrund ausw\u00e4hlen" />
            </SelectTrigger>
            <SelectContent>
              {HINTERGRUENDE.map((hintergrund) => (
                <SelectItem
                  key={hintergrund.value}
                  value={hintergrund.value}
                >
                  {hintergrund.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </form>

      <div className="w-full my-4">
        <canvas
          ref={canvasRef}
          width={1080}
          height={1280}
          className="border block w-full h-auto"
        />
      </div>

      <div className="w-full flex flex-col gap-4 my-4">
        <Button
          type="button"
          className="py-6"
          variant="secondary"
          onClick={() => setRefreshCanvas((prev) => !prev)}
        >
          Aktualisieren
        </Button>

        <Button type="button" className="py-6" onClick={handleDownloadAndSave}>
          Exportieren und Speichern
        </Button>
      </div>
    </div>
  );
}
