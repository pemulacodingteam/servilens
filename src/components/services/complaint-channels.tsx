import { LINK_TEXT } from "@/components/app/styles";
import {
  collectChannelSources,
  type ComplaintChannel,
} from "@/lib/services/complaint";
import { SourceList } from "./source-list";

type Props = { channels: readonly ComplaintChannel[] };

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;

// Servilens bukan kanal pengaduan. Komponen ini hanya mengarahkan ke kanal
// resmi, dengan langkah umum yang aman dan sumber tiap kanal.
export function ComplaintChannels({ channels }: Props) {
  if (channels.length === 0) return null;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm leading-relaxed text-app-text-2">
        Laporan di Servilens tidak diteruskan ke instansi mana pun. Kalau kamu
        ingin biaya yang diminta ditindaklanjuti, sampaikan lewat kanal resmi
        di bawah.
      </p>

      <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-app-text">
        <li>Tanyakan dasar biayanya dan minta bukti pembayaran resmi.</li>
        <li>
          Catat tanggal, kantor, layanan, dan nominalnya, lalu simpan buktinya.
        </li>
        <li>
          Sampaikan lewat kanal di bawah. Mulai dari yang paling dekat dengan
          layananmu.
        </li>
      </ol>

      <ul className="flex flex-col gap-3">
        {channels.map((channel) => (
          <li
            key={channel.id}
            className="rounded-field border border-app-border-subtle p-4"
          >
            <p className="break-words text-sm font-semibold text-app-text">
              {channel.name}
            </p>
            <p className="mt-1 break-words text-xs leading-normal text-app-muted">
              {channel.operator}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-app-text-2">
              {channel.summary}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
              <a href={channel.url} {...EXTERNAL} className={LINK_TEXT}>
                Buka situs resmi
                <span className="sr-only">
                  {" "}
                  {channel.name} (buka di tab baru)
                </span>
              </a>
              {channel.contacts.map((contact) =>
                contact.href ? (
                  <a
                    key={contact.label}
                    href={contact.href}
                    {...(contact.href.startsWith("https:") ? EXTERNAL : {})}
                    className={LINK_TEXT}
                  >
                    {contact.label}: {contact.value}
                  </a>
                ) : (
                  <span
                    key={contact.label}
                    className="text-sm font-semibold text-app-text-2"
                  >
                    {contact.label}: {contact.value}
                  </span>
                ),
              )}
            </div>
          </li>
        ))}
      </ul>

      <p className="text-xs leading-normal text-app-muted">
        Nomor dan alamat kanal bisa berubah. Pastikan kamu memakai yang tertera
        di situs resmi instansinya, dan jangan mengirim data pribadi ke nomor
        yang tidak jelas.
      </p>

      <div>
        <p className="mb-2 text-xs font-semibold text-app-text-2">
          Sumber kanal
        </p>
        <SourceList sources={collectChannelSources(channels)} />
      </div>
    </div>
  );
}
