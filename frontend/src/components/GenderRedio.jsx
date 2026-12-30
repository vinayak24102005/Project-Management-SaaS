function GenderRadio({ label, name, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      <div className="flex gap-2">
        {["male", "female", "other"].map((option) => (
          <label key={option}
            className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm capitalize has-checked:border-brand has-checked:bg-indigo-50">
            <input type="radio" name={name} value={option} required className="accent-brand"
              checked={value === option} onChange={onChange} />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default GenderRadio;
