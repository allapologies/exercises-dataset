import "./Selector.css";

interface EquipmentSelectorProps {
  options: string[];
  selected: string[];
  onChange: (equipment: string[]) => void;
}

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function EquipmentSelector({ options, selected, onChange }: EquipmentSelectorProps) {
  function toggle(value: string) {
    if (selected.includes(value)) {
      onChange(selected.filter((e) => e !== value));
    } else {
      onChange([...selected, value]);
    }
  }

  return (
    <div className="selector">
      <span className="selector-label">Available Equipment</span>
      <div className="chip-group">
        {options.map((equipment) => (
          <button
            key={equipment}
            type="button"
            className={`chip ${selected.includes(equipment) ? "selected" : ""}`}
            onClick={() => toggle(equipment)}
          >
            {titleCase(equipment)}
          </button>
        ))}
      </div>
      <p className="field-hint">Leave empty to allow all equipment types.</p>
    </div>
  );
}
