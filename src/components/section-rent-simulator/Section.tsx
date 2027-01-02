import html2canvas from "html2canvas-pro";
import { Banknote, CreditCard, ImageDown, Info } from "lucide-react";
import { useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useDebounce, useValuesHistory } from "@/hooks";
import { MaskBRL, UnmaskBRL } from "@/lib/masks";
import { BRL, downloadCanvasAsPNG } from "@/lib/utility";
import Button from "../Button";
import { Input } from "../Common";
import { Apple, Pix } from "../Icons";
import {
	calculate,
	DOWN_PAYMENT_PERCENT,
	FIXED_DOWN_PAYMENT,
	INSTALLMENTS_TABLE,
} from "./fees";

export default function RentSection() {
	const sectionRef = useRef<HTMLDivElement>(null);
	const boardRef = useRef<HTMLDivElement>(null);
	const [showDetails, setShowDetails] = useState(false);

	// Input states
	const [price, setPrice] = useState(MaskBRL(0));
	const [customDownpay, setCustomDownpay] = useState(MaskBRL(0));
	const [tradein, setTradein] = useState(MaskBRL(0));

	// Input values parsing
	const nPreco = UnmaskBRL(price);
	const nEntradaCustomizada = UnmaskBRL(customDownpay);
	const nCreditoDeTroca = UnmaskBRL(tradein);

	const nEntradaMinimaRelativa = nPreco * (DOWN_PAYMENT_PERCENT / 100);
	const nEntradaMinimaTotal = nEntradaMinimaRelativa + FIXED_DOWN_PAYMENT;

	const useCustomPaydown = nEntradaCustomizada !== 0;
	// A entrada que afetará o cálculo.
	const nEntradaEfetiva = useCustomPaydown
		? nEntradaCustomizada
		: nEntradaMinimaTotal;

	// A entrada final que vai ser mostrada no simulador.
	const nEntradaIlustrativa = nEntradaEfetiva - nCreditoDeTroca;

	// Using .max here to prevent negative values
	const nRestante = Math.max(nPreco - nEntradaEfetiva, 0);

	// history section

	const [valuesHistory, setValuesHistory] = useValuesHistory(
		"history-rent-simulated-values",
	);

	const updateHistory = useDebounce((newPrice: string) => {
		// Preventing adding duplicated values in history
		if (valuesHistory.find((x) => x === newPrice)) return;

		setValuesHistory(
			// add new into beggining, limit to 6
			[newPrice, ...valuesHistory].slice(0, 6),
		);
	}, 5000);

	return (
		<section
			ref={sectionRef}
			className="border bg-neutral-50 border-black/20 shadow-lg rounded"
		>
			<header className="p-4 text-white flex justify-between gap-2 bg-slate-800">
				<div className="flex gap-2 items-center">
					<Apple className="h-[25px]" />
					<div>
						<h1 className="text-xs font-medium">Simular Aluguéis de iPhones</h1>
						<p className="text-[8px]">
							Ferramenta rápida para orçamento dos aluguéis.
						</p>
					</div>
				</div>

				<button
					type="button"
					onClick={() => setShowDetails(!showDetails)}
					title="Mostrar como os cálculos estão sendo feitos."
					className="bg-slate-700 select-none text-sm rounded px-3 flex gap-2 items-center"
				>
					<Checkbox checked={showDetails} />
					<span>Detalhes</span>
				</button>
			</header>

			<div className="mt-2 p-4 grid grid-cols-1 md:grid-cols-2 gap-6">
				{/* SIMULATION SECTION DIV */}
				<div ref={boardRef} className="h-fit bg-slate-200 p-4">
					<div className="flex flex-wrap gap-4 items-center">
						<h1 className="px-2 py-1 text-sm font-medium w-full sm:w-fit rounded-md bg-slate-900 text-slate-100 flex justify-center items-center gap-1">
							<Info size={12} /> Simulação na modalidade de aluguel
						</h1>

						<div className="">
							Valor à vista: <b>{BRL(nPreco)}</b>
						</div>
					</div>

					<div className="flex flex-wrap gap-1 mt-4">
						{showDetails ? (
							useCustomPaydown ? (
								<div>
									Caução: Customizada (<b>{BRL(nEntradaCustomizada)}</b>) -
									Crédito de Troca (<b>{BRL(nCreditoDeTroca)}</b>) = Soma (
									<b>{BRL(nEntradaIlustrativa)}</b>)
								</div>
							) : (
								<div>
									Caução: {DOWN_PAYMENT_PERCENT}% (
									<b>{BRL(nEntradaMinimaRelativa)}</b>) + Fixa (
									<b>{BRL(FIXED_DOWN_PAYMENT)}</b>) - Crédito de Troca (
									<b>{BRL(nCreditoDeTroca)}</b>) = Soma (
									<b>{BRL(nEntradaIlustrativa)}</b>)
								</div>
							)
						) : (
							<div className="flex justify-between gap-1 p-4 leading-none w-full rounded bg-slate-50 text-[25px] sm:text-xl">
								<div className="flex flex-col gap-1">
									<h3 className="text-sm">Caução (entrada)</h3>
									<p className="font-bold text-slate-900">
										{BRL(nEntradaIlustrativa)}
									</p>
								</div>

								<div className="flex items-center gap-1">
									<Banknote className="h-8 text-slate-900" />
									<Pix className="h-5 text-slate-900" />
									<CreditCard className="h-8 text-slate-900" />
								</div>
							</div>
						)}
					</div>

					<h3 className="text-sm mt-4">Opções de parcelamento &bull; Mensal</h3>
					<ul className="kerning-none grid grid-cols-1 xl:grid-cols-2 justify-between gap-1 mt-2">
						{INSTALLMENTS_TABLE.map((options) => {
							const { parcela, juros } = calculate(
								nRestante,
								options.installments,
								options.interestMultiplier,
							);

							const total = nEntradaEfetiva + parcela * options.installments;

							return (
								<li
									key={options.installments}
									className="text-slate-900 bg-slate-50 rounded px-4 py-2 flex text-[25px] sm:text-xl flex-col"
								>
									<div className="flex justify-between">
										<p className="flex gap-2 items-center">
											<b className="">
												<i>{options.installments}x</i>
											</b>
											<span className="text-xs text-slate-400">de</span>
											<b className="text-slate-900">{BRL(parcela)}</b>
										</p>

										<div className="flex items-center gap-px">
											<Banknote className="h-[18px] text-slate-300" />
											<Pix className="h-[18px] text-slate-300" />
										</div>
									</div>

									{showDetails && (
										<div className="text-[10px] mt-2">
											Entrada (<b>{BRL(nEntradaEfetiva)}</b>) + Restante (
											<b>{BRL(nRestante)}</b>) + Juros (<b>{BRL(juros)}</b>) =
											Total (<b>{BRL(total)}</b>)
										</div>
									)}
								</li>
							);
						})}
					</ul>
				</div>

				{/* INPUTS SECTION DIV */}
				<div className="flex flex-col gap-2">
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
									downloadCanvasAsPNG(
										canvas,
										`Simulação Aluguel ${nPreco}.png`,
									);
								});
						}}
					>
						<ImageDown /> Salvar simulação .PNG
					</Button>

					<form
						onSubmit={(e) => {
							e.preventDefault();
							blurAndScrollTo(sectionRef.current);
						}}
					>
						<Input
							containerClassName="mt-2"
							className="w-auto"
							title="Valor do aparelho (à vista)"
							value={price}
							onChange={(e) => {
								const masked = MaskBRL(e.target.value);
								updateHistory(masked);
								// Reset custom downpay for safety.
								setCustomDownpay(MaskBRL(0));
								setPrice(masked);
							}}
						/>
					</form>

					<div className="grid grid-cols-3 gap-x-1 gap-y-2">
						{valuesHistory.map((value) => (
							<button
								key={value}
								type="button"
								onClick={() => {
									setPrice(value);
									blurAndScrollTo(sectionRef.current);
								}}
								className="cursor-pointer px-2 py-2 text-[12px] border border-slate-800 hover:bg-slate-100 active:bg-slate-200 rounded-full text-slate-800 font-semibold"
							>
								{value}
							</button>
						))}
					</div>

					<Input
						className="w-auto"
						containerClassName="mt-4"
						title={`Entrada customizada (em R$)`}
						value={customDownpay}
						onChange={(e) => setCustomDownpay(MaskBRL(e.target.value))}
					/>
					<p className="border-l-2 border-slate-400 bg-slate-100 py-1 pl-2 text-xs font-medium text-black/75">
						Usado quando o cliente quer dar uma entrada diferente da mínima
						exigida, que seria de {BRL(nEntradaMinimaTotal)}.
					</p>

					<Input
						className="w-auto"
						containerClassName="mt-4"
						title="Crédito de troca (em R$)"
						value={tradein}
						onChange={(e) => setTradein(MaskBRL(e.target.value))}
					/>
					<p className="border-l-2 border-slate-400 bg-slate-100 py-1 pl-2 text-xs font-medium text-black/75">
						Usado quando um aparelho está sendo entregue como parte da entrada,
						este valor será abatido da entrada e irá gerar um valor de torna se
						necessário.
					</p>

					<h1 className="mt-4 text-2xl font-bold">Sobre</h1>
					<p className="text-xs">
						¹ Pagamento quinzenal também disponível. ² A entrada também pode ser
						parcelada no cartão de crédito. ³ É permitido usar uma entrada
						customizada menor que a mínima exigida, mas verifique se pode ser
						aplicado a esta venda!
					</p>
				</div>
			</div>
		</section>
	);
}

interface Scrollable {
	scrollIntoView(arg?: boolean | ScrollIntoViewOptions | undefined): void;
}

export function blurAndScrollTo(scrollToElement?: Scrollable | null) {
	if (document.activeElement && document.activeElement.tagName === "INPUT") {
		(document.activeElement as HTMLInputElement).blur();
	}
	scrollToElement?.scrollIntoView({ behavior: "smooth", block: "start" });
}
