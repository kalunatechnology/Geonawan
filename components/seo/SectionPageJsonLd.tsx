import React from "react";
import JsonLd from "./JsonLd";
import { buildSectionPageGraph, type BreadcrumbItem } from "@/lib/seo";

interface SectionPageJsonLdProps {
  id: string;
  path: string;
  title: string;
  description: string;
  pageType?: "WebPage" | "AboutPage" | "CollectionPage" | "ContactPage" | "ItemPage";
  breadcrumbs: BreadcrumbItem[];
  extraNodes?: Record<string, unknown>[];
}

export default function SectionPageJsonLd({
  id,
  path,
  title,
  description,
  pageType,
  breadcrumbs,
  extraNodes,
}: SectionPageJsonLdProps) {
  const graph = buildSectionPageGraph({
    path,
    title,
    description,
    pageType,
    breadcrumbs,
    extraNodes,
  });

  return <JsonLd id={id} data={graph} />;
}
