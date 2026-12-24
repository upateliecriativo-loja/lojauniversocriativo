import Link from "next/link";
import { getSiteConfig } from "@/lib/site-config";
import { whatsappLink, instagramLink } from "@/lib/contact-links";
import { MailIcon, WhatsappIcon, InstagramIcon } from "@/components/storefront/contact-icons";

export async function StorefrontFooter() {
  const config = await getSiteConfig();
  const contactEmail = config?.contactEmail || "contato@universoparticular.art.br";
  const whatsapp = config?.whatsapp;
  const instagram = config?.instagram;

  return (
    <footer className="mt-20 border-t border-wine-900/10 bg-ink-900 text-sand-200">
      <div className="mx-auto max-w-6xl px-6 py-12 grid gap-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg text-gold-200">Universo Particular</p>
          <p className="mt-2 text-sm text-sand-300/80">
            Fotos e lembranças personalizadas para colecionar, presentear e
            deixar o dia a dia com mais personalidade.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-medium text-gold-100">Produtos</p>
          <ul className="mt-2 space-y-1 text-sand-300/80">
            <li><Link href="/loja" className="hover:text-gold-200">Todos os produtos</Link></li>
            <li><Link href="/kits" className="hover:text-gold-200">Kits com desconto</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-medium text-gold-100">Atendimento</p>
          <ul className="mt-2 space-y-1 text-sand-300/80">
            <li>
              <a href={`mailto:${contactEmail}`} className="flex items-center gap-1.5 hover:text-gold-200">
                <MailIcon />
                {contactEmail}
              </a>
            </li>
            {whatsapp ? (
              <li>
                <a
                  href={whatsappLink(whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-gold-200"
                >
                  <WhatsappIcon />
                  {whatsapp}
                </a>
              </li>
            ) : null}
            {instagram ? (
              <li>
                <a
                  href={instagramLink(instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-gold-200"
                >
                  <InstagramIcon />
                  {instagram}
                </a>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-sand-100/10 py-4 text-center text-xs text-sand-300/50">
        © {new Date().getFullYear()} Universo Particular. Todos os direitos reservados.
      </div>
    </footer>
  );
}
