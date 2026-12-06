export { twMerge as tw } from "tailwind-merge";
export type { VariantProps as vp } from "tailwind-variants";
export { tv as variants } from "tailwind-variants";

import {
	formatDistanceToNow,
	formatDuration,
	intervalToDuration,
} from "date-fns";

import { ptBR } from "date-fns/locale";

// Returns 0 if n is negative, 1 if n is 0 or 2 if n is positive
export function whichSign(n: number): number {
	return n < 0 ? 0 : n === 0 ? 1 : 2;
}

export function StrSign(value: number): "-" | "" | "+" {
	return value < 0 ? "-" : value === 0 ? "" : "+";
}

export function MathSign(value: number): number {
	return value < 0 ? -1 : value === 0 ? 1 : 1;
}

export function getPersistentStorage(name: string) {
	try {
		const stringyfiedData = localStorage.getItem(name);
		if (!stringyfiedData) return null;
		return JSON.parse(stringyfiedData);
	} catch (_) {
		return null;
	}
}

export function setPersistentStorage(name: string, data: any) {
	try {
		const stringyfiedData = JSON.stringify(data);
		localStorage.setItem(name, stringyfiedData);
		return true;
	} catch (_) {
		return null;
	}
}

export function getRelativeTime(pastDate: Date): string {
	return formatDistanceToNow(pastDate, { locale: ptBR, addSuffix: true });
}

export function minutesToDuration(minutes: number) {
	const duration = intervalToDuration({
		start: 0,
		end: minutes * 60 * 1000,
	});

	return formatDuration(duration, { locale: ptBR });
}

export function abbreviateDurationString(dstr: string): string {
	return dstr
		.replace(/(\d+) anos?/, "$1a")
		.replace(/(\d+) meses?/, "$1M")
		.replace(/(\d+) dias?/, "$1d")
		.replace(/(\d+) horas?/, "$1h")
		.replace(/(\d+) minutos?/, "$1m")
		.replace(/(\d+) segundos?/, "$1s");
}

// Returns a string representation of the current date in the format "YYYY-MM-DD-HH-mm-ss"
export function getNowDateOrderedDashedString() {
	const now = new Date();

	return `${[
		now.getFullYear(),
		now.getMonth() + 1,
		now.getDate(),
		now.getHours(),
		now.getMinutes(),
		now.getSeconds(),
	]
		.map((n) => String(n).padStart(2, "0"))
		.join("-")}`;
}

export function BRL(value: number): string {
	return new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL",
	}).format(value);
}

export function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value));
}

export function displayPrettyDate() {
	const now = new Date();

	const formattedDate = now.toLocaleDateString("pt-BR", {
		day: "2-digit",
		month: "long",
		year: "numeric",
	});

	const formattedTime = now.toLocaleTimeString("pt-BR", {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	});

	return `${formattedDate} às ${formattedTime}`;
}

export function downloadCanvasAsPNG(
	canvas: HTMLCanvasElement,
	filename: string,
) {
	canvas.toBlob((blob) => {
		if (!blob) {
			console.error("Failed to convert canvas to blob.");
			return;
		}
		// 1. Create a temporary object URL from the blob
		const url = URL.createObjectURL(blob);

		// 2. Create a hidden anchor tag and set the filename
		const link = document.createElement("a");
		link.href = url;
		link.download = filename;

		// 3. Trigger the download and clean up
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
	}, "image/png");
}
