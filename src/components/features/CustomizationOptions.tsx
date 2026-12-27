'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Product, computeTotalPrice, formatCurrencyPrice } from '@/data/menu';
import { useStore } from '@/store/storeHooks';
import { Settings2, Plus, Check } from 'lucide-react';

interface CustomizationOptionsProps {
  product: Product;
  onPriceChange?: (total: string, extras: number) => void;
  onSelectionsChange?: (selections: Record<string, string>) => void;
}

export function CustomizationOptions({ product, onPriceChange, onSelectionsChange }: CustomizationOptionsProps) {
  const t = useTranslations();
  const { currencyLabel } = useStore();

  const getDefaultSelections = (): Record<string, string> => {
    const defaults: Record<string, string> = {};
    if (product.customizationOptions) {
      for (const opt of product.customizationOptions) {
        if (opt.defaultChoice) {
          defaults[opt.name] = opt.defaultChoice;
        } else if (opt.choices.length > 0) {
          defaults[opt.name] = opt.choices[0].label;
        }
      }
    }
    return defaults;
  };

  const [prevProduct, setPrevProduct] = useState(product);
  const [selections, setSelections] = useState<Record<string, string>>(getDefaultSelections);
  const [extraTotal, setExtraTotal] = useState<number>(0);

  if (product !== prevProduct) {
    setPrevProduct(product);
    setSelections(getDefaultSelections());
  }

  const updateTotals = (newSelections: Record<string, string>) => {
    let extras = 0;
    if (product.customizationOptions) {
      for (const opt of product.customizationOptions) {
        const chosen = newSelections[opt.name];
        if (chosen) {
          const found = opt.choices.find((c) => c.label === chosen);
          if (found) extras += found.extraPrice;
        }
      }
    }
    setExtraTotal(extras);
    const total = computeTotalPrice(product, newSelections, currencyLabel);
    if (onPriceChange) onPriceChange(total, extras);
    if (onSelectionsChange) onSelectionsChange(newSelections);
  };

  const handleSelect = (optionName: string, choiceLabel: string) => {
    const newSelections = { ...selections, [optionName]: choiceLabel };
    setSelections(newSelections);
    updateTotals(newSelections);
  };

  useEffect(() => {
    const defaults = getDefaultSelections();
    let extras = 0;
    if (product.customizationOptions) {
      for (const opt of product.customizationOptions) {
        const chosen = defaults[opt.name];
        if (chosen) {
          const found = opt.choices.find((c) => c.label === chosen);
          if (found) extras += found.extraPrice;
        }
      }
    }
    const total = computeTotalPrice(product, defaults, currencyLabel);
    onPriceChange?.(total, extras);
    onSelectionsChange?.(defaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  if (!product.customizationOptions || product.customizationOptions.length === 0) {
    return <div className="w-full rounded-2xl border border-dashed border-(--color-border) bg-(--color-surface) px-6 py-5 text-center text-sm text-(--color-text-muted)"><div className="mb-1 flex items-center justify-center gap-2 font-semibold text-(--color-text-primary)"><Settings2 size={17} className="text-(--color-primary)" />{t('customization.title')}</div>{t('customization.empty')}</div>;
  }

  const isYesNoOption = (option: typeof product.customizationOptions[0]) => {
    if (option.choices.length !== 2) return false;
    const labels = option.choices.map(c => c.label.trim().toLowerCase());
    return labels.includes('yes') && labels.includes('no');
  };

  const hasExtras = extraTotal > 0;

  return (
    <div className="w-full glass-card rounded-2xl overflow-hidden relative">
      <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-transparent via-(--color-primary) to-transparent opacity-50" />

      <div className="flex items-center justify-between px-6 py-5 border-b border-(--color-border)/50 bg-(--color-surface)/30 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-(--color-primary)/10 text-(--color-primary)">
            <Settings2 size={18} />
          </div>
          <h3 className="font-api font-bold text-lg lg:text-xl text-(--color-text-primary)">
            {t('customization.title')}
          </h3>
        </div>
        {hasExtras && (
          <div className="relative group animate-scale-in">
            <div className="absolute -inset-1 bg-(--color-primary) rounded-full blur opacity-30 group-hover:opacity-50 transition duration-300" />
            <span className="relative flex items-center gap-1 px-4 py-1.5 rounded-full bg-(--color-surface) border border-(--color-primary)/30 text-sm font-bold text-(--color-primary) shadow-sm">
              <Plus size={14} strokeWidth={3} />
              {formatCurrencyPrice(extraTotal, currencyLabel)}
            </span>
          </div>
        )}
      </div>

      <div className="p-6 space-y-5">
        {product.customizationOptions.map((option, idx) => {
          const isYesNo = isYesNoOption(option);
          const currentSelection = selections[option.name];
          const delayClass = `stagger-${(idx % 5) + 1}`;

          if (isYesNo) {
            const yesChoice = option.choices.find(c => c.label.trim().toLowerCase() === 'yes')!;
            const noChoice = option.choices.find(c => c.label.trim().toLowerCase() === 'no')!;
            const isChecked = currentSelection?.trim().toLowerCase() === 'yes';
            const extraPrice = isChecked ? yesChoice.extraPrice : 0;

            const toggleYesNo = () => {
              const newLabel = isChecked ? noChoice.label : yesChoice.label;
              handleSelect(option.name, newLabel);
            };

            return (
              <div
                key={option.name}
                className={`flex items-center justify-between p-4 rounded-xl 
                  bg-(--color-surface)/50 border border-(--color-border)/60
                  hover:bg-(--color-surface) hover:border-(--color-primary)/40 hover:shadow-md
                  transition-all duration-300 cursor-pointer animate-fade-in-up ${delayClass} group`}
                onClick={toggleYesNo}
              >
                <div className="flex flex-col">
                  <span className="text-sm md:text-base font-semibold text-(--color-text-primary) group-hover:text-(--color-primary) transition-colors">
                    {option.name}
                  </span>
                  {extraPrice > 0 && isChecked && (
                    <span className="text-xs font-medium text-(--color-primary) mt-0.5">
                      +{formatCurrencyPrice(extraPrice, currencyLabel)}
                    </span>
                  )}
                </div>

                <div className={`w-6 h-6 rounded-md border-2 transition-all duration-300 flex items-center justify-center ms-4
                  ${isChecked 
                    ? 'bg-(--color-primary) border-(--color-primary) shadow-(--shadow-glow)'
                    : 'bg-transparent border-(--color-border-strong) group-hover:border-(--color-primary)/50'
                  }`}
                >
                  <Check size={14} strokeWidth={3} className={`text-(--color-text-on-primary) transition-transform duration-300 ${isChecked ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} />
                </div>
              </div>
            );
          }

          // Multi-choice
          return (
            <div
              key={option.name}
              className={`p-4 rounded-xl bg-(--color-surface)/50 border border-(--color-border)/60 animate-fade-in-up ${delayClass}`}
            >
              <h4 className="text-sm md:text-base font-semibold text-(--color-text-primary) mb-3">
                {option.name}
              </h4>
              <div className="flex flex-wrap gap-2.5">
                {option.choices.map((choice) => {
                  const isSelected = selections[option.name] === choice.label;
                  return (
                    <button
                      key={choice.label}
                      onClick={() => handleSelect(option.name, choice.label)}
                      className={`
                        relative overflow-hidden
                        text-sm font-medium px-4 py-2 rounded-xl transition-all duration-300
                        hover:scale-[1.02] active:scale-[0.98]
                        cursor-pointer
                        ${isSelected
                          ? 'text-(--color-text-on-primary) shadow-(--shadow-glow) border-transparent'
                          : 'bg-(--color-surface) border border-(--color-border) text-(--color-text-secondary) hover:border-(--color-primary) hover:text-(--color-text-primary)'
                        }
                      `}
                    >
                      {isSelected && (
                        <div className="absolute inset-0" style={{ background: 'var(--gradient-primary)' }} />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        {choice.label}
                        {choice.extraPrice > 0 && (
                          <span className={`text-xs ${isSelected ? 'opacity-90 font-semibold' : 'opacity-70'}`}>
                            (+{formatCurrencyPrice(choice.extraPrice, currencyLabel)})
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}