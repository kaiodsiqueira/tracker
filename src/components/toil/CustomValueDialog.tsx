import { formatForDisplay, useHotkey } from "@tanstack/react-hotkeys";
import { type Day, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import { Input } from "@/components/Common";
import { Shortcut } from "@/components/StaticComponents";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import type { SS } from "@/lib/types";
import { minutesToDuration, tw, whichSign } from "@/lib/utility";
export const MONTHLY_WORKING_DAYS = 24; // Dias trabalhados por mês
export const DAILY_WORKING_HOURS_IN_MINUTES = 520; // 8h 40m

const MULTIPLIERS = {
	none: {
		label: "Nenhum",
		multiple: 1,
	},
	normal: {
		label: "Normal",
		multiple: 1.5,
	},
	holiday: {
		label: "Feriado",
		multiple: 2,
	},
};

type MultiplierKey = keyof typeof MULTIPLIERS;

export default function CustomValueDialog({
	isOpen,
	setIsOpen,
	modalTitle,
	currentAmount,
	onSubmit,
}: {
	isOpen: boolean;
	setIsOpen: SS<boolean>;
	//
	currentAmount: number;
	modalTitle: string;
	//
	onSubmit: (customAmount: number, reason: string) => void;
}) {
	const [mode, setMode] = useState<"add" | "subtract">("add");
	const [multiplier, setMultiplier] = useState<MultiplierKey>("normal");
	// User inputs states
	const [hours, setHours] = useState("0");
	const [minutes, setMinutes] = useState("0");
	const [reason, setReason] = useState(suggestReasonMessage(mode));

	const calculateAmount = () => {
		const nHours = parseInt(hours, 10) || 0;
		const nMinutes = parseFloat(minutes) || 0;

		const absAmount = nHours * 60 + nMinutes;
		return (
			absAmount * (mode === "add" ? 1 : -1) * MULTIPLIERS[multiplier].multiple
		);
	};

	const submit = () => {
		const amount = calculateAmount();

		if (amount === 0) return;
		if (reason.trim().length === 0) return;

		// report back the user input infos
		onSubmit(amount, reason);

		// reset states
		setHours("0");
		setMinutes("0");

		setReason("");
		setIsOpen(false);
	};

	const quickSet = (rawMinutes: number) => {
		setMode(Math.sign(rawMinutes) === -1 ? "subtract" : "add");
		setHours(Math.floor(Math.abs(rawMinutes) / 60).toString());
		setMinutes((Math.abs(rawMinutes) % 60).toString());
	};

	useEffect(() => {
		// Automatically set multiplier to holiday if the reason contains the word "feriado"
		if (reason.toLowerCase().includes("feriado")) {
			setMultiplier("holiday");
		}
	}, [reason]);

	useHotkey("Enter", submit, { ignoreInputs: false, enabled: isOpen });

	return (
		<Dialog open={isOpen} onOpenChange={(o) => setIsOpen(o)}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{modalTitle}</DialogTitle>
					<DialogDescription>
						O valor atual é <b>{minutesToDuration(currentAmount) || "0h 0m"}</b>
					</DialogDescription>
				</DialogHeader>

				<div>
					<span className="text-xs font-semibold">
						Selecione o modo da operação:
					</span>

					<div className="mt-1 flex gap-1">
						<button
							tabIndex={-1}
							type="button"
							onClick={() => {
								setMode("subtract");
								setMultiplier("none");
								setReason(suggestReasonMessage("subtract"));
							}}
							className={tw(
								"bg-neutral-50 text-neutral-900 border border-neutral-200 w-full py-2 hover:cursor-pointer",
								mode === "subtract" && "font-bold bg-red-900 text-red-50",
							)}
						>
							Subtrair
						</button>

						<button
							tabIndex={-1}
							type="button"
							onClick={() => {
								setMode("add");
								if (multiplier === "none") setMultiplier("normal");
								setReason(suggestReasonMessage("add"));
							}}
							className={tw(
								"bg-neutral-50 text-neutral-900 border border-neutral-200 w-full py-2 hover:cursor-pointer",
								mode === "add" && "font-bold bg-emerald-900 text-emerald-50",
							)}
						>
							Adicionar
						</button>
					</div>
				</div>

				<div>
					<span className="text-xs font-semibold">
						Selecione o multiplicador:
					</span>

					<div className="mt-1 flex gap-1">
						{Object.entries(MULTIPLIERS).map(([k, v]) => (
							<button
								tabIndex={-1}
								key={k}
								type="button"
								onClick={() => setMultiplier(k as MultiplierKey)}
								className={tw(
									"bg-neutral-50 text-neutral-900 border border-neutral-200 w-full py-2 hover:cursor-pointer",
									multiplier === k &&
										"font-bold bg-neutral-900 text-neutral-50",
								)}
							>
								{v.label} ({v.multiple}x)
							</button>
						))}
					</div>
				</div>

				<div className="flex gap-2">
					<Input
						type="number"
						title="Horas"
						value={hours}
						className="text-4xl font-bold py-4"
						onChange={(e) => setHours(e.target.value)}
					/>
					<Input
						type="number"
						title="Minutos"
						value={minutes}
						className="text-4xl font-bold py-4"
						onChange={(e) => setMinutes(e.target.value)}
					/>
				</div>

				{/* DIV WITH COMMON PRESETS FOR MINUTES ADJUSTMENT */}
				<div className="grid grid-cols-5 gap-1">
					<MinutePresetButton
						name="Subtrair Diária"
						value={-DAILY_WORKING_HOURS_IN_MINUTES}
						onClick={(value) => {
							quickSet(value);
							setMultiplier("none");
							setReason("");
						}}
					/>
					<MinutePresetButton
						name="Subtrair Meia Diária"
						value={-DAILY_WORKING_HOURS_IN_MINUTES / 2}
						onClick={(value) => {
							quickSet(value);
							setMultiplier("none");
							setReason("");
						}}
					/>

					<MinutePresetButton
						name="Zerar"
						value={-currentAmount}
						onClick={(value) => {
							quickSet(value);
							setMultiplier("none");
							// Only set reason as SOLD if we're going to subtract from the amount
							setReason(Math.sign(value) === -1 ? "VENDEU" : "");
						}}
					/>

					<MinutePresetButton
						name="Adicionar Meia Diária"
						value={DAILY_WORKING_HOURS_IN_MINUTES / 2}
						onClick={(value) => {
							quickSet(value);
							if (multiplier === "none") setMultiplier("normal");
							setReason("");
						}}
					/>
					<MinutePresetButton
						name="Adicionar Diária"
						value={DAILY_WORKING_HOURS_IN_MINUTES}
						onClick={(value) => {
							quickSet(value);
							if (multiplier === "none") setMultiplier("normal");
							setReason("");
						}}
					/>
				</div>

				<Input
					title="Motivo da alteração"
					placeholder="ATRASO SÁB MANHÃ"
					type="text"
					value={reason}
					className="w-full"
					onChange={(e) => setReason(e.target.value)}
				/>

				<ResumeCustomOperation value={calculateAmount()} />

				<DialogFooter className="flex-row justify-center">
					<Button theme="success" onClick={submit} className="w-fit">
						<Shortcut>{formatForDisplay("Enter")}</Shortcut> Aplicar
					</Button>

					<Button
						theme="danger"
						onClick={() => setIsOpen(false)}
						className="w-fit"
					>
						<Shortcut>{formatForDisplay("Escape")}</Shortcut> Cancelar
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function MinutePresetButton(props: {
	name: string;
	value: number;
	onClick: (v: number) => void;
}) {
	const sign = whichSign(props.value);

	return (
		<button
			tabIndex={-1}
			type="button"
			onClick={() => props.onClick(props.value)}
			className={tw(
				"flex flex-col hover:cursor-pointer rounded p-2",
				[
					"bg-red-50 text-red-800",
					"bg-gray-50 text-gray-800",
					"bg-green-50 text-green-800",
				][sign],
			)}
		>
			<span className="text-[8px]">{props.name}</span>
			<p className="mt-auto font-bold">{props.value}</p>
		</button>
	);
}

function ResumeCustomOperation({ value }: { value: number }) {
	const sign = Math.sign(value);
	if (sign === 0) return <span className="text-xs">Nenhuma alteração</span>;

	const abs = Math.abs(value);

	return (
		<span className="text-xs">
			Será {sign === -1 ? "subtraído " : "adicionado "}
			<b>{minutesToDuration(abs)}</b> (<b>{value}m</b>)
		</span>
	);
}

function suggestReasonMessage(
	mode: "add" | "subtract",
	now: Date = new Date(),
) {
	// now.setHours(8);
	const keyword = mode === "add" ? "HX" : "ATRASO";

	let shift = now.getHours() < 12 ? "MANHÃ" : "TARDE";
	let targetDayIndex = now.getDay() as Day;

	if (mode === "add") {
		if (now.getHours() < 12) {
			// Se for de manha, a hora extra provavelmente é referente ao dia anterior pela tarde.
			targetDayIndex = subDays(now, 1).getDay() as Day;
			shift = "TARDE";
		} else {
			// Se for de tarde, deve ser referente ao mesmo dia mas no turno anterior.
			shift = "MANHÃ";
		}
	}

	const dayOfTheWeek = ptBR.localize
		.day(targetDayIndex)
		.slice(0, 3)
		.toUpperCase();

	return `${keyword} ${dayOfTheWeek} ${shift}`;
}
