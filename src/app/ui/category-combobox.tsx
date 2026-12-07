"use client";

import { useEffect, useId, useState } from "react";

type CategoryComboboxProps = {
  name: string;
  id: string;
  value?: string | null;
  categories: string[];
  resetToken?: number;
};

export const CATEGORY_REQUIRED_MESSAGE = "Please select or add a category.";

export function CategoryCombobox({ name, id, value = "", categories, resetToken = 0 }: CategoryComboboxProps) {
  const [inputValue, setInputValue] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listId = useId();
  const normalizedValue = inputValue.trim().toLocaleLowerCase();
  const options = categories
    .filter((category) => category.toLocaleLowerCase().includes(normalizedValue))
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  const hasExactMatch = categories.some((category) => category.trim().toLocaleLowerCase() === normalizedValue);

  useEffect(() => {
    const resetTimer = window.setTimeout(() => {
      setInputValue(value ?? "");
      setOpen(false);
      setActiveIndex(-1);
    }, 0);
    return () => window.clearTimeout(resetTimer);
  }, [resetToken, value]);

  function selectCategory(category: string) {
    setInputValue(category);
    setOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && open && activeIndex >= 0 && options[activeIndex]) {
      event.preventDefault();
      selectCategory(options[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  return <div className="relative">
    <input
      className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 pr-10 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue"
      id={id}
      name={name}
      value={inputValue}
      maxLength={100}
      required
      aria-required="true"
      autoComplete="off"
      role="combobox"
      aria-autocomplete="list"
      aria-controls={listId}
      aria-expanded={open}
      onChange={(event) => {
        setInputValue(event.target.value);
        event.currentTarget.setCustomValidity(event.target.value.trim() ? "" : CATEGORY_REQUIRED_MESSAGE);
        setOpen(true);
        setActiveIndex(-1);
      }}
      onInvalid={(event) => {
        if (!event.currentTarget.value.trim()) event.currentTarget.setCustomValidity(CATEGORY_REQUIRED_MESSAGE);
      }}
      onFocus={() => setOpen(true)}
      onKeyDown={handleKeyDown}
    />
    <button type="button" aria-label="Show category options" aria-expanded={open} onClick={() => setOpen((current) => !current)} className="absolute right-1 top-2 grid size-9 place-items-center rounded-md text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-library-blue">
      <span aria-hidden="true">⌄</span>
    </button>
    {open ? <div id={listId} role="listbox" aria-label="Book categories" className="relative z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
      {options.map((category, index) => <button key={category} type="button" role="option" aria-selected={category.trim().toLocaleLowerCase() === normalizedValue} onMouseDown={(event) => event.preventDefault()} onClick={() => selectCategory(category)} className={`block min-h-10 w-full rounded-md px-3 py-2 text-left text-sm text-slate-800 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-library-blue ${activeIndex === index ? "bg-blue-50" : ""}`}>{category}</button>)}
      {!hasExactMatch ? <button type="button" role="option" aria-selected="false" aria-label={inputValue.trim() ? `Add new category ${inputValue.trim()}` : "Add new category"} onMouseDown={(event) => event.preventDefault()} onClick={() => { setInputValue(inputValue.trim()); setOpen(false); setActiveIndex(-1); }} className="mt-1 block min-h-10 w-full rounded-md border-t border-slate-100 px-3 py-2 text-left text-sm font-semibold text-library-blue hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-library-blue">+ Add new category{inputValue.trim() ? ` “${inputValue.trim()}”` : ""}</button> : null}
      {options.length === 0 && hasExactMatch === false && !inputValue.trim() ? <p className="px-3 py-2 text-xs text-slate-500">Type a category, then choose “Add new category”.</p> : null}
    </div> : null}
  </div>;
}
