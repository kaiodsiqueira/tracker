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
	const [price, setPrice] = useState(MaskBRL(0));
	const [customDownpay, setCustomDownpay] = useState(MaskBRL(0));
	const [tradein, setTradein] = useState(MaskBRL(0));

	/* const [clientName, setClientName] = useState("");
	const [clientDocument, setClientDocument] = useState("");
	const [modelName, setModelName] = useState(""); */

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
				<div
					ref={boardRef}
					className="h-fit border-t-4 border-yellow-300 p-4 text-slate-100 bg-slate-900"
				>
					<div className="flex flex-wrap gap-4 items-center">
						<h1 className="px-2 py-1 text-sm font-medium w-fit rounded-md bg-slate-100 text-slate-900 flex items-center gap-1">
							<Info size={12} /> Simulação na modalidade de aluguel
						</h1>

						<div>
							Valor à vista: <b>{BRL(nPreco)}</b>
						</div>
					</div>

					<div className="flex flex-wrap gap-1 mt-4">
						{/* <div className="flex flex-col gap-1 p-4 leading-none w-full rounded bg-slate-800 text-xl">
              <h3 className="text-sm">Aparelho</h3>
              <p className="font-bold text-yellow-300">{modelName}</p>
            </div> */}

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
							<div className="flex flex-col gap-1 p-4 leading-none w-full rounded bg-slate-800 text-xl">
								<h3 className="text-sm">Caução (entrada)</h3>
								<p className="font-bold text-yellow-300">
									{BRL(nEntradaIlustrativa)}
								</p>
							</div>
						)}
					</div>

					<h3 className="text-sm mt-4">Opções de parcelamento &bull; Mensal</h3>
					<ul className="kerning-none grid grid-cols-1 sm:grid-cols-2 justify-between gap-1 mt-2">
						{INSTALLMENTS.map((options) => {
							const juros = nRestante * options.interestMultiplier;

							const restanteComJuros = nRestante + juros;
							const parcela = restanteComJuros / options.installments;

							const total = nEntradaEfetiva + restanteComJuros;

							return (
								<li
									key={options.installments}
									className="text-neutral-200 bg-slate-800 rounded px-4 py-2 flex text-xl flex-col"
								>
									<p className="flex gap-2 items-center">
										<b className="text-slate-50">
											<i>{options.installments}x</i>
										</b>
										<span className="text-xs text-slate-300">de</span>
										<b className="text-yellow-300">{BRL(parcela)}</b>
									</p>

									{
										showDetails && (
											<div>
												Entrada (<b>{BRL(nEntradaEfetiva)}</b>) + Restante (
												<b>{BRL(nRestante)}</b>) + Juros (<b>{BRL(juros)}</b>) =
												Total (<b>{BRL(total)}</b>)
											</div>
										) /* : (
										<div className="text-sm">{BRL(restanteComJuros)}</div>
									) */
									}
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

					{/* <Input
						className="w-auto"
						containerClassName="mt-4"
						title={`Modelo do aparelho (opcional)`}
						value={modelName}
						onChange={(e) => setModelName(e.target.value)}
					/>

					<Input
						className="w-auto"
						containerClassName="mt-4"
						title={`Nome do cliente (opcional)`}
						value={clientName}
						onChange={(e) => setClientName(e.target.value)}
					/>

					<Input
						className="w-auto"
						containerClassName="mt-4"
						title={`CPF do cliente (opcional)`}
						value={clientDocument}
						onChange={(e) => setClientDocument(e.target.value)}
					/> */}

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
