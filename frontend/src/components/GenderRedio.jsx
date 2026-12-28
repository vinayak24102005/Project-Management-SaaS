function GenderRadio({ label, name, value, onChange }) {
    return (
        <label className="block">
            <span className="text-sm font-medium">{label}</span>
            <div className="mt-1 flex gap-4">
                <label className="flex items-center gap-2">
                    <input
                        type="radio"
                        name={name}
                        value="male"
                        checked={value === "male"}
                        onChange={onChange}
                    />
                    Male
                </label>
                <label className="flex items-center gap-2">
                    <input
                        type="radio"
                        name={name}
                        value="female"
                        checked={value === "female"}
                        onChange={onChange}
                    />
                    Female
                </label>
                <label className="flex items-center gap-2">
                    <input
                        type="radio"
                        name={name}
                        value="other"
                        checked={value === "other"}
                        onChange={onChange}
                    />
                    Other
                </label>
            </div>
        </label>
    )
}
export default GenderRadio;