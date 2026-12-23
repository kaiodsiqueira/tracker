export default [
	{
		name: "Mastercard/Visa",
		fees: {
			debit: 0.0145,
			credit: [
				{ installments: 1, interest: 0.03264 },
				{ installments: 2, interest: 0.05553 },
				{ installments: 3, interest: 0.06429 },
				{ installments: 4, interest: 0.0732 },
				{ installments: 5, interest: 0.08202 },
				{ installments: 6, interest: 0.09111 },
				{ installments: 7, interest: 0.10011 },
				{ installments: 8, interest: 0.10915 },
				{ installments: 9, interest: 0.11833 },
				{ installments: 10, interest: 0.12753 },
				{ installments: 11, interest: 0.13676 },
				{ installments: 12, interest: 0.14601 },

				{ installments: 15, interest: 0.17842 },
				{ installments: 18, interest: 0.2073 },
			],
		},
	},
	{
		name: "Demais Bandeiras",
		fees: {
			debit: 0.0151,
			credit: [
				{ installments: 1, interest: 0.03627 },
				{ installments: 2, interest: 0.05463 },
				{ installments: 3, interest: 0.06203 },
				{ installments: 4, interest: 0.06941 },
				{ installments: 5, interest: 0.07689 },
				{ installments: 6, interest: 0.08449 },
				{ installments: 7, interest: 0.10035 },
				{ installments: 8, interest: 0.10804 },
				{ installments: 9, interest: 0.11583 },
				{ installments: 10, interest: 0.1236 },
				{ installments: 11, interest: 0.13148 },
				{ installments: 12, interest: 0.13935 },
				{ installments: 15, interest: 0.16306 },
				{ installments: 18, interest: 0.18722 },
			],
		},
	},
];
