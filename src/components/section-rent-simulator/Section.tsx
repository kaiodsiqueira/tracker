import html2canvas from "html2canvas-pro";
import { Calculator, ImageDown, Info } from "lucide-react";
import { useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useDebounce, useValuesHistory } from "@/hooks";
import { MaskBRL, UnmaskBRL } from "@/lib/masks";
import { BRL, downloadCanvasAsPNG } from "@/lib/utility";
import Button from "../Button";
import { Input } from "../Common";
import { Title } from "../StaticComponents";

// Valores fixos para o cálculo de entrada e parcelas
const DOWN_PAYMENT_PERCENT = 50;
const FIXED_DOWN_PAYMENT = 150;

const INSTALLMENTS = [
	{ installments: 2, interestMultiplier: 1 },
	{ installments: 3, interestMultiplier: 1 },
	{ installments: 4, interestMultiplier: 1 },
	{ installments: 5, interestMultiplier: 1 },
	{ installments: 6, interestMultiplier: 1.2 },
	{ installments: 7, interestMultiplier: 1.2 },
	{ installments: 8, interestMultiplier: 1.2 },
	{ installments: 10, interestMultiplier: 1.2 },
];

export default function RentSection() {
	const boardRef = useRef<HTMLDivElement>(null);
	const [showDetails, setShowDetails] = useState(false);

	// Input states
	const [price, setPrice] = useState(MaskBRL(235000));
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

	const nRestante = nPreco - nEntradaEfetiva;

	// history section

	const [valuesHistory, setValuesHistory] = useValuesHistory(
		"history-rent-simulated-values",
	);

	const updateHistory = useDebounce((newPrice: string) => {
		// Preventing adding duplicated values in history
		if (valuesHistory.find((x) => x === newPrice)) return;

		setValuesHistory(
			// add new into beggining, limit to 5
			[newPrice, ...valuesHistory].slice(0, 5),
		);
	}, 5000);

	return (
		<section className="border bg-neutral-50 border-black/20 shadow-lg rounded">
			<header className="p-4 text-white flex justify-between gap-2 bg-slate-800">
				<div className="flex gap-2 items-center">
					<Calculator size={30} />
					<div>
						<Title>Simular Aluguéis de iPhones</Title>
						<p className="text-xs">
							Ferramenta rápida para orçamento dos aluguéis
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
				<div ref={boardRef} className="h-fit p-4 rounded border bg-neutral-100">
					<h1 className="mb-4 px-2 py-1 text-sm font-medium w-fit rounded-md bg-slate-800 text-neutral-100 flex items-center gap-1">
						<Info size={12} /> Simulação na modalidade de aluguel
					</h1>

					<div>
						Valor à vista: <b>{BRL(nPreco)}</b>
						<br />
						{showDetails ? (
							useCustomPaydown ? (
								<div>
									Entrada: Customizada (<b>{BRL(nEntradaCustomizada)}</b>) -
									Crédito de Troca (<b>{BRL(nCreditoDeTroca)}</b>) = Soma (
									<b>{BRL(nEntradaIlustrativa)}</b>)
								</div>
							) : (
								<div>
									Entrada: {DOWN_PAYMENT_PERCENT}% (
									<b>{BRL(nEntradaMinimaRelativa)}</b>) + Fixa (
									<b>{BRL(FIXED_DOWN_PAYMENT)}</b>) - Crédito de Troca (
									<b>{BRL(nCreditoDeTroca)}</b>) = Soma (
									<b>{BRL(nEntradaIlustrativa)}</b>)
								</div>
							)
						) : (
							<div>
								Entrada: <b>{BRL(nEntradaIlustrativa)}</b>
							</div>
						)}
					</div>

					<ul className="kerning-none bg-neutral-200 grid grid-cols-1 sm:grid-cols-2 justify-between gap-px mt-4">
						{INSTALLMENTS.map((options) => {
							const juros = nRestante * options.interestMultiplier;

							const restanteComJuros = nRestante + juros;
							const parcela = restanteComJuros / options.installments;

							const total = nEntradaEfetiva + restanteComJuros;

							return (
								<li
									key={options.installments}
									className="bg-neutral-100 px-4 py-2 flex flex-col"
								>
									<p>
										<b>
											<i>{options.installments}x</i>
										</b>{" "}
										de <b>{BRL(parcela)}</b>
									</p>

									{showDetails ? (
										<div>
											Entrada (<b>{BRL(nEntradaEfetiva)}</b>) + Restante (
											<b>{BRL(nRestante)}</b>) + Juros (<b>{BRL(juros)}</b>) =
											Total (<b>{BRL(total)}</b>)
										</div>
									) : (
										<div>{BRL(restanteComJuros)}</div>
									)}
								</li>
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
									downloadCanvasAsPNG(
										canvas,
										`Simulação Aluguel ${nPreco}.png`,
									);
								});
						}}
					>
						<ImageDown /> Salvar simulação .PNG
					</Button>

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
					<div className="flex flex-wrap gap-x-1 gap-y-2">
						{valuesHistory.map((value) => (
							<button
								key={value}
								type="button"
								onClick={() => setPrice(value)}
								className="cursor-pointer px-2 py-1 text-[10px] border border-slate-900 rounded-full text-slate-900 font-semibold"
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
