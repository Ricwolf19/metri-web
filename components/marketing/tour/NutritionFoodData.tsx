"use client";

import type { ReactNode } from "react";

import {
  MockButton,
  MockCard,
  MockSection,
} from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";

/** One numbered step of an AI prompt card: the number in a ring, its text
 * beside it, and what it is done with under the text. */
const AiStep = ({
  n,
  text,
  children,
}: {
  n: number;
  text: string;
  children?: ReactNode;
}) => (
  <div className="flex gap-2">
    <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-ink-600 bg-ink-800 font-mono text-[8.5px] text-ink-50">
      {n}
    </span>
    <span className="min-w-0 flex-1 pt-px">
      <span className="block text-[10px] leading-[14px] text-ink-200">
        {text}
      </span>
      {children}
    </span>
  </div>
);

/** The app's `AiPromptCard`: a ready-made prompt for any AI chat, laid out
 * as the three things to do (copy it, answer it, import the file it
 * writes), the copy button under the first. */
const AiPromptCard = ({
  title,
  lead,
  tell,
  bring,
}: {
  title: string;
  lead: string;
  tell: string;
  bring: string;
}) => {
  const t = useT();
  return (
    <MockCard className="mt-2">
      <p className="text-[11px] leading-[14px] font-semibold text-ink-50">
        {title}
      </p>
      <p className="mt-0.5 text-[10px] leading-[14px] text-ink-200">{lead}</p>
      <div className="mt-2.5 flex flex-col gap-2.5">
        <AiStep n={1} text={t("tour.mock.nutrition.aiStepCopy")}>
          <MockButton className="mt-2">
            {t("tour.mock.nutrition.aiCopy")}
          </MockButton>
        </AiStep>
        <AiStep n={2} text={tell} />
        <AiStep n={3} text={bring} />
      </div>
    </MockCard>
  );
};

/**
 * Nutrition's Your food data: the diary in and out, a tool kept out of the
 * day's way. The file comes in through one import and goes out as CSV or
 * JSON; under it, the diary from an AI chat, then own foods and recipes the
 * same way, both files brought back through that import.
 */
export const FoodDataSection = () => {
  const t = useT();
  const importLabel = t("tour.mock.nutrition.foodDataImport");
  return (
    <>
      <MockSection
        label={t("tour.mock.nutrition.foodData")}
        hint={t("tour.mock.nutrition.foodDataHint")}
      />
      <MockCard>
        <p className="text-[11px] leading-[14px] font-semibold text-ink-50">
          {t("tour.mock.nutrition.foodDataIn")}
        </p>
        <p className="mt-0.5 text-[10px] leading-[14px] text-ink-200">
          {t("tour.mock.nutrition.foodDataInBody")}
        </p>
        <MockButton className="mt-2.5 py-1.5 whitespace-normal">
          {importLabel}
        </MockButton>
        <div className="my-3 h-px bg-ink-700" />
        <p className="text-[11px] leading-[14px] font-semibold text-ink-50">
          {t("tour.mock.nutrition.foodDataOut")}
        </p>
        <div className="mt-2.5 flex gap-1.5">
          <MockButton>{t("tour.mock.nutrition.exportCsv")}</MockButton>
          <MockButton>{t("tour.mock.nutrition.exportJson")}</MockButton>
        </div>
      </MockCard>
      <AiPromptCard
        title={t("tour.mock.nutrition.aiTitle")}
        lead={t("tour.mock.nutrition.aiLead")}
        tell={t("tour.mock.nutrition.aiTell")}
        bring={t("tour.mock.nutrition.aiImport", { button: importLabel })}
      />
      <AiPromptCard
        title={t("tour.mock.nutrition.foodsAiTitle")}
        lead={t("tour.mock.nutrition.foodsAiLead")}
        tell={t("tour.mock.nutrition.foodsAiTell")}
        bring={t("tour.mock.nutrition.foodsAiImport", { button: importLabel })}
      />
    </>
  );
};
