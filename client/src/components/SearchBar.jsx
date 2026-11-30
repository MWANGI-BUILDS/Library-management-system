import { useEffect, useState } from "react";

export default function SearchBar({ onSearch, value: controlledValue }) {
  const [value, setValue] = useState(controlledValue ?? "");

  useEffect(() => {
    if (controlledValue !== undefined) setValue(controlledValue);
  }, [controlledValue]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch(value);
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [value, onSearch]);

  return (
    <label className="search-bar">
      <span className="sr-only">Search by title or author</span>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search title or author..."
      />
    </label>
  );
}
