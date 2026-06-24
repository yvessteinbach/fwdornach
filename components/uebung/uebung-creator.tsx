'use client';

import React, {
  ChangeEvent,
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
import { Textarea } from "@/components/ui/textarea";
export default function UebungCreator() {
  const router = useRouter();
  const canvasRef: RefObject<HTMLCanvasElement | null> =
    useRef<HTMLCanvasElement | null>(null);
  const [impressionenText, setImpressionenText] = useState("");
  const [datum, setDatum] = useState("");
  const [refreshCanvas, setRefreshCanvas] = useState(false);
  const [background, setSelectedBg] = useState<string | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(
    null
  );
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const logo = new Image();
    logo.src = "/Logo.png";
    logo.onload = () => setLogoImage(logo);

    let isCancelled = false;
    if (!background) {
      setBackgroundImage(null);
      return;
    }

    const bg = new Image();
    bg.src = background;
    bg.onload = () => {
      if (!isCancelled) {
        setBackgroundImage(bg);
      }
    };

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

  const handleBackgroundUpload = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onloadend = () => setSelectedBg(reader.result as string);
      reader.readAsDataURL(file);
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
      const imageAspectRatio = backgroundImage.width / backgroundImage.height;
      const canvasAspectRatio = canvas.width / canvas.height;
      let sourceX = 0;
      let sourceY = 0;
      let sourceWidth = backgroundImage.width;
      let sourceHeight = backgroundImage.height;
      const destX = 0;
      const destY = 0;
      const destWidth = canvas.width;
      const destHeight = canvas.height;

      if (imageAspectRatio > canvasAspectRatio) {
        sourceWidth = backgroundImage.height * canvasAspectRatio;
        sourceX = (backgroundImage.width - sourceWidth) / 2;
      } else {
        sourceHeight = backgroundImage.width / canvasAspectRatio;
        sourceY = (backgroundImage.height - sourceHeight) / 2;
      }

      ctx.drawImage(
        backgroundImage,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        destX,
        destY,
        destWidth,
        destHeight
      );
    }

    ctx.font = "72px StretchPro";
    ctx.fillStyle = "#FFF";
    ctx.fontKerning = "none";

    const lines = impressionenText.split("\n").slice(0, 3);
    const lineHeight = 70;
    let currentY = canvas.height - 70 - (lines.length - 1) * lineHeight;
    const impressionLines: string[] = [];

    for (const line of lines) {
      let currentX = 50;
      let drawnLine = "";

      for (const char of line) {
        const testWidth = ctx.measureText(drawnLine + char).width;
        if (testWidth > canvas.width - 100) break;

        ctx.fillText(char, currentX, currentY);
        currentX += ctx.measureText(char).width;
        drawnLine += char;
      }

      impressionLines.push(drawnLine);
      currentY += lineHeight;
    }

    ctx.fillStyle = "#FFF";
    ctx.font = "bold 26px sans-serif";
    const labelText = "IMPRESSIONEN";
    const labelWidth = ctx.measureText(labelText).width;
    const labelHeight = 18;
    const labelBgPadding = 24;
    const labelBgRadius = 16;
    const labelBgX = 74 - labelBgPadding;
    const labelBgY =
      canvas.height - 130 - impressionLines.length * 70 - labelBgPadding;
    const labelBgWidth = labelWidth + 2 * labelBgPadding + 60;
    const labelBgHeight = labelHeight + 2 * labelBgPadding;
    const labelTextX = labelBgX + labelBgPadding;
    const labelTextY = labelBgY + labelBgPadding + labelHeight;

    ctx.beginPath();
    ctx.roundRect(labelBgX, labelBgY, labelBgWidth, labelBgHeight, labelBgRadius);
    ctx.fill();

    ctx.fillStyle = "#202020";
    ctx.fillText(labelText, labelTextX, labelTextY);

    const chevronY = labelTextY - 1;
    const chevronStartX = labelBgX + labelBgWidth - 70;

    ctx.font = "40px sans-serif";
    ctx.globalAlpha = 1;
    ctx.fillText("\u203a", chevronStartX, chevronY);
    ctx.globalAlpha = 0.7;
    ctx.fillText("\u203a", chevronStartX + 20, chevronY);
    ctx.globalAlpha = 0.3;
    ctx.fillText("\u203a", chevronStartX + 40, chevronY);
    ctx.globalAlpha = 1;

    const formattedDate = getFormattedDate(datum);
    ctx.fillStyle = "#FFF";
    ctx.font = "bold 26px sans-serif";
    const dateWidth = ctx.measureText(formattedDate).width;
    const dateHeight = 26;
    const dateBgPadding = 16;
    const dateBgRadius = 16;
    const dateBgX = canvas.width - dateWidth - 50 - dateBgPadding;
    const dateBgY = 70 - dateBgPadding;
    const dateBgWidth = dateWidth + 2 * dateBgPadding;
    const dateBgHeight = dateHeight + 2 * dateBgPadding;
    const dateTextX = dateBgX + dateBgWidth / 2 - dateWidth / 2;
    const dateTextY = dateBgY + dateBgHeight / 2 + dateHeight / 2 - 2;

    ctx.beginPath();
    ctx.roundRect(dateBgX, dateBgY, dateBgWidth, dateBgHeight, dateBgRadius);
    ctx.fill();

    ctx.fillStyle = "#202020";
    ctx.fillText(formattedDate, dateTextX, dateTextY);

    if (logoImage) {
      ctx.drawImage(logoImage, 50, 50, 160, 200);
    }
  }, [backgroundImage, datum, getFormattedDate, impressionenText, logoImage]);

  useEffect(() => {
    drawCanvas();
  }, [background, backgroundImage, datum, drawCanvas, impressionenText, logoImage, refreshCanvas]);

  const handleDownloadAndSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataURL = canvas.toDataURL("image/png");

    try {
      const response = await fetch("/api/uebungen", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          impressionenText,
          datum,
          imageUrl: dataURL,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save uebung");
      }

      console.log("Uebung data saved locally!");
    } catch (error) {
      console.error("Error saving uebung data locally:", error);
      return;
    }

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "uebung_impressionen.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    router.push("/dashboard/uebung");
  };

  return (
    <div className="relative h-fit flex flex-col max-w-2xl mx-8">
      <form className="flex flex-col gap-4">
        <div className="w-full flex flex-col gap-2">
          <Label>\u00dcbungstitel:</Label>
          <Textarea
            placeholder="\u00dcbungstitel eingeben"
            value={impressionenText}
            onChange={(event) => setImpressionenText(event.target.value)}
            rows={3}
          />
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
          <Label>Hintergrund hochladen:</Label>
          <Input
            className="py-2 px-3 border rounded text-lg font-sans"
            type="file"
            accept="image/*"
            onChange={handleBackgroundUpload}
          />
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
