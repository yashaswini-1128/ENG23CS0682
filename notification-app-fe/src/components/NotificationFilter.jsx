import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { logger } from "../../../logging-middleware/logger.js";

const FILTERS = [
  { label: "All", value: null },
  { label: "Placement", value: "Placement" },
  { label: "Result", value: "Result" },
  { label: "Event", value: "Event" },
];

export function NotificationFilter({ value, onChange }) {
  const handleChange = (_, newValue) => {
    logger.info("NotificationFilter", "Filter changed", { newValue });
    onChange(newValue);
  };

  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={handleChange}
      size="small"
      sx={{ flexWrap: "wrap", gap: 0.5 }}
    >
      {FILTERS.map((f) => (
        <ToggleButton
          key={f.label}
          value={f.value}
          sx={{ textTransform: "none", px: 2 }}
        >
          {f.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}