declare global {
	// eslint-disable-next-line @typescript-eslint/no-namespace -- Passport augments the global Express.User interface.
	namespace Express {
		interface User {
			id: string;
			name: string;
			email: string | null;
			imageUrl: string | null;
		}
	}
}

export {};
