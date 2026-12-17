type Props = { data: Record<string, unknown> };

// Data terstruktur untuk mesin pencari. Tanda "<" ditulis sebagai \u003c agar
// isi tidak pernah bisa menutup tag script lebih awal.
export function JsonLd({ data }: Props) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
