import React from "react";

interface JsonLdProps {
  id: string;
  data: Record<string, unknown>;
}

/**
 * Komponen JSON-LD aman yang meng-escape karakter `<` menjadi `\u003c`
 * untuk mencegah script-tag breakout / XSS.
 */
export default function JsonLd({ id, data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
