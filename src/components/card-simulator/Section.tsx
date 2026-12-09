import { formatForDisplay, useHotkey } from "@tanstack/react-hotkeys";
import html2canvas from "html2canvas-pro";
import { CreditCard, ImageDown, Info } from "lucide-react";
import { useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useDebounce, useValuesHistory } from "@/hooks";
import { MaskBRL, UnmaskBRL } from "@/lib/masks";
import type { LiProps } from "@/lib/types";
import { BRL, downloadCanvasAsPNG } from "@/lib/utility";
import Button from "../Button";
import { Input } from "../Common";
import SimpleSelect from "../commons/SimpleSelect";
import { Shortcut, Title } from "../StaticComponents";
import gateways from "./fees";

export default function CardSimulatorSection() {
	const containerRef = useRef<HTMLDivElement>(null);
	const priceInputRef = useRef<HTMLInputElement>(null);
	const boardRef = useRef<HTMLDivElement>(null);

	const [showDetails, setShowDetails] = useState(false);
	const [gateway, setGateway] = useState("Mastercard/Visa");

	const [price, setPrice] = useState(MaskBRL(100000));
	const nPreco = UnmaskBRL(price);

	useHotkey("Mod+S", () => {
		setPrice(MaskBRL(0));

		containerRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "center",
		});

		setTimeout(() => {
			priceInputRef.current?.focus();
		}, 300);
	});

	const [valuesHistory, setValuesHistory] = useValuesHistory(
		"history-card-simulated-values",
	);

	const updateHistory = useDebounce((newPrice: string) => {
		// Preventing adding duplicated values in history
		if (valuesHistory.find((x) => x === newPrice)) return;

		setValuesHistory(
			// add new into beggining, limit to 5
			[newPrice, ...valuesHistory].slice(0, 5),
		);
	}, 5000);

	const selectedGateway = gateways.find((x) => x.name === gateway);
	if (!selectedGateway) return "Gateway not found";

	const nJurosNoDebito = nPreco * selectedGateway.fees.debit;
	const nTotalNoDebito = nPreco + nJurosNoDebito;

	return (
		<section
			ref={containerRef}
			className="border bg-neutral-50 border-black/20 shadow-lg rounded"
		>
			<header className="p-4 text-white flex justify-between gap-2 bg-emerald-900">
				<div className="flex gap-2 items-center">
					<CreditCard size={30} />
					<div>
						<Title>Simular Juros no Cartão</Title>
						<p className="text-xs">
							Ferramenta rápida para simular valores no cartão de crédito ou
							débito.
						</p>
					</div>
				</div>

				<button
					type="button"
					onClick={() => setShowDetails(!showDetails)}
					title="Mostrar mais detalhes sobre o cálculo dos valores"
					className="bg-emerald-800 select-none text-sm rounded px-3 flex gap-2 items-center"
				>
					<Checkbox checked={showDetails} />
					<span>Detalhes</span>
				</button>
			</header>

			<div className="mt-2 p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
				{/* SIMULATION SECTION DIV */}
				<div
					ref={boardRef}
					className="h-fit col-span-2 p-4 rounded border bg-neutral-100"
				>
					<div className="flex flex-wrap gap-4 items-center">
						<h1 className="px-2 py-1 text-sm font-medium w-fit rounded-md bg-emerald-900 text-neutral-100 flex items-center gap-1">
							<Info size={12} /> Simulação no cartão
						</h1>

						<div>
							Valor à vista: <b>{BRL(nPreco)}</b>
						</div>
					</div>

					<ul className="kerning-none bg-neutral-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-px mt-4">
						<PriceTile>
							<b>Débito</b>

							{showDetails ? (
								<div>
									Valor (<b>{BRL(nPreco)}</b>) + Juros (
									<b>{BRL(nJurosNoDebito)}</b>) = Total (
									<b>{BRL(nTotalNoDebito)}</b>)
								</div>
							) : (
								<div>{BRL(nTotalNoDebito)}</div>
							)}
						</PriceTile>

						{selectedGateway.fees.credit.map((options) => {
							const juros = nPreco * options.interest;
							const total = nPreco + juros;

							const parcelas = total / options.installments;

							return (
								<PriceTile key={options.installments}>
									<p>
										<i>
											<b>{options.installments}x</b>
										</i>{" "}
										de <b>{BRL(parcelas)}</b>
									</p>

									{showDetails ? (
										<div>
											Valor (<b>{BRL(nPreco)}</b>) + Juros (<b>{BRL(juros)}</b>)
											= Total (<b>{BRL(total)}</b>)
										</div>
									) : (
										<div>{BRL(total)}</div>
									)}
								</PriceTile>
							);
						})}
					</ul>
				</div>

				{/* INPUTS SECTION DIV */}
				<div className="p-4 flex flex-col gap-2">
					<div>
						<h1 className="text-2xl font-bold leading-tight">Parâmetros</h1>
						<p className="text-sm">
							Ajuste os valores de acordo com a sua venda.
						</p>
					</div>

					<Button
						onClick={() => {
							boardRef.current &&
								html2canvas(boardRef.current, { scale: 2 }).then((canvas) => {
									downloadCanvasAsPNG(canvas, `Simulação Cartão ${nPreco}.png`);
								});
						}}
					>
						<ImageDown /> Salvar simulação .PNG
					</Button>

					<Input
						ref={priceInputRef}
						containerClassName="mt-2"
						className="w-auto"
						title="Valor (em R$)"
						value={price}
						onChange={(e) => {
							const masked = MaskBRL(e.target.value);
							// kind of treating the str
							updateHistory(masked);
							setPrice(masked);
						}}
					/>
					<div className="flex flex-wrap gap-x-1 gap-y-2">
						{valuesHistory.map((value) => (
							<button
								key={value}
								type="button"
								onClick={() => setPrice(value)}
								className="cursor-pointer px-2 py-1 text-[10px] border border-emerald-900 rounded-full text-emerald-900 font-semibold"
							>
								{value}
							</button>
						))}
					</div>

					<div className="flex flex-col">
						<span className="font-medium text-xs">Bandeira</span>

						<SimpleSelect
							value={gateway}
							setValue={setGateway}
							defaultValue="Mastercard/Visa"
							items={gateways.map((g) => g.name)}
						/>
					</div>

					<h1 className="mt-4 text-2xl font-bold">Sobre</h1>
					<p className="text-sm">
						Você pode apertar <Shortcut>{formatForDisplay("Mod+S")}</Shortcut>{" "}
						para vir rapidamente à esta seção de qualquer lugar da página.
					</p>
				</div>
			</div>
		</section>
	);
}

function PriceTile(props: LiProps) {
	return (
		<li className="bg-neutral-100 px-4 py-2 flex flex-col">{props.children}</li>
	);
}
