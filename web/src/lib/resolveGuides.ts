import { i18n } from "./i18n";
import type { ResolveCategory } from "./resolve";
import { GB_HIGH_RISK_XYLELLA_SUMMARY } from "./xylella";

export interface ResolveGuidePhoto {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  sourceUrl: string;
}

export interface ResolveGuideLink {
  label: string;
  href: string;
}

export interface ResolveGuide {
  title: string;
  summary: string;
  whyItMatters: string;
  howToResolve: readonly string[];
  urgentNote?: string;
  photos?: readonly ResolveGuidePhoto[];
  links?: readonly ResolveGuideLink[];
}

export const resolveCategoryGuides: Record<ResolveCategory, ResolveGuide> = {
  get SeedBalanceUncertain(): ResolveGuide {
    const g = i18n.m.compliance.resolveGuides.SeedBalanceUncertain;
    return {
      title: g.title,
      summary: g.summary,
      whyItMatters: g.whyItMatters,
      howToResolve: [g.step1, g.step2, g.step3],
    };
  },

  get SeedPlantUnmatched(): ResolveGuide {
    const g = i18n.m.compliance.resolveGuides.SeedPlantUnmatched;
    return {
      title: g.title,
      summary: g.summary,
      whyItMatters: g.whyItMatters,
      howToResolve: [g.step1, g.step2, g.step3],
    };
  },

  get SeedPassportMissing(): ResolveGuide {
    const g = i18n.m.compliance.resolveGuides.SeedPassportMissing;
    return {
      title: g.title,
      summary: g.summary,
      whyItMatters: g.whyItMatters,
      howToResolve: [g.step1, g.step2, g.step3],
      links: [
        {
          label: g.link1,
          href: "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain",
        },
        {
          label: g.link2,
          href: "https://www.gov.uk/government/publications/list-of-plants-plant-products-and-objects-which-need-a-plant-passport-for-movement-within-gb/plants-plant-products-and-other-objects-which-need-a-plant-passport-for-movement-within-great-britain",
        },
      ],
    };
  },

  get TrayUncounted(): ResolveGuide {
    const g = i18n.m.compliance.resolveGuides.TrayUncounted;
    return {
      title: g.title,
      summary: g.summary,
      whyItMatters: g.whyItMatters,
      howToResolve: [g.step1, g.step2, g.step3],
    };
  },

  get BatchProvenanceGap(): ResolveGuide {
    const g = i18n.m.compliance.resolveGuides.BatchProvenanceGap;
    return {
      title: g.title,
      summary: g.summary,
      whyItMatters: g.whyItMatters,
      howToResolve: [g.step1, g.step2, g.step3],
    };
  },

  get BatchCostMissing(): ResolveGuide {
    const g = i18n.m.compliance.resolveGuides.BatchCostMissing;
    return {
      title: g.title,
      summary: g.summary,
      whyItMatters: g.whyItMatters,
      howToResolve: [g.step1, g.step2, g.step3],
    };
  },

  get PlantBotanicalMissing(): ResolveGuide {
    const g = i18n.m.compliance.resolveGuides.PlantBotanicalMissing;
    return {
      title: g.title,
      summary: g.summary,
      whyItMatters: g.whyItMatters,
      howToResolve: [g.step1, g.step2, g.step3],
      links: [
        {
          label: g.link1,
          href: "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain",
        },
        {
          label: g.link2,
          href: "https://www.gov.uk/government/publications/list-of-plants-plant-products-and-objects-which-need-a-plant-passport-for-movement-within-gb/plants-plant-products-and-other-objects-which-need-a-plant-passport-for-movement-within-great-britain",
        },
      ],
    };
  },

  get PlantXylellaUnchecked(): ResolveGuide {
    const g = i18n.m.compliance.resolveGuides.PlantXylellaUnchecked;
    return {
      title: g.title,
      summary: g.summary,
      whyItMatters: i18n.t(g.whyItMatters, {
        genera: GB_HIGH_RISK_XYLELLA_SUMMARY,
      }),
      howToResolve: [g.step1, g.step2, g.step3],
      urgentNote: g.urgentNote,
      photos: [
        {
          src: "/guides/xylella/oleander-leaf-scorch.jpg",
          alt: g.photo1Alt,
          caption: g.photo1Caption,
          credit: g.photo1Credit,
          sourceUrl:
            "https://commons.wikimedia.org/wiki/File:OleanderLeafScorch.jpg",
        },
        {
          src: "/guides/xylella/olive-dieback.jpg",
          alt: g.photo2Alt,
          caption: g.photo2Caption,
          credit: g.photo2Credit,
          sourceUrl:
            "https://commons.wikimedia.org/wiki/File:Olivenhain_mit_Xylella_fastidiosa_bei_Surano_LE_190710.jpg",
        },
        {
          src: "/guides/xylella/meadow-froghopper.jpg",
          alt: g.photo3Alt,
          caption: g.photo3Caption,
          credit: g.photo3Credit,
          sourceUrl:
            "https://commons.wikimedia.org/wiki/File:Meadow_froghopper_(Philaenus_spumarius).JPG",
        },
      ],
      links: [
        {
          label: g.link1,
          href: "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain",
        },
        {
          label: g.link2,
          href: "https://www.gov.uk/government/publications/list-of-plants-plant-products-and-objects-which-need-a-plant-passport-for-movement-within-gb/plants-plant-products-and-other-objects-which-need-a-plant-passport-for-movement-within-great-britain",
        },
        {
          label: g.link3,
          href: "https://planthealthportal.defra.gov.uk/pests-and-diseases/high-profile-pests-and-diseases/xylella",
        },
        {
          label: g.link4,
          href: "https://planthealthportal.defra.gov.uk/pests-and-diseases/reporting-a-pestdisease",
        },
        {
          label: g.link5,
          href: "https://en.wikipedia.org/wiki/Xylella_fastidiosa",
        },
      ],
    };
  },
};
