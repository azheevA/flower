'use client';

import Image from 'next/image';
import type { RefObject, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { money, type Product } from '@/entities/bouquet';

type CatalogSearchPanelProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  searchTerm: string;
  suggestions: Product[];
  activeSuggestion: number;
  resultCount: number;
  onSearchTermChange: (value: string) => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  onActiveSuggestionChange: (index: number) => void;
  onSelectSuggestion: (product: Product) => void;
  onClose: () => void;
  onShowAll: () => void;
};

function SearchIcon({ size = 19 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="transition-transform duration-200 group-hover:translate-x-1"
    >
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  );
}

export default function CatalogSearchPanel({
  inputRef,
  searchTerm,
  suggestions,
  activeSuggestion,
  resultCount,
  onSearchTermChange,
  onKeyDown,
  onActiveSuggestionChange,
  onSelectSuggestion,
  onClose,
  onShowAll,
}: CatalogSearchPanelProps) {
  const hasQuery = Boolean(searchTerm.trim());

  return (
    <div className="absolute inset-x-0 top-full z-[3] max-h-[min(74dvh,680px)] overflow-y-auto border-y border-[rgba(54,45,37,0.08)] bg-[rgba(248,246,241,0.985)] px-[4.2vw] py-[22px] shadow-[0_22px_48px_rgba(39,31,25,0.13)] [scrollbar-color:#c9b9aa_transparent] [scrollbar-width:thin] animate-[panel-drop_.25s_ease_both] motion-reduce:animate-none max-[760px]:max-h-[min(76dvh,620px)] max-[760px]:px-[17px] max-[760px]:py-[13px]">
      <div className="mx-auto w-full max-w-[1320px]">
        <div className="flex min-h-[54px] items-center gap-[15px] border-b border-[rgba(54,45,37,0.17)] px-3 pb-[13px] text-rose-deep max-[760px]:min-h-[45px] max-[760px]:gap-[9px] max-[760px]:px-[3px]">
          <SearchIcon />
          <input
            ref={inputRef}
            autoFocus
            value={searchTerm}
            onChange={(event) => onSearchTermChange(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Найти букет или цветы..."
            aria-label="Поиск по каталогу"
            role="combobox"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-controls="search-suggestions"
            aria-expanded
            aria-activedescendant={
              activeSuggestion >= 0
                ? `search-option-${suggestions[activeSuggestion]?.id}`
                : undefined
            }
            className="min-w-0 flex-1 border-0 bg-transparent py-[9px] font-display text-[clamp(21px,2vw,28px)] tracking-[-0.035em] text-ink outline-none placeholder:text-[#a99d91] max-[760px]:text-[19px]"
          />
          <button
            type="button"
            aria-label="Закрыть поиск"
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-full text-[#756960] transition-colors duration-200 hover:bg-[#eee7df] hover:text-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-deep"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mt-[19px] flex items-end justify-between gap-[18px] max-[760px]:mt-[15px]">
          <div className="flex flex-col gap-[5px]">
            <span className="text-[7px] font-bold tracking-[0.2em] text-[#a08c7e]">
              {hasQuery ? 'ПОИСК ПО КОЛЛЕКЦИИ' : 'ВЫБОР ФЛОРИСТА'}
            </span>
            <strong className="font-display text-[25px] leading-[1.1] font-normal tracking-[-0.035em] text-ink max-[760px]:text-[22px]">
              {hasQuery ? 'Подходящие букеты' : 'Популярное сейчас'}
            </strong>
          </div>
          <span className="pb-[3px] text-right text-[8px] tracking-[0.08em] text-[#9b8d80] max-[760px]:text-[7px]">
            {hasQuery ? `${resultCount} в каталоге` : 'любимые композиции'}
          </span>
        </div>

        <div
          className="mt-[13px] border-0 p-0 max-[760px]:mt-[10px]"
          id="search-suggestions"
          role="listbox"
          aria-label="Подсказки поиска"
        >
          <div className="grid grid-cols-1 gap-[9px] min-[761px]:grid-cols-2 min-[1051px]:grid-cols-3 max-[760px]:gap-[6px]">
            {suggestions.map((product, index) => (
              <button
                key={product.id}
                id={`search-option-${product.id}`}
                type="button"
                role="option"
                aria-selected={activeSuggestion === index}
                onMouseEnter={() => onActiveSuggestionChange(index)}
                onClick={() => onSelectSuggestion(product)}
                className={`grid min-h-[88px] w-full min-w-0 grid-cols-[56px_minmax(0,1fr)_auto_15px] items-center gap-3 border border-[rgba(54,45,37,0.09)] bg-[rgba(255,253,249,0.58)] px-[11px] py-[9px] text-left text-ink transition-[border-color,background,transform] duration-200 hover:-translate-y-px hover:border-[rgba(152,103,93,0.34)] hover:bg-[#fffdf9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-deep max-[760px]:min-h-[72px] max-[760px]:grid-cols-[45px_minmax(0,1fr)_auto_13px] max-[760px]:gap-[10px] max-[760px]:px-2 max-[760px]:py-[6px] ${activeSuggestion === index ? 'border-[rgba(152,103,93,0.34)] bg-[#fffdf9]' : ''}`}
              >
                <Image
                  src={product.image}
                  alt=""
                  width={56}
                  height={68}
                  sizes="56px"
                  className="h-[68px] w-14 bg-paper-deep object-cover max-[760px]:h-[58px] max-[760px]:w-[45px]"
                />
                <span className="flex min-w-0 flex-col items-start gap-1 max-[760px]:gap-[3px]">
                  <small className="text-[6px] font-bold tracking-[0.13em] text-[#a18b7b] uppercase">
                    {product.category}
                  </small>
                  <strong className="max-w-full truncate font-display text-[19px] leading-none font-normal tracking-[-0.025em] text-ink max-[760px]:text-[17px]">
                    {product.name}
                  </strong>
                  <span className="max-w-full truncate text-[8px] text-[#8e8178] max-[760px]:text-[7px]">
                    {product.note}
                  </span>
                </span>
                <b className="whitespace-nowrap text-[9px] font-semibold text-[#5f554c] max-[760px]:text-[8px]">
                  {money(product.price)}
                </b>
                <span className="text-sm text-rose-deep" aria-hidden="true">
                  ↗
                </span>
              </button>
            ))}
          </div>
          {!suggestions.length && (
            <p className="m-0 px-0.5 pt-[18px] pb-[10px] font-display text-base text-[#86796f] italic leading-relaxed">
              Не нашли такой букет. Попробуйте «пионы», «розы» или «тюльпаны».
            </p>
          )}
        </div>

        {hasQuery && resultCount > 0 ? (
          <button
            type="button"
            onClick={onShowAll}
            className="group mt-[15px] flex min-h-[42px] w-full items-center justify-center gap-[10px] border border-[rgba(76,89,71,0.24)] bg-[rgba(233,237,229,0.48)] px-3 py-[9px] text-[8px] font-bold tracking-[0.12em] text-sage-deep uppercase transition-colors duration-200 hover:border-sage-deep hover:bg-sage-deep hover:text-[#fffaf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep max-[760px]:mt-[10px] max-[760px]:min-h-10 max-[760px]:text-[7px]"
          >
            Показать все результаты
            <span className="grid size-[21px] min-w-[21px] place-items-center rounded-full bg-[rgba(76,89,71,0.1)] text-[8px]">
              {resultCount}
            </span>
            <ArrowIcon />
          </button>
        ) : !hasQuery ? (
          <button
            type="button"
            onClick={onShowAll}
            className="group mt-[15px] flex min-h-[42px] w-full items-center justify-center gap-[10px] border border-[rgba(76,89,71,0.24)] bg-[rgba(233,237,229,0.48)] px-3 py-[9px] text-[8px] font-bold tracking-[0.12em] text-sage-deep uppercase transition-colors duration-200 hover:border-sage-deep hover:bg-sage-deep hover:text-[#fffaf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep max-[760px]:mt-[10px] max-[760px]:min-h-10 max-[760px]:text-[7px]"
          >
            Перейти ко всему каталогу
            <ArrowIcon />
          </button>
        ) : null}
      </div>
    </div>
  );
}
