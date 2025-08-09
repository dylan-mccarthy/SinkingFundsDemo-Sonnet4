export type TransactionType = 'EXPENSE' | 'INCOME' | 'TRANSFER_OUT' | 'TRANSFER_IN' | 'ALLOCATION';
export type PeriodStatus = 'OPEN' | 'CLOSED';

export interface FundBalance {
	fundId: string;
	name: string;
	color?: string;
	icon?: string;
	balanceCents: number;
	targetCents?: number;
	minReserveCents?: number;
}

export interface PeriodSummary {
	year: number;
	month: number;
	status: PeriodStatus;
	totalBalanceCents: number;
	depositCents: number;
	expensesCents: number;
}

export interface TransactionWithFund {
	id: string;
	type: TransactionType;
	amountCents: number;
	date: Date;
	payee?: string;
	note?: string;
	tags: string[];
	fundId?: string;
	fundName?: string;
	transferGroupId?: string;
}

// Utility functions for working with cents
export const formatCurrency = (cents: number, currency = 'AUD'): string => {
	return new Intl.NumberFormat('en-AU', {
		style: 'currency',
		currency
	}).format(cents / 100);
};

export const parseCurrency = (value: string): number => {
	// Remove currency symbols and convert to cents
	const numericValue = parseFloat(value.replace(/[^\d.-]/g, ''));
	return Math.round(numericValue * 100);
};

export const centsToString = (cents: number): string => {
	return (cents / 100).toFixed(2);
};
