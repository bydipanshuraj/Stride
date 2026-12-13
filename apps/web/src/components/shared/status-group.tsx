import { ReactNode } from "react";

type StatusGroupProps = {
	title: string;
	count: number;
	headerClassname?: string;
	children: ReactNode;
};




export function StatusGroup({
	title,
	count,
	headerClassname,
	children
}: StatusGroupProps) {
	return (
		<section>
			<h2>
				{title}
				
			</h2>
		</section>
	)
}
