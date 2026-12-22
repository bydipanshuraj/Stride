"use client";

import type { Issue } from "@/types/issue";
import { useEffect, useState, type CSSProperties } from "react";

export type AnimatedStatus = Issue["status"] | "CANCELLED";

const config = {
	BACKLOG: {
		color: "#82747e",
		progress: 100,
		label: "Backlog",
	},
	TO_DO: {
		color: "#9461dc",
		progress: 100,
		label: "To do",
	},
	IN_PROGRESS: {
		color: "#bd843e",
		progress: 50,
		label: "In progress",
	},
	REVIEW: {
		color: "#5276d9",
		progress: 80,
		label: "Review",
	},
	DONE: {
		color: "#35975d",
		progress: 100,
		label: "Done",
	},
	CANCELLED: { color: "#e5484d", progress: 100, label: "Cancelled" },
} satisfies Record<
	AnimatedStatus,
	{ color: string; progress: number; label: string }
>;

const particles = Array.from({ length: 9 }, (_, i) => {
	const angle = ((i * 40 - 90) * Math.PI) / 180;

	return {
		x: Math.cos(angle) * 19,
		y: Math.sin(angle) * 19,
		color: ["#9461dc", "#e5b64b", "#35975d", "#5276d9", "#e76b91"][i % 5],
	};
});

type AnimatedStatusIconProps = {
	status: AnimatedStatus;
	size?: number;
	className?: string;
	decorative?: boolean;
};

export function AnimatedStatusIcon({
	status,
	size = 20,
	className,
	decorative = false,
}: AnimatedStatusIconProps) {
	const { color, progress, label } = config[status];

	const [previousStatus, setPreviousStatus] = useState(status);
	const [burst, setBurst] = useState(false);

	if (previousStatus !== status) {
		setPreviousStatus(status);
		setBurst(status === "DONE");
	}

	useEffect(() => {
		if (!burst) return;
		const timer = window.setTimeout(() => {
			setBurst(false);
		}, 800);

		return () => window.clearTimeout(timer);
	}, [burst]);

	const sleepy = status === "BACKLOG";
	const happy = status === "DONE";

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={size}
			height={size}
			viewBox="0 0 24 24"
			className={className}
			role={decorative ? undefined : "img"}
			aria-label={decorative ? undefined : label}
			aria-hidden={decorative || undefined}
			style={{
				overflow: "visible",
				flexShrink: 0,
				color,
				transition: "color 350ms ease",
			}}
		>
			<style>{`
        .stride-status-ring {
          transition: stroke-dashoffset 550ms
            cubic-bezier(.2, .8, .2, 1);
        }

        .stride-status-fill,
        .stride-status-face {
          transition: opacity 220ms ease;
        }

        .stride-status-bounce {
          transform-origin: 12px 12px;
          animation: stride-status-bounce 500ms
            cubic-bezier(.2, .8, .2, 1);
        }

        .stride-status-particle {
          animation: stride-status-burst 750ms
            ease-out both;
        }

        @keyframes stride-status-bounce {
          0%, 100% {
            transform: scale(1);
          }
          35% {
            transform: scale(1.22);
          }
          65% {
            transform: scale(.94);
          }
        }

        @keyframes stride-status-burst {
          0% {
            transform: translate(0, 0) scale(.3);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          100% {
            transform:
              translate(var(--dx), var(--dy))
              scale(.65);
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .stride-status-ring,
          .stride-status-fill,
          .stride-status-face {
            transition: none;
          }

          .stride-status-bounce {
            animation: none;
          }

          .stride-status-particle {
            display: none;
          }
        }
      `}</style>

			<g className={burst ? "stride-status-bounce" : undefined}>
				{/* Solid background for completed status */}

				<circle
					cx="12"
					cy="12"
					r="10"
					fill="currentColor"
					opacity={happy ? 1 : 0}
					className="stride-status-fill"
				/>

				{/* Faded background ring */}

				<circle
					cx="12"
					cy="12"
					r="9.5"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					opacity=".25"
				/>

				{/* Animated progress ring */}

				<circle
					cx="12"
					cy="12"
					r="9.5"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					pathLength="100"
					strokeDasharray="100 100"
					strokeDashoffset={100 - progress}
					transform="rotate(-90 12 12)"
					className="stride-status-ring"
				/>

				{/* Normal smiling face */}

				<g
					fill="currentColor"
					className="stride-status-face"
					opacity={!sleepy && !happy ? 1 : 0}
				>
					<circle cx="8.5" cy="10" r="1.25" />
					<circle cx="15.5" cy="10" r="1.25" />

					<path
						d={
							status === "CANCELLED"
								? "M10 15 H14"
								: status === "REVIEW"
									? "M10 14.5 Q12 15.5 14 13.5"
									: "M10 14 Q12 16 14 14"
						}
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
					/>
				</g>

				{/* Sleepy backlog face */}

				<g
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					className="stride-status-face"
					opacity={sleepy ? 1 : 0}
				>
					<path
						d="
              M7 10 Q8.5 12 10 10
              M14 10 Q15.5 12 17 10
              M11 15 H13
            "
					/>
				</g>

				{/* Happy completed face */}

				<g
					fill="none"
					stroke="white"
					strokeWidth="1.5"
					strokeLinecap="round"
					className="stride-status-face"
					opacity={happy ? 1 : 0}
				>
					<path
						d="
              M7 10 Q8.5 7.5 10 10
              M14 10 Q15.5 7.5 17 10
              M9.5 14 Q12 17 14.5 14
            "
					/>
				</g>
			</g>

			{/* Completion celebration confetti */}

			{burst &&
				particles.map((particle, index) => (
					<g key={index} transform="translate(12 12)">
						<rect
							x="-1.2"
							y="-1.8"
							width="2.4"
							height="3.6"
							rx=".8"
							fill={particle.color}
							className="stride-status-particle"
							style={
								{
									"--dx": `${particle.x}px`,
									"--dy": `${particle.y}px`,
								} as CSSProperties
							}
						/>
					</g>
				))}
		</svg>
	);
}
