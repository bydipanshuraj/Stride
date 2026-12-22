import {
	MdSignalCellularAlt,
	MdSignalCellularAlt1Bar,
	MdSignalCellularAlt2Bar,
} from "react-icons/md";
import { TbAlertSquare } from "react-icons/tb";

export const priorityConfig = {
	LOW: {
		label: "Low",
		Icon: MdSignalCellularAlt1Bar,
		buttonClassName: "bg-background text-muted-foreground hover:bg-card",
	},
	MEDIUM: {
		label: "Medium",
		Icon: MdSignalCellularAlt2Bar,
		buttonClassName: "bg-chart-4/8 text-chart-4 hover:bg-chart-4/15",
	},
	HIGH: {
		label: "High",
		Icon: MdSignalCellularAlt,
		buttonClassName: "bg-warning/8 text-warning hover:bg-warning/15",
	},
	URGENT: {
		label: "Urgent",
		Icon: TbAlertSquare,
		buttonClassName:
			"bg-destructive/8 text-destructive hover:bg-destructive/15",
	},
};
