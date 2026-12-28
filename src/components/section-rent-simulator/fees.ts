export const DOWN_PAYMENT_PERCENT = 50;
export const FIXED_DOWN_PAYMENT = 0;

export const INSTALLMENTS_TABLE = [
	{ installments: 2, interestMultiplier: 1 },
	{ installments: 3, interestMultiplier: 1 },
	{ installments: 4, interestMultiplier: 1 },
	{ installments: 5, interestMultiplier: 1 },
	{ installments: 6, interestMultiplier: 1 },
	{ installments: 7, interestMultiplier: 1.3 },
	{ installments: 8, interestMultiplier: 1.3 },
	{ installments: 10, interestMultiplier: 1.3 },
	{ installments: 11, interestMultiplier: 1.5 },
	{ installments: 12, interestMultiplier: 1.5 },
];

export function calculate(restante: number, meses: number, multiplier: number) {
	// Juros baseado no valor restante e no multiplicador de juros
	const juros = restante * multiplier;
	// Valor da parcela arredondado para cima
	const parcela = roundCentsUp((restante + juros) / meses);

	return { parcela, juros };
}

function roundCentsUp(v: number) {
	return Math.ceil(v * 100) / 100;
}
