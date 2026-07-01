import "./Selector.css";

interface BodyPartSelectorProps {
  options: string[];
  selected: string[];
  onChange: (bodyParts: string[]) => void;
}

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function BodyPartSelector({ options, selected, onChange }: BodyPartSelectorProps) {
  function toggle(value: string) {
    if (selected.includes(value)) {
      onChange(selected.filter((b) => b !== value));
    } else {
      onChange([...selected, value]);
    }
  }

  return (
    <div className="selector">
      <span className="selector-label">Emphasize (optional)</span>
      <div className="chip-group">
        {options.map((bodyPart) => (
          <button
            key={bodyPart}
            type="button"
            className={`chip ${selected.includes(bodyPart) ? "selected" : ""}`}
            onClick={() => toggle(bodyPart)}
          >
            {titleCase(bodyPart)}
          </button>
        ))}
      </div>
      <p className="field-hint">Chosen body parts get extra emphasis across the week.</p>
    </div>
  );
}
